import { afterEach, expect, it, vi } from 'vitest';
import { Dashboard, MetricCollector } from '../src/index.js';
import type { Experiment, MetricSummary, MetricValue, ResultStorage } from '../src/types.js';
import { WinnerDetermination } from '../src/reporting/Dashboard.js';

afterEach(() => {
  vi.useRealTimers();
});

const summary = (mean: number): MetricSummary => ({
  metricId: 'm', variantId: 'v', count: 500, sum: mean * 500, mean, variance: 1, stdDev: 1, min: 0, max: 9, median: mean,
});
const experiment = {
  id: 'e',
  variants: [{ id: 'a', name: 'A', isControl: true }, { id: 'b', name: 'B', isControl: false }],
  metrics: [{ id: 'm', name: 'M', higherIsBetter: true }],
  primaryMetric: 'm',
  minSampleSize: 10,
} as unknown as Experiment;

it('gives subscribers new data at each refresh, and stops', async () => {
  vi.useFakeTimers();
  const dashboard = new Dashboard({ refreshInterval: 1000, showRealtime: true });
  let mean = 1;
  await dashboard.generateDashboardData(experiment, async () => new Map([['m', summary(mean)]]));
  const listener = vi.fn();
  dashboard.subscribe(listener);
  mean = 5;
  await vi.advanceTimersByTimeAsync(1000);
  expect(listener).toHaveBeenCalled();
  expect(listener.mock.lastCall![0].metrics[0].mean).toBe(5);
  dashboard.destroy();
  listener.mockClear();
  await vi.advanceTimersByTimeAsync(5000);
  expect(listener).not.toHaveBeenCalled();
});

it('keeps what arrives while it saves, and what could not be saved', async () => {
  const saved: number[] = [];
  let broken = false;
  const storage = {
    saveMetric: async ({ value }: MetricValue) => {
      await new Promise(resolve => setTimeout(resolve, 1));
      if (broken) throw new Error('disk full');
      saved.push(value);
    },
  } as unknown as ResultStorage;
  const collector = new MetricCollector(storage);
  const record = (value: number) =>
    collector.recordMetric({ name: 'm', type: 'custom', value, timestamp: 1, userId: 'u', variant: 'a', experiment: 'e' } as MetricValue);
  await record(1);
  const flushing = collector.flushBuffer();
  await record(2);
  await flushing;
  await record(3);
  broken = true;
  await expect(collector.flushBuffer()).rejects.toThrow('disk full');
  broken = false;
  await collector.flushBuffer();
  expect(saved.sort()).toEqual([1, 2, 3]);
});

it.each([[true, 3, 'b'], [false, 3, 'a'], [false, 1, 'b'], [true, 1, 'a']])(
  'knows a winner: higher is better %s, mean 2 against %s, gives %s',
  (higherIsBetter, mean, winner) => {
    const report = new WinnerDetermination();
    const result = report.determineWinner(
      { ...experiment, metrics: [{ ...experiment.metrics[0], higherIsBetter }] },
      new Map([['a', new Map([['m', summary(2)]])], ['b', new Map([['m', summary(mean)]])]]),
      new Map([['a:b', { significant: true, pValue: 0.001, effectSize: mean - 2, power: 1, recommendation: '', test: 'z_test', confidenceInterval: { lower: 0, upper: 1, level: 0.95 } }]])
    );
    expect(result?.winningVariant ?? 'a').toBe(winner);
  }
);
