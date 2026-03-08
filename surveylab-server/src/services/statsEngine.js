const jStat = require('jstat');
const ss = require('simple-statistics');
const { Matrix, EigenvalueDecomposition, inverse, determinant } = require('ml-matrix');

/**
 * Statistical Engine for Survey Analysis
 * Implements Cronbach's Alpha, Factor Analysis, and related metrics
 */

/**
 * Calculate Cronbach's Alpha
 * @param {number[][]} matrix - Data matrix (rows = responses, cols = items)
 * @returns {object} Alpha coefficient and related statistics
 */
function cronbachAlpha(matrix) {
  if (!matrix || matrix.length < 2 || matrix[0].length < 2) {
    throw new Error('Need at least 2 responses and 2 items for reliability analysis');
  }

  const n = matrix.length; // Number of responses
  const k = matrix[0].length; // Number of items

  // Calculate variance for each item
  const itemVariances = [];
  for (let j = 0; j < k; j++) {
    const column = matrix.map(row => row[j]);
    itemVariances.push(ss.variance(column));
  }

  // Calculate total scores and their variance
  const totalScores = matrix.map(row => row.reduce((a, b) => a + b, 0));
  const totalVariance = ss.variance(totalScores);

  // Cronbach's Alpha formula: α = (k / (k-1)) * (1 - Σσᵢ² / σₜ²)
  const sumItemVariances = itemVariances.reduce((a, b) => a + b, 0);
  const alpha = (k / (k - 1)) * (1 - sumItemVariances / totalVariance);

  return {
    alpha: Math.max(0, Math.min(1, alpha)), // Clamp between 0 and 1
    numItems: k,
    numResponses: n,
    itemVariances,
    totalVariance
  };
}

/**
 * Calculate Alpha if item deleted (for each item)
 * @param {number[][]} matrix - Data matrix
 * @returns {object[]} Alpha-if-deleted for each item
 */
function alphaIfDeleted(matrix) {
  const k = matrix[0].length;
  const results = [];

  for (let i = 0; i < k; i++) {
    // Remove column i
    const reducedMatrix = matrix.map(row =>
      row.filter((_, j) => j !== i)
    );

    if (reducedMatrix[0].length >= 2) {
      const { alpha } = cronbachAlpha(reducedMatrix);
      results.push({
        itemIndex: i,
        alphaIfDeleted: alpha
      });
    }
  }

  return results;
}

/**
 * Calculate item-total correlations
 * @param {number[][]} matrix - Data matrix
 * @returns {object[]} Correlations for each item
 */
function itemTotalCorrelation(matrix) {
  const k = matrix[0].length;
  const results = [];

  // Calculate total scores
  const totals = matrix.map(row => row.reduce((a, b) => a + b, 0));

  for (let i = 0; i < k; i++) {
    const itemScores = matrix.map(row => row[i]);

    // Corrected item-total correlation (excluding the item from total)
    const correctedTotals = totals.map((t, idx) => t - itemScores[idx]);
    const correlation = ss.sampleCorrelation(itemScores, correctedTotals);

    results.push({
      itemIndex: i,
      correlation: correlation,
      correctedCorrelation: correlation // Same as corrected in this implementation
    });
  }

  return results;
}

/**
 * Calculate correlation matrix
 * @param {number[][]} matrix - Data matrix
 * @returns {number[][]} Correlation matrix
 */
function correlationMatrix(matrix) {
  const k = matrix[0].length;
  const corr = [];

  for (let i = 0; i < k; i++) {
    corr[i] = [];
    for (let j = 0; j < k; j++) {
      if (i === j) {
        corr[i][j] = 1;
      } else if (j < i) {
        corr[i][j] = corr[j][i];
      } else {
        const col1 = matrix.map(row => row[i]);
        const col2 = matrix.map(row => row[j]);
        corr[i][j] = ss.sampleCorrelation(col1, col2);
      }
    }
  }

  return corr;
}

