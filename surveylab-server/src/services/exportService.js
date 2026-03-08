const ExcelJS = require('exceljs');
const { Parser } = require('json2csv');

/**
 * Export Service for Survey Data
 */

/**
 * Export responses to CSV format
 * @param {object} survey - Survey with sections and questions
 * @param {object[]} responses - Response data
 * @returns {string} CSV content
 */
function exportToCSV(survey, responses) {
  const { headers, rows } = prepareData(survey, responses);

  const parser = new Parser({
    fields: headers.map((h, i) => ({
      label: h,
      value: `col${i}`
    }))
  });

  const data = rows.map(row => {
    const obj = {};
    row.forEach((val, i) => {
      obj[`col${i}`] = val;
    });
    return obj;
  });

  return parser.parse(data);
}

/**
 * Export responses to XLSX format
 * @param {object} survey - Survey with sections and questions
 * @param {object[]} responses - Response data
 * @returns {Promise<Buffer>} Excel file buffer
 */
async function exportToXLSX(survey, responses) {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'SurveyLab';
  workbook.created = new Date();

  // Data sheet
  const dataSheet = workbook.addWorksheet('Responses');
  const { headers, rows } = prepareData(survey, responses);

  // Add headers
  dataSheet.addRow(headers);
  dataSheet.getRow(1).font = { bold: true };
  dataSheet.getRow(1).fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FFE0E0E0' }
  };

  // Add data rows
  rows.forEach(row => dataSheet.addRow(row));

  // Auto-fit columns
  dataSheet.columns.forEach((column, i) => {
    let maxLength = headers[i]?.length || 10;
    rows.forEach(row => {
      const cellLength = String(row[i] || '').length;
      if (cellLength > maxLength) maxLength = cellLength;
    });
    column.width = Math.min(maxLength + 2, 50);
  });

  // Codebook sheet
  const codebookSheet = workbook.addWorksheet('Codebook');
  codebookSheet.addRow(['Variable', 'Question', 'Type', 'Options', 'Required']);
  codebookSheet.getRow(1).font = { bold: true };

  let varIndex = 1;
  for (const section of survey.sections) {
    for (const question of section.questions) {
      const options = question.options
        ? JSON.stringify(question.options)
        : '';
      codebookSheet.addRow([
        `Q${varIndex}`,
        question.text,
        question.type,
        options,
        question.required ? 'Yes' : 'No'
      ]);
      varIndex++;
    }
  }

  codebookSheet.columns.forEach(column => {
    column.width = 30;
  });

  // Summary sheet
  const summarySheet = workbook.addWorksheet('Summary');
  summarySheet.addRow(['Survey', survey.title]);
  summarySheet.addRow(['Description', survey.description || '']);
  summarySheet.addRow(['Total Responses', responses.length]);
  summarySheet.addRow(['Export Date', new Date().toISOString()]);
  summarySheet.addRow([]);

  // Add basic stats for numeric questions
  summarySheet.addRow(['Question', 'N', 'Mean', 'Std Dev', 'Min', 'Max']);
  summarySheet.getRow(6).font = { bold: true };

  varIndex = 1;
  for (const section of survey.sections) {
    for (const question of section.questions) {
      if (['likert', 'number'].includes(question.type)) {
        const values = responses
          .map(r => {
            const answer = r.answers.find(a => a.questionId === question.id);
            return answer?.numericValue;
          })
          .filter(v => v !== null && v !== undefined);

        if (values.length > 0) {
          const mean = values.reduce((a, b) => a + b, 0) / values.length;
          const stdDev = Math.sqrt(
            values.reduce((sq, n) => sq + Math.pow(n - mean, 2), 0) / values.length
          );
          summarySheet.addRow([
            `Q${varIndex}: ${question.text.substring(0, 50)}`,
            values.length,
            mean.toFixed(2),
            stdDev.toFixed(2),
            Math.min(...values),
            Math.max(...values)
          ]);
        }
      }
      varIndex++;
    }
  }

  return workbook.xlsx.writeBuffer();
}

/**
 * Export to SPSS-compatible CSV with metadata
 * @param {object} survey - Survey with sections and questions
 * @param {object[]} responses - Response data
 * @returns {object} Data CSV and syntax file content
 */
