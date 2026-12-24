/**
 * @fileoverview SignificanceTest - Statistical testing for A/B experiments
 * @author Aequor Project - Round 23 Agent 2
 * @version 1.0.0
 */

import type {
  TestConfig,
  TestResult,
  ConfidenceInterval,
  PowerAnalysisResult,
  MetricSummary,
} from "../types.js";

// ============================================================================
// DISTRIBUTIONS
// ============================================================================

/** The part of a standard normal distribution above x. Exact to 7 digits, also far out */
function normalTail(x: number): number {
  const z = Math.abs(x) / Math.SQRT2;
  const t = 1 / (1 + 0.5 * z);
  const terms = [
    -1.26551223, 1.00002368, 0.37409196, 0.09678418, -0.18628806, 0.27886807, -1.13520398, 1.48851587, -0.82215223,
    0.17087277,
  ];
  const tail = 0.5 * t * Math.exp(-z * z + terms.reduceRight((sum, term) => sum * t + term, 0));
  return x >= 0 ? tail : 1 - tail;
}

const LANCZOS = [
  76.18009172947146, -86.50532032941678, 24.01409824083091, -1.231739572450155, 0.001208650973866179,
  -0.000005395239384953,
];

function logGamma(x: number): number {
  const t = x + 5.5;
  const sum = LANCZOS.reduce((total, c, i) => total + c / (x + 1 + i), 1.000000000190015);
  return (x + 0.5) * Math.log(t) - t + Math.log((2.5066282746310002 * sum) / x);
}

/** Regularised incomplete beta function, by its continued fraction */
function incompleteBeta(x: number, a: number, b: number): number {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  if (x > (a + 1) / (a + b + 2)) return 1 - incompleteBeta(1 - x, b, a);
  const front = Math.exp(
    logGamma(a + b) - logGamma(a) - logGamma(b) + a * Math.log(x) + b * Math.log(1 - x)
  );
  const tiny = 1e-300;
  const away = (value: number) => (Math.abs(value) < tiny ? tiny : value);
  let c = 1;
  let d = 1 / away(1 - ((a + b) * x) / (a + 1));
  let h = d;
  for (let m = 1; m <= 500; m++) {
    const even = (m * (b - m) * x) / ((a + 2 * m - 1) * (a + 2 * m));
    d = 1 / away(1 + even * d);
    c = away(1 + even / c);
    h *= d * c;
    const odd = (-(a + m) * (a + b + m) * x) / ((a + 2 * m) * (a + 2 * m + 1));
    d = 1 / away(1 + odd * d);
    c = away(1 + odd / c);
    h *= d * c;
    if (Math.abs(d * c - 1) < 1e-14) break;
  }
  return (front * h) / a;
}

/** The part of Student's t distribution above t */
function studentTail(t: number, freedom: number): number {
  const both = incompleteBeta(freedom / (freedom + t * t), freedom / 2, 0.5);
  return t >= 0 ? both / 2 : 1 - both / 2;
}

/** The x that has `part` of the distribution above it */
function above(part: number, tail: (x: number) => number): number {
  if (!(part > 0 && part < 1)) {
    throw new Error(`A part of a distribution is between 0 and 1, not ${part}`);
  }
  let [low, high] = [-1, 1];
  while (tail(low) < part) low *= 2;
  while (tail(high) > part) high *= 2;
  for (let i = 0; i < 100 && high - low > 1e-12 * Math.max(1, Math.abs(low)); i++) {
    const middle = (low + high) / 2;
    if (tail(middle) > part) low = middle;
    else high = middle;
  }
  return (low + high) / 2;
}

function pooledStdDev(a: MetricSummary, b: MetricSummary): number {
  return Math.sqrt(
    ((a.count - 1) * a.variance + (b.count - 1) * b.variance) / (a.count + b.count - 2)
  );
}

/** Of a difference that may be exactly zero, or without any spread to compare it with */
const ratio = (difference: number, spread: number) => (difference === 0 ? 0 : difference / spread);