/**
 * Kaiser-Meyer-Olkin (KMO) measure of sampling adequacy
 * @param {number[][]} corrMatrix - Correlation matrix
 * @returns {object} KMO value and interpretation
 */
function kmo(corrMatrix) {
  const k = corrMatrix.length;

  // Calculate partial correlation matrix
  const R = new Matrix(corrMatrix);
  let Rinv;
  try {
    Rinv = inverse(R);
  } catch {
    return { kmo: null, interpretation: 'Cannot compute - singular matrix' };
  }

  // Calculate anti-image correlation matrix
  const antiImage = [];
  for (let i = 0; i < k; i++) {
    antiImage[i] = [];
    for (let j = 0; j < k; j++) {
      antiImage[i][j] = -Rinv.get(i, j) /
        Math.sqrt(Rinv.get(i, i) * Rinv.get(j, j));
    }
  }

  // KMO calculation
  let sumR2 = 0;
  let sumA2 = 0;

  for (let i = 0; i < k; i++) {
    for (let j = 0; j < k; j++) {
      if (i !== j) {
        sumR2 += corrMatrix[i][j] ** 2;
        sumA2 += antiImage[i][j] ** 2;
      }
    }
  }

  const kmoValue = sumR2 / (sumR2 + sumA2);

  let interpretation;
  if (kmoValue >= 0.9) interpretation = 'Excellent';
  else if (kmoValue >= 0.8) interpretation = 'Good';
  else if (kmoValue >= 0.7) interpretation = 'Acceptable';
  else if (kmoValue >= 0.6) interpretation = 'Mediocre';
  else if (kmoValue >= 0.5) interpretation = 'Poor';
  else interpretation = 'Unacceptable';

  return { kmo: kmoValue, interpretation };
}

/**
 * Bartlett's Test of Sphericity
 * @param {number[][]} corrMatrix - Correlation matrix
 * @param {number} n - Sample size
 * @returns {object} Chi-square, df, and p-value
 */
function bartlettTest(corrMatrix, n) {
  const k = corrMatrix.length;
  const R = new Matrix(corrMatrix);

  // Calculate determinant
  const det = determinant(R);

  if (det <= 0) {
    return {
      chi2: null,
      df: null,
      pValue: null,
      error: 'Non-positive definite matrix'
    };
  }

  // Chi-square statistic
  const chi2 = -((n - 1) - (2 * k + 5) / 6) * Math.log(det);
  const df = (k * (k - 1)) / 2;

  // P-value from chi-square distribution
  const pValue = 1 - jStat.chisquare.cdf(chi2, df);

  return {
    chi2,
    df,
    pValue,
    significant: pValue < 0.05
  };
}

/**
 * Principal Component Analysis
 * @param {number[][]} data - Standardized data matrix
 * @param {number} nComponents - Number of components to extract
 * @returns {object} Eigenvalues, loadings, and variance explained
 */
function pca(data, nComponents = null) {
  const n = data.length;
  const p = data[0].length;

  // Standardize data
  const standardized = standardizeMatrix(data);

  // Calculate correlation matrix
  const corr = correlationMatrix(standardized);
  const R = new Matrix(corr);

  // Eigenvalue decomposition
  const eig = new EigenvalueDecomposition(R);
  const eigenvalues = eig.realEigenvalues.slice().sort((a, b) => b - a);
  const eigenvectors = eig.eigenvectorMatrix;

  // Sort eigenvectors by eigenvalues
  const sorted = eigenvalues.map((val, idx) => ({ val, idx }))
    .sort((a, b) => b.val - a.val);

  const sortedVectors = [];
  for (let i = 0; i < p; i++) {
    sortedVectors[i] = [];
    for (let j = 0; j < sorted.length; j++) {
      sortedVectors[i][j] = eigenvectors.get(i, sorted[j].idx);
    }
  }

  // Calculate loadings (eigenvector * sqrt(eigenvalue))
  const numComponents = nComponents || eigenvalues.filter(e => e >= 1).length || 1;
  const loadings = [];

  for (let i = 0; i < p; i++) {
    loadings[i] = [];
    for (let j = 0; j < numComponents; j++) {
      loadings[i][j] = sortedVectors[i][j] * Math.sqrt(eigenvalues[j]);
    }
  }

  // Variance explained
  const totalVariance = eigenvalues.reduce((a, b) => a + b, 0);
  const varianceExplained = eigenvalues.slice(0, numComponents)
    .map(e => e / totalVariance);
  const cumulativeVariance = varianceExplained.reduce((acc, v, i) => {
    acc.push((acc[i - 1] || 0) + v);
    return acc;
  }, []);

  return {
    eigenvalues,
    loadings,
    varianceExplained,
    cumulativeVariance,
    numComponents
  };
}

