import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SignificanceTester, conversionRateWithCI } from '../src/index.js';
import type { MetricSummary, StatisticalTest } from '../src/types.js';

// Written by SciPy 1.18: ttest_ind_from_stats, norm, chi2_contingency, fisher_exact, binomtest
const reference = JSON.parse(readFileSync(new URL('./reference.json', import.meta.url), 'utf8'));
const tester = new SignificanceTester(0.05, 4000);

const summary = (mean: number, variance: number, count: number, values?: number[]) =>
  ({ mean, variance, count, stdDev: Math.sqrt(variance), values }) as MetricSummary;
const run = (test: StatisticalTest, a: MetricSummary, b: MetricSummary, twoTailed = true, alpha = 0.05) =>
  tester.runTest({ metric: 'm', control: 'a', treatment: 'b', test, alpha, twoTailed }, a, b);
const same = (ours: number, theirs: number) =>
  expect(Math.abs(ours - theirs), `${ours} and ${theirs}`).toBeLessThanOrEqual(2e-6 * Math.abs(theirs) + 1e-12);

it.each(['t', 'z'])('agrees with SciPy on the %s-test, also in small samples', name => {
  for (const r of reference[name]) {
    const [a, b] = [summary(r.m1, r.v1, r.n1), summary(r.m2, r.v2, r.n2)];
    const result = run(`${name}_test` as StatisticalTest, a, b, true, r.alpha);
    same(result.pValue, r.p);
    same(result.effectSize, r.d);
    same(result.confidenceInterval.lower, r.lower);
    same(result.confidenceInterval.upper, r.upper);
    same(run(`${name}_test` as StatisticalTest, a, b, false, r.alpha).pValue, r.one);
  }
});

it('agrees with SciPy on conversion rates', () => {
  expect(reference.chi.length).toBeGreaterThan(30);
  for (const { k1, n1, k2, n2, p, fisher } of reference.chi) {
    const [a, b] = [summary(k1 / n1, 0, n1), summary(k2 / n2, 0, n2)];
    same(run('chi_square', a, b).pValue, p);
    same(run('fisher_exact', a, b).pValue, fisher);
  }
  for (const { k, n, lower, upper } of reference.wilson) {
    const rate = conversionRateWithCI(k, n);
    expect(rate.lower).toBeCloseTo(lower, 7);
    expect(rate.upper).toBeCloseTo(upper, 7);
  }
});

it('agrees with SciPy on power and sample size', () => {
  for (const { d, alpha, power, n, reached } of reference.n) {
    expect(tester.calculateSampleSize(d, power, alpha)).toBe(n);
    same(tester.analyzePower(d, n, alpha).power, reached);
  }
});

it('reports a clear improvement as one, whichever variant is called the control', () => {
  const [low, high] = [summary(0.1, 0.09, 5000), summary(0.15, 0.1275, 5000)];
  for (const test of ['z_test', 't_test', 'chi_square'] as const) {
    const [better, worse] = [run(test, low, high), run(test, high, low)];
    expect(better.effectSize).toBeGreaterThan(0);
    expect(worse.effectSize).toBeCloseTo(-better.effectSize, 10);
    expect(Math.min(better.power, worse.power)).toBeGreaterThan(0.99);
  }
});

it('finds no difference where there is none, and says so without dividing by zero', () => {
  for (const test of ['z_test', 't_test', 'chi_square', 'fisher_exact'] as const) {
    expect(run(test, summary(1, 0, 10), summary(1, 0, 10))).toMatchObject({ pValue: 1, effectSize: 0, significant: false });
  }
  expect(run('t_test', summary(1, 0, 10), summary(2, 0, 10)).pValue).toBe(0);
});

it('draws a bootstrap from the values, and refuses one without them', () => {
  // Skewed on purpose: nine small orders and a large one
  const values = (shift: number) => Array.from({ length: 200 }, (_, i) => (i % 10 ? 1 : 30) + (i % 7) / 10 + shift);
  const of = (all: number[]) => {
    const mean = all.reduce((x, y) => x + y) / all.length;
    return summary(mean, all.reduce((sum, v) => sum + (v - mean) ** 2, 0) / (all.length - 1), all.length, all);
  };
  const a = of(values(0));
  expect(run('bootstrap', a, of(values(0))).pValue).toBeGreaterThan(0.5);
  const clear = run('bootstrap', a, of(values(6)));
  expect(clear.pValue).toBeLessThan(0.01);
  expect(clear.confidenceInterval.lower).toBeGreaterThan(3);
  expect(clear.confidenceInterval.upper).toBeLessThan(9);
  expect(() => run('bootstrap', summary(1, 1, 10), a)).toThrow('single values');
});