/** Fisher's exact test, two-sided: how likely are tables at least as unlikely as this one? */
function fisherExact(a: number, totalA: number, b: number, totalB: number): number {
  const logFactorial = (n: number) => (n < 2 ? 0 : logGamma(n + 1));
  const logChoose = (n: number, k: number) => logFactorial(n) - logFactorial(k) - logFactorial(n - k);
  const hits = a + b;
  const all = logChoose(totalA + totalB, hits);
  const chance = (k: number) => logChoose(totalA, k) + logChoose(totalB, hits - k) - all;
  const seen = chance(a) + 1e-7;
  let sum = 0;
  for (let k = Math.max(0, hits - totalB); k <= Math.min(hits, totalA); k++) {
    const one = chance(k);
    if (one <= seen) sum += Math.exp(one);
  }
  return Math.min(1, sum);
}

interface Comparison {
  pValue: number;
  /**
   * Treatment minus control, so that more is positive. In standard deviations (Cohen's d), or for
   * conversion rates as they are.
   */
  effectSize: number;
  confidenceInterval: ConfidenceInterval;
}

/** What power needs for conversion rates: Cohen's h */
const rateEffect = (control: number, treatment: number) =>
  2 * (Math.asin(Math.sqrt(treatment)) - Math.asin(Math.sqrt(control)));

// ============================================================================
// SIGNIFICANCE TESTER
// ============================================================================

/**
 * SignificanceTester - Perform statistical tests on A/B experiment results
 */
export class SignificanceTester {
  private defaultAlpha: number;
  private bootstrapIterations: number;

  constructor(alpha: number = 0.05, bootstrapIterations: number = 10000) {
    this.defaultAlpha = alpha;
    this.bootstrapIterations = bootstrapIterations;
  }

  /**
   * Run a statistical test
   */
  runTest(
    config: TestConfig,
    control: MetricSummary,
    treatment: MetricSummary
  ): TestResult {
    const alpha = config.alpha || this.defaultAlpha;
    const twoTailed = config.twoTailed !== false;
    let result: Comparison;
    let standardized: number | undefined;

    switch (config.test) {
      case "z_test":
        result = this.zTest(control, treatment, alpha, twoTailed);
        break;
      case "t_test":
        result = this.tTest(control, treatment, alpha, twoTailed);
        break;
      case "bootstrap":
        result = this.bootstrapTest(control, treatment, alpha);
        break;
      case "chi_square":
      case "fisher_exact":
        result = this.compareRates(control, treatment, alpha, config.test);
        standardized = rateEffect(control.mean, treatment.mean);
        break;
      default:
        throw new Error(`Unknown test type: ${config.test}`);
    }

    const { pValue, effectSize, confidenceInterval } = result;
    const power = this.estimatePower(
      standardized ?? effectSize,
      control.count,
      treatment.count,
      alpha
    );

    return {
      significant: pValue < alpha,
      pValue,
      confidenceInterval,
      effectSize,
      power,
      recommendation: this.generateRecommendation(
        pValue,
        effectSize,
        power,
        alpha
      ),
      test: config.test,
    };
  }

  /**
   * Z-test for comparing means, for large samples. One-tailed, it asks whether treatment is higher.
   */
  zTest(
    control: MetricSummary,
    treatment: MetricSummary,
    alpha: number,
    twoTailed: boolean
  ): Comparison {
    const error = Math.sqrt(
      control.variance / control.count + treatment.variance / treatment.count
    );
    return this.compareMeans(control, treatment, error, normalTail, alpha, twoTailed);
  }

  /**
   * Student's t-test for comparing means, assuming that both spread alike. One-tailed, it asks
   * whether treatment is higher.
   */
  tTest(
    control: MetricSummary,
    treatment: MetricSummary,
    alpha: number,
    twoTailed: boolean
  ): Comparison {
    const freedom = control.count + treatment.count - 2;
    const error =
      pooledStdDev(control, treatment) * Math.sqrt(1 / control.count + 1 / treatment.count);
    return this.compareMeans(
      control,
      treatment,
      error,
      t => studentTail(t, freedom),
      alpha,
      twoTailed
    );
  }

