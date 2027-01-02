import { describe, expect, it } from 'vitest';
import { EXAMPLE_MONTHLY, EXAMPLE_SAVINGS, exampleSimulations } from './examples';

describe('example simulations', () => {
  it('only use amounts the savings account accepts', () => {
    const cap = EXAMPLE_SAVINGS.monthlyContributionCap ?? Infinity;
    expect(Math.max(...EXAMPLE_MONTHLY)).toBeLessThanOrEqual(cap);
  });

  it('add up what was paid in and never end below it', () => {
    for (const row of exampleSimulations()) {
      expect(row.paidIn).toBe(row.monthly * 240);
      expect(row.savings).toBeGreaterThan(row.paidIn);
      expect(row.etf).toBeGreaterThan(row.paidIn);
    }
  });
});
