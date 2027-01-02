import { computeGrowth } from '@/lib/calculator/compute';
import { PRODUCTS } from '@/lib/calculator/products';

export interface ComparedFund {
  ticker: string;
  isin: string;
  name: string;
  /** Annual cost in percent, like 0.17 (= 0.17%) */
  ter: number;
  /** Decimal fraction like 0.0012 (= 0.12%) */
  tob: number;
  accumulating: boolean;
  index: string;
  smallCaps: boolean;
  /** Share of the investable world market the index targets, per its provider */
  coverage: number;
  /** Rounded down: sources differ on the exact count */
  holdings: number;
  /** ISO date */
  launched: string;
  /** Billions of euros */
  fundSize: number;
}

/**
 * Figures checked on this date. TER, launch date, holdings and fund size:
 * justETF, plus State Street's November 2026 factsheet for IMIE. Coverage: the
 * index pages of Solactive and MSCI. TOB: neither fund is on the FSMA register.
 */
export const COMPARISON_DATE = '2027-01-02';

export const WEBN: ComparedFund = {
  ticker: 'WEBN',
  isin: 'IE0003XJA0J9',
  name: 'Amundi Prime All Country World UCITS ETF Acc',
  ter: 0.07,
  tob: 0.0012,
  accumulating: true,
  index: 'Solactive GBS Global Markets Large & Mid Cap',
  smallCaps: false,
  coverage: 0.85,
  holdings: 3200,
  launched: '2024-06-05',
  fundSize: 4.2,
};

export const IMIE: ComparedFund = {
  ticker: 'IMIE',
  isin: 'IE00B3YLTY66',
  name: 'State Street SPDR MSCI All Country World Investable Market UCITS ETF (Acc)',
  ter: 0.17,
  tob: 0.0012,
  accumulating: true,
  index: 'MSCI ACWI IMI',
  smallCaps: true,
  coverage: 0.99,
  holdings: 5000,
  launched: '2011-05-13',
  fundSize: 9.7,
};

export const COST_EXAMPLE = { monthly: 200, years: 20 };

/**
 * What the fee gap is worth if both funds earned the same before fees.
 *
 * Uses the calculator's engine and IMIE's return, so the amounts quoted in the
 * comparison follow when the yearly return refresh changes them.
 */
export function feeGapExample() {
  const imie = PRODUCTS.find(p => p.id === 'tout-en-un')!;
  const netReturn = imie.defaultRate!;
  const { monthly, years } = COST_EXAMPLE;
  const final = (rate: number) => computeGrowth(imie, monthly, years, 0, rate).finalValueAfterTax;

  const withImie = final(netReturn);
  const withWebn = final(netReturn + (IMIE.ter - WEBN.ter) / 100);
  return { withImie, withWebn, gap: withWebn - withImie };
}