  private compareMeans(
    control: MetricSummary,
    treatment: MetricSummary,
    error: number,
    tail: (x: number) => number,
    alpha: number,
    twoTailed: boolean
  ): Comparison {
    const difference = treatment.mean - control.mean;
    const statistic = ratio(difference, error);
    const reach = above(alpha / 2, tail) * error;
    return {
      pValue: Math.min(1, twoTailed ? 2 * tail(Math.abs(statistic)) : tail(statistic)),
      effectSize: ratio(difference, pooledStdDev(control, treatment)),
      confidenceInterval: {
        lower: difference - reach,
        upper: difference + reach,
        level: 1 - alpha,
      },
    };
  }

  /**
   * Bootstrap test: draws again from what was measured, so it needs the single values. From a mean
   * and a variance alone there is nothing to draw from.
   */
  bootstrapTest(control: MetricSummary, treatment: MetricSummary, alpha: number): Comparison {
    const [a, b] = [control.values, treatment.values];
    if (!a?.length || !b?.length) {
      throw new Error("A bootstrap test needs the single values of both variants (MetricSummary.values)");
    }

    const drawMean = (values: number[]) => {
      let sum = 0;
      for (let i = 0; i < values.length; i++) {
        sum += values[Math.floor(Math.random() * values.length)];
      }
      return sum / values.length;
    };
    const runs = this.bootstrapIterations;
    const differences = Array.from({ length: runs }, () => drawMean(b) - drawMean(a)).sort(
      (x, y) => x - y
    );
    const below = differences.filter(d => d <= 0).length;
    const notBelow = differences.filter(d => d >= 0).length;

    return {
      // Never 0: so few runs cannot show that
      pValue: Math.min(1, (2 * (Math.min(below, notBelow) + 1)) / (runs + 1)),
      effectSize: ratio(treatment.mean - control.mean, pooledStdDev(control, treatment)),
      confidenceInterval: {
        lower: differences[Math.floor((alpha / 2) * (runs - 1))],
        upper: differences[Math.ceil((1 - alpha / 2) * (runs - 1))],
        level: 1 - alpha,
      },
    };
  }

  /**
   * Chi-square test for conversion rates
   */
  chiSquare(control: MetricSummary, treatment: MetricSummary, alpha: number): Comparison {
    return this.compareRates(control, treatment, alpha, "chi_square");
  }

  private compareRates(
    control: MetricSummary,
    treatment: MetricSummary,
    alpha: number,
    test: "chi_square" | "fisher_exact"
  ): Comparison {
    for (const { mean } of [control, treatment]) {
      if (!(mean >= 0 && mean <= 1)) {
        throw new Error(`A conversion rate is between 0 and 1, not ${mean}`);
      }
    }
    const [hitsA, hitsB] = [control, treatment].map(({ mean, count }) => Math.round(mean * count));
    const [a, b] = [control.count, treatment.count];
    const difference = treatment.mean - control.mean;

    let pValue: number;
    if (test === "fisher_exact") {
      pValue = fisherExact(hitsA, a, hitsB, b);
    } else {
      // For two by two, chi-square is the square of this z
      const rate = (hitsA + hitsB) / (a + b);
      const z = ratio(hitsB / b - hitsA / a, Math.sqrt(rate * (1 - rate) * (1 / a + 1 / b)));
      pValue = 2 * normalTail(Math.abs(z));
    }

    const reach =
      above(alpha / 2, normalTail) *
      Math.sqrt(
        (control.mean * (1 - control.mean)) / a + (treatment.mean * (1 - treatment.mean)) / b
      );
    return {
      pValue: Math.min(1, pValue),
      effectSize: difference,
      confidenceInterval: {
        lower: difference - reach,
        upper: difference + reach,
        level: 1 - alpha,
      },
    };
  }