function exportToSPSS(survey, responses) {
  const { headers, rows, variableInfo } = prepareDataForSPSS(survey, responses);

  // Data CSV
  const parser = new Parser({
    fields: headers,
    quote: '"'
  });

  const data = rows.map(row => {
    const obj = {};
    headers.forEach((h, i) => {
      obj[h] = row[i];
    });
    return obj;
  });

  const csvContent = parser.parse(data);

  // SPSS Syntax file
  let syntax = `* SurveyLab Export - ${survey.title}.\n`;
  syntax += `* Generated: ${new Date().toISOString()}.\n\n`;
  syntax += `GET DATA /TYPE=TXT\n`;
  syntax += `  /FILE='data.csv'\n`;
  syntax += `  /DELCASE=LINE\n`;
  syntax += `  /DELIMITERS=","\n`;
  syntax += `  /QUALIFIER='"'\n`;
  syntax += `  /ARRANGEMENT=DELIMITED\n`;
  syntax += `  /FIRSTCASE=2\n`;
  syntax += `  /VARIABLES=\n`;

  variableInfo.forEach((v, i) => {
    const isLast = i === variableInfo.length - 1;
    syntax += `    ${v.name} ${v.type}${isLast ? '.' : ''}\n`;
  });

  syntax += `\nVARIABLE LABELS\n`;
  variableInfo.forEach((v, i) => {
    const label = v.label.replace(/'/g, "''");
    syntax += `  ${v.name} '${label}'\n`;
  });
  syntax += `.\n`;

  // Value labels for categorical variables
  const categoricalVars = variableInfo.filter(v => v.values && v.values.length > 0);
  if (categoricalVars.length > 0) {
    syntax += `\nVALUE LABELS\n`;
    categoricalVars.forEach(v => {
      syntax += `  ${v.name}\n`;
      v.values.forEach((val, i) => {
        const label = String(val.label).replace(/'/g, "''");
        syntax += `    ${val.value} '${label}'\n`;
      });
    });
    syntax += `.\n`;
  }

  return {
    data: csvContent,
    syntax: syntax
  };
}

/**
 * Prepare data for export
 * @param {object} survey - Survey data
 * @param {object[]} responses - Response data
 * @returns {object} Headers and rows
 */
function prepareData(survey, responses) {
  const headers = ['ResponseID', 'StartedAt', 'CompletedAt'];
  const questionOrder = [];

  // Build question headers
  for (const section of survey.sections) {
    for (const question of section.questions) {
      questionOrder.push(question.id);
      const prefix = `Q${questionOrder.length}`;
      headers.push(`${prefix}_${sanitizeHeader(question.text)}`);
    }
  }

  // Build data rows
  const rows = responses.map(response => {
    const row = [
      response.id,
      response.startedAt?.toISOString() || '',
      response.completedAt?.toISOString() || ''
    ];

    for (const qId of questionOrder) {
      const answer = response.answers.find(a => a.questionId === qId);
      if (answer) {
        if (answer.numericValue !== null) {
          row.push(answer.numericValue);
        } else if (answer.selectedOptions) {
          row.push(JSON.stringify(answer.selectedOptions));
        } else {
          row.push(answer.value || '');
        }
      } else {
        row.push('');
      }
    }

    return row;
  });

  return { headers, rows };
}

/**
 * Prepare data for SPSS export
 * @param {object} survey - Survey data
 * @param {object[]} responses - Response data
 * @returns {object} Headers, rows, and variable info
 */
function prepareDataForSPSS(survey, responses) {
  const headers = ['ResponseID', 'StartedAt', 'CompletedAt'];
  const variableInfo = [
    { name: 'ResponseID', type: 'A36', label: 'Response ID' },
    { name: 'StartedAt', type: 'DATETIME20', label: 'Started At' },
    { name: 'CompletedAt', type: 'DATETIME20', label: 'Completed At' }
  ];
  const questionOrder = [];

  let qIndex = 1;
  for (const section of survey.sections) {
    for (const question of section.questions) {
      questionOrder.push(question.id);
      const varName = `Q${qIndex}`;
      headers.push(varName);

      const varInfo = {
        name: varName,
        label: question.text.substring(0, 255),
        values: []
      };

      // Determine SPSS type
      switch (question.type) {
        case 'likert':
        case 'number':
          varInfo.type = 'F8.2';
          if (question.options) {
            varInfo.values = question.options.map((opt, i) => ({
              value: i + 1,
              label: opt.label || opt
            }));
          }
          break;
        case 'single_choice':
          varInfo.type = 'F8';
          if (question.options) {
            varInfo.values = question.options.map((opt, i) => ({
              value: i + 1,
              label: opt.label || opt
            }));
          }
          break;
        case 'text':
        case 'textarea':
        case 'email':
          varInfo.type = 'A255';
          break;
        default:
          varInfo.type = 'A255';
      }

      variableInfo.push(varInfo);
      qIndex++;
    }
  }

  // Build data rows
  const rows = responses.map(response => {
    const row = [
      response.id,
      response.startedAt?.toISOString() || '',
      response.completedAt?.toISOString() || ''
    ];

    for (const qId of questionOrder) {
      const answer = response.answers.find(a => a.questionId === qId);
      if (answer) {
        if (answer.numericValue !== null) {
          row.push(answer.numericValue);
        } else if (answer.selectedOptions) {
          // For SPSS, we use numeric codes for categorical
          const options = answer.selectedOptions;
          if (Array.isArray(options)) {
            row.push(options.join(';'));
          } else {
            row.push(options);
          }
        } else {
          row.push(answer.value || '');
        }
      } else {
        row.push('');
      }
    }

    return row;
  });

  return { headers, rows, variableInfo };
}

/**
 * Sanitize header for CSV compatibility
 * @param {string} text - Original text
 * @returns {string} Sanitized header
 */
function sanitizeHeader(text) {
  return text
    .substring(0, 50)
    .replace(/[^a-zA-Z0-9]/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_|_$/g, '');
}

module.exports = {
  exportToCSV,
  exportToXLSX,
  exportToSPSS
};
