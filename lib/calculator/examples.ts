import { computeGrowth } from './compute';
import { DEFAULT_COMPARISON, PRODUCTS, type Product } from './products';
import { STRATEGIES } from '@/lib/strategies/strategies';

/** Same duration and products as the calculator opens with, so the figures match. */
export const EXAMPLE_YEARS = 20;
export const EXAMPLE_MONTHLY = [50, 100, 200, 500];

const byId = (id: string): Product => PRODUCTS.find(p => p.id === id)!;

const [etfId, savingsId] = DEFAULT_COMPARISON;
export const EXAMPLE_ETF = byId(etfId);
export const EXAMPLE_SAVINGS = byId(savingsId);
export const EXAMPLE_ETF_PERIOD = STRATEGIES.find(s => s.id === etfId)!.historicalReturnPeriod;

/** Worked examples shown as plain text under the calculator. */
export function exampleSimulations() {
  return EXAMPLE_MONTHLY.map(monthly => ({
    monthly,
    paidIn: monthly * 12 * EXAMPLE_YEARS,
    savings: computeGrowth(EXAMPLE_SAVINGS, monthly, EXAMPLE_YEARS).finalValueAfterTax,
    etf: computeGrowth(EXAMPLE_ETF, monthly, EXAMPLE_YEARS).finalValueAfterTax,
  }));
}