  /**
   * Perform power analysis
   */
  analyzePower(
    effectSize: number,
    sampleSize: number,
    alpha?: number
  ): PowerAnalysisResult {
    const alphaValue = alpha || this.defaultAlpha;

    // Calculate power for given sample size and effect size
    const power = this.estimatePower(effectSize, sampleSize, sampleSize, alphaValue);
    const needed = effectSize === 0 ? Infinity : this.calculateSampleSize(effectSize, 0.8, alphaValue);

    let recommendation: string;
    if (power < 0.5) {
      recommendation = `Low power (${(power * 100).toFixed(1)}%). Increase sample size to at least ${needed} per variant for 80% power.`;
    } else if (power < 0.8) {
      recommendation = `Moderate power (${(power * 100).toFixed(1)}%). Consider increasing sample size to ${needed} per variant for 80% power.`;
    } else {
      recommendation = `Good power (${(power * 100).toFixed(1)}%). Sample size is adequate.`;
    }

    return {
      sampleSize,
      power,
      effectSize,
      alpha: alphaValue,
      recommendation,
    };
  }

  /**
   * Calculate required sample size
   */
  calculateSampleSize(
    effectSize: number,
    targetPower: number = 0.8,
    alpha?: number
  ): number {
    const alphaValue = alpha || this.defaultAlpha;
    const zAlpha = above(alphaValue / 2, normalTail);
    const zBeta = above(1 - targetPower, normalTail);
    const n = 2 * Math.pow((zAlpha + zBeta) / effectSize, 2);
    return Math.ceil(n);
  }

  // ============================================================================
  // PRIVATE METHODS
  // ============================================================================

  /**
   * Estimate statistical power
   */
  private estimatePower(
    effectSize: number,
    n1: number,
    n2: number,
    alpha: number
  ): number {
    // Whichever way it points, and with the harmonic mean, as the smaller group decides
    const shift = Math.abs(effectSize) * Math.sqrt((n1 * n2) / (n1 + n2));
    const critical = above(alpha / 2, normalTail);
    return Math.min(1, normalTail(critical - shift) + normalTail(critical + shift));
  }

  /**
   * Generate recommendation
   */
  private generateRecommendation(
    pValue: number,
    effectSize: number,
    power: number,
    alpha: number
  ): string {
    if (pValue < alpha) {
      if (Math.abs(effectSize) < 0.2) {
        return "Statistically significant but small effect size. Consider practical significance.";
      } else if (power < 0.8) {
        return "Statistically significant but underpowered. Results may not be reproducible.";
      } else {
        return "Statistically significant with good power. Ready to make a decision.";
      }
    } else {
      if (power < 0.5) {
        return "Not significant and underpowered. Collect more data.";
      } else {
        return "Not statistically significant. If there is a difference, it is probably small.";
      }
    }
  }
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Create a significance tester
 */
export function createSignificanceTester(alpha?: number): SignificanceTester {
  return new SignificanceTester(alpha);
}

/**
 * Quick check if result is significant
 */
export function isSignificant(pValue: number, alpha: number = 0.05): boolean {
  return pValue < alpha;
}

/**
 * Calculate conversion rate with confidence interval
 */
export function conversionRateWithCI(
  conversions: number,
  total: number,
  confidence: number = 0.95
): { rate: number; lower: number; upper: number } {
  const rate = conversions / total;
  // Wilson's interval. The plain one says "exactly 0" after no conversion among ten visitors
  const z = above((1 - confidence) / 2, normalTail);
  const middle = (rate + (z * z) / (2 * total)) / (1 + (z * z) / total);
  const reach =
    (z / (1 + (z * z) / total)) *
    Math.sqrt((rate * (1 - rate)) / total + (z * z) / (4 * total * total));

  // Rounding should not make "none" or "all" slightly less certain
  return {
    rate,
    lower: conversions === 0 ? 0 : Math.max(0, middle - reach),
    upper: conversions === total ? 1 : Math.min(1, middle + reach),
  };
}