/**
 * Varimax rotation for factor loadings
 * @param {number[][]} loadings - Initial factor loadings
 * @param {number} maxIter - Maximum iterations
 * @param {number} tol - Convergence tolerance
 * @returns {number[][]} Rotated loadings
 */
function varimax(loadings, maxIter = 100, tol = 1e-6) {
  const p = loadings.length;
  const k = loadings[0].length;

  if (k < 2) return loadings;

  let L = loadings.map(row => [...row]);
  let rotation = Matrix.eye(k);

  for (let iter = 0; iter < maxIter; iter++) {
    let maxChange = 0;

    // Rotate pairs of factors
    for (let i = 0; i < k - 1; i++) {
      for (let j = i + 1; j < k; j++) {
        // Calculate rotation angle
        let x = 0, y = 0, z = 0, w = 0;

        for (let h = 0; h < p; h++) {
          const u = L[h][i] ** 2 - L[h][j] ** 2;
          const v = 2 * L[h][i] * L[h][j];
          x += u;
          y += v;
          z += u ** 2 - v ** 2;
          w += 2 * u * v;
        }

        const phi = Math.atan2(w - 2 * x * y / p, z - (x ** 2 - y ** 2) / p) / 4;

        if (Math.abs(phi) > maxChange) {
          maxChange = Math.abs(phi);
        }

        // Apply rotation
        const c = Math.cos(phi);
        const s = Math.sin(phi);

        for (let h = 0; h < p; h++) {
          const temp = L[h][i] * c + L[h][j] * s;
          L[h][j] = -L[h][i] * s + L[h][j] * c;
          L[h][i] = temp;
        }
      }
    }

    if (maxChange < tol) break;
  }

  return L;
}

/**
 * Standardize a data matrix (z-scores)
 * @param {number[][]} matrix - Data matrix
 * @returns {number[][]} Standardized matrix
 */
function standardizeMatrix(matrix) {
  const n = matrix.length;
  const p = matrix[0].length;
  const result = [];

  for (let j = 0; j < p; j++) {
    const column = matrix.map(row => row[j]);
    const mean = ss.mean(column);
    const std = ss.standardDeviation(column);

    for (let i = 0; i < n; i++) {
      if (!result[i]) result[i] = [];
      result[i][j] = std > 0 ? (matrix[i][j] - mean) / std : 0;
    }
  }

  return result;
}

/**
 * Recode reversed Likert items
 * @param {number} value - Original value
 * @param {number} maxScale - Maximum scale value
 * @returns {number} Recoded value
 */
function recodeLikert(value, maxScale) {
  return maxScale + 1 - value;
}

/**
 * Calculate sample size for surveys
 * @param {object} params - Calculation parameters
 * @returns {object} Required sample size and details
 */
