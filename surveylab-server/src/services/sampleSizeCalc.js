/**
 * Sample Size Calculator for Research Studies
 */

const jStat = require('jstat');

/**
 * Calculate sample size for proportion estimation
 * @param {object} params - Calculation parameters
 * @returns {object} Sample size and details
 */
function sampleSizeForProportion({
  populationSize = null,
  confidenceLevel = 0.95,
  marginOfError = 0.05,
  expectedProportion = 0.5
}) {
  const z = getZScore(confidenceLevel);
  const p = expectedProportion;
  const q = 1 - p;
  const e = marginOfError;

  // Cochran's formula for infinite population
  let n0 = (z ** 2 * p * q) / (e ** 2);

  // Finite population correction (Yamane)
  let n = n0;
  if (populationSize && populationSize > 0) {
    n = n0 / (1 + (n0 - 1) / populationSize);
  }

  return {
    sampleSize: Math.ceil(n),
    infiniteSampleSize: Math.ceil(n0),
    parameters: {
      populationSize,
      confidenceLevel,
      marginOfError,
      expectedProportion,
      zScore: z
    }
  };
}

/**
 * Calculate sample size for mean estimation
 * @param {object} params - Calculation parameters
 * @returns {object} Sample size and details
 */
function sampleSizeForMean({
  populationSize = null,
  confidenceLevel = 0.95,
  marginOfError,
  standardDeviation
}) {
  if (!marginOfError || !standardDeviation) {
    throw new Error('marginOfError and standardDeviation are required');
  }

  const z = getZScore(confidenceLevel);
  const s = standardDeviation;
  const e = marginOfError;

  // Basic formula
  let n0 = (z ** 2 * s ** 2) / (e ** 2);

  // Finite population correction
  let n = n0;
  if (populationSize && populationSize > 0) {
    n = n0 / (1 + (n0 - 1) / populationSize);
  }

  return {
    sampleSize: Math.ceil(n),
    infiniteSampleSize: Math.ceil(n0),
    parameters: {
      populationSize,
      confidenceLevel,
      marginOfError,
      standardDeviation,
      zScore: z
    }
  };
}

/**
 * Calculate sample size for comparing two proportions
 * @param {object} params - Calculation parameters
 * @returns {object} Sample size per group
 */
function sampleSizeForTwoProportions({
  proportion1,
  proportion2,
  power = 0.8,
  alpha = 0.05,
  twoTailed = true
}) {
  const p1 = proportion1;
  const p2 = proportion2;
  const pooledP = (p1 + p2) / 2;

  const zAlpha = twoTailed ? getZScore(1 - alpha / 2) : getZScore(1 - alpha);
  const zBeta = jStat.normal.inv(power, 0, 1);

  const effect = Math.abs(p1 - p2);

  // Per group sample size
  const n = (
    (zAlpha * Math.sqrt(2 * pooledP * (1 - pooledP)) +
      zBeta * Math.sqrt(p1 * (1 - p1) + p2 * (1 - p2))) ** 2
  ) / (effect ** 2);

  return {
    sampleSizePerGroup: Math.ceil(n),
    totalSampleSize: Math.ceil(n) * 2,
    parameters: {
      proportion1,
      proportion2,
      power,
      alpha,
      twoTailed,
      effectSize: effect
    }
  };
}

/**
 * Calculate sample size for comparing two means (t-test)
 * @param {object} params - Calculation parameters
 * @returns {object} Sample size per group
 */
function sampleSizeForTwoMeans({
  meanDifference,
  standardDeviation,
  power = 0.8,
  alpha = 0.05,
  twoTailed = true
}) {
  const d = meanDifference / standardDeviation; // Cohen's d

  const zAlpha = twoTailed ? getZScore(1 - alpha / 2) : getZScore(1 - alpha);
  const zBeta = jStat.normal.inv(power, 0, 1);

  // Per group sample size
  const n = 2 * ((zAlpha + zBeta) ** 2) / (d ** 2);

  return {
    sampleSizePerGroup: Math.ceil(n),
    totalSampleSize: Math.ceil(n) * 2,
    parameters: {
      meanDifference,
      standardDeviation,
      power,
      alpha,
      twoTailed,
      effectSize: d
    }
  };
}

/**
 * Calculate sample size for correlation
 * @param {object} params - Calculation parameters
 * @returns {object} Required sample size
 */
function sampleSizeForCorrelation({
  expectedCorrelation,
  power = 0.8,
  alpha = 0.05,
  twoTailed = true
}) {
  const r = expectedCorrelation;
  const zAlpha = twoTailed ? getZScore(1 - alpha / 2) : getZScore(1 - alpha);
  const zBeta = jStat.normal.inv(power, 0, 1);

  // Fisher's z transformation
  const zr = 0.5 * Math.log((1 + r) / (1 - r));

  // Sample size formula
  const n = Math.ceil(((zAlpha + zBeta) / zr) ** 2 + 3);

  return {
    sampleSize: n,
    parameters: {
      expectedCorrelation,
      power,
      alpha,
      twoTailed,
      fisherZ: zr
    }
  };
}

/**
 * Calculate sample size for factor analysis
 * Based on common rules of thumb
 * @param {object} params - Number of variables and desired ratio
 * @returns {object} Recommended sample sizes
 */
function sampleSizeForFactorAnalysis({
  numberOfVariables,
  subjectsToVariableRatio = 10, // Common ratios: 5:1 to 20:1
  expectedFactors = null
}) {
  const rules = {
    minimum: Math.max(50, numberOfVariables * 3),
    conservative: numberOfVariables * subjectsToVariableRatio,
    recommended: Math.max(100, numberOfVariables * 5),
    excellent: numberOfVariables * 20
  };

  // Comrey & Lee (1992) guidelines
  const comreyLee = {
    100: 'Poor',
    200: 'Fair',
    300: 'Good',
    500: 'Very Good',
    1000: 'Excellent'
  };

  return {
    recommendations: rules,
    guidelines: comreyLee,
    parameters: {
      numberOfVariables,
      subjectsToVariableRatio,
      expectedFactors
    }
  };
}

/**
 * Get Z-score for confidence level
 * @param {number} confidence - Confidence level (0-1)
 * @returns {number} Z-score
 */
function getZScore(confidence) {
  return jStat.normal.inv(confidence, 0, 1);
}

/**
 * Calculate margin of error given sample size
 * @param {object} params - Parameters
 * @returns {object} Margin of error
 */
function calculateMarginOfError({
  sampleSize,
  populationSize = null,
  confidenceLevel = 0.95,
  proportion = 0.5
}) {
  const z = getZScore(confidenceLevel);
  const n = sampleSize;
  const p = proportion;
  const q = 1 - p;

  let moe = z * Math.sqrt((p * q) / n);

  // Finite population correction
  if (populationSize && populationSize > 0 && n > populationSize * 0.05) {
    const fpc = Math.sqrt((populationSize - n) / (populationSize - 1));
    moe *= fpc;
  }

  return {
    marginOfError: moe,
    confidenceInterval: {
      lower: Math.max(0, p - moe),
      upper: Math.min(1, p + moe)
    },
    parameters: {
      sampleSize,
      populationSize,
      confidenceLevel,
      proportion
    }
  };
}

module.exports = {
  sampleSizeForProportion,
  sampleSizeForMean,
  sampleSizeForTwoProportions,
  sampleSizeForTwoMeans,
  sampleSizeForCorrelation,
  sampleSizeForFactorAnalysis,
  calculateMarginOfError,
  getZScore
};
