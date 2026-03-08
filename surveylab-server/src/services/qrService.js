const QRCode = require('qrcode');

const generateQRCode = async (url, options = {}) => {
  const defaultOptions = {
    width: 300,
    margin: 2,
    color: {
      dark: '#000000',
      light: '#ffffff'
    },
    errorCorrectionLevel: 'M'
  };

  const qrOptions = { ...defaultOptions, ...options };

  try {
    // Generate as data URL (base64)
    const dataUrl = await QRCode.toDataURL(url, qrOptions);
    return dataUrl;
  } catch (error) {
    throw new Error(`Failed to generate QR code: ${error.message}`);
  }
};

const generateQRBuffer = async (url, options = {}) => {
  const defaultOptions = {
    width: 300,
    margin: 2,
    type: 'png'
  };

  const qrOptions = { ...defaultOptions, ...options };

  try {
    const buffer = await QRCode.toBuffer(url, qrOptions);
    return buffer;
  } catch (error) {
    throw new Error(`Failed to generate QR buffer: ${error.message}`);
  }
};

const generateSurveyQR = async (shareToken, baseUrl) => {
  const surveyUrl = `${baseUrl}/s/${shareToken}`;
  return generateQRCode(surveyUrl);
};

module.exports = {
  generateQRCode,
  generateQRBuffer,
  generateSurveyQR
};