function sampleSize(params) {
  const {
    populationSize = null,
    confidenceLevel = 0.95,
    marginOfError = 0.05,
    proportion = 0.5, // Expected proportion (0.5 for maximum variability)
    type = 'proportion' // 'proportion' or 'mean'
  } = params;

  // Z-score for confidence level
  const zScores = {
    0.90: 1.645,
    0.95: 1.96,
    0.99: 2.576
  };
  const z = zScores[confidenceLevel] || 1.96;

  let n;

  if (type === 'proportion') {
    // Sample size for proportion
    const p = proportion;
    const q = 1 - p;
    const e = marginOfError;

    // Infinite population formula
    n = (z ** 2 * p * q) / (e ** 2);

    // Finite population correction
    if (populationSize && populationSize > 0) {
      n = n / (1 + (n - 1) / populationSize);
    }
  } else if (type === 'mean') {
    // Sample size for mean (requires stdDev)
    const { stdDev = 1 } = params;
    const e = marginOfError;

    n = (z ** 2 * stdDev ** 2) / (e ** 2);

    if (populationSize && populationSize > 0) {
      n = n / (1 + (n - 1) / populationSize);
    }
  }

  return {
    sampleSize: Math.ceil(n),
    confidenceLevel,
    marginOfError,
    populationSize,
    formula: populationSize ? 'Finite population' : 'Infinite population'
  };
}

/**
 * Full reliability analysis for a set of items
 * @param {number[][]} dataMatrix - Response data
 * @param {number[]} reversedItems - Indices of reversed items
 * @param {number} maxScale - Maximum Likert scale value
 * @returns {object} Complete analysis results
 */
function fullReliabilityAnalysis(dataMatrix, reversedItems = [], maxScale = 5) {
  // Recode reversed items
  const recodedMatrix = dataMatrix.map(row =>
    row.map((val, idx) =>
      reversedItems.includes(idx) ? recodeLikert(val, maxScale) : val
    )
  );

  const n = recodedMatrix.length;
  const k = recodedMatrix[0].length;

  // Basic reliability
  const alphaResult = cronbachAlpha(recodedMatrix);

  // Item analysis
  const itemStats = itemTotalCorrelation(recodedMatrix);
  const alphaDeleted = alphaIfDeleted(recodedMatrix);

  // Combine item stats
  const combinedItemStats = itemStats.map((item, idx) => ({
    ...item,
    ...alphaDeleted.find(a => a.itemIndex === idx),
    mean: ss.mean(recodedMatrix.map(row => row[idx])),
    stdDev: ss.standardDeviation(recodedMatrix.map(row => row[idx]))
  }));

  // Factor analysis suitability
  const corr = correlationMatrix(recodedMatrix);
  const kmoResult = kmo(corr);
  const bartlett = bartlettTest(corr, n);

  // PCA if suitable
  let pcaResult = null;
  if (kmoResult.kmo >= 0.5 && bartlett.significant) {
    try {
      pcaResult = pca(recodedMatrix);
      pcaResult.rotatedLoadings = varimax(pcaResult.loadings);
    } catch (e) {
      pcaResult = { error: e.message };
    }
  }

  return {
    reliability: {
      ...alphaResult,
      interpretation: interpretAlpha(alphaResult.alpha)
    },
    itemStatistics: combinedItemStats,
    factorSuitability: {
      kmo: kmoResult,
      bartlett
    },
    factorAnalysis: pcaResult
  };
}

/**
 * Interpret Cronbach's Alpha value
 * @param {number} alpha - Alpha coefficient
 * @returns {string} Interpretation
 */
function interpretAlpha(alpha) {
  if (alpha >= 0.9) return 'Excellent';
  if (alpha >= 0.8) return 'Good';
  if (alpha >= 0.7) return 'Acceptable';
  if (alpha >= 0.6) return 'Questionable';
  if (alpha >= 0.5) return 'Poor';
  return 'Unacceptable';
}

module.exports = {
  cronbachAlpha,
  alphaIfDeleted,
  itemTotalCorrelation,
  correlationMatrix,
  kmo,
  bartlettTest,
  pca,
  varimax,
  standardizeMatrix,
  recodeLikert,
  sampleSize,
  fullReliabilityAnalysis,
  interpretAlpha
};
