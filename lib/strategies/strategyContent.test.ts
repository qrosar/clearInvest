import { describe, expect, it } from 'vitest';
import { STRATEGIES } from './strategies';
import { STRATEGY_CONTENT } from './strategyContent';
import { IMIE, WEBN, feeGapExample } from './webnVsImie';

/**
 * Accumulating funds registered in Belgium pay 1.32% TOB instead of 0.12%.
 * Checked on 28 December 2026 against the FSMA register of foreign funds:
 * https://www.fsma.be/sites/default/files/media/files/replacement_files/ccp2_li_FR.pdf
 */
const REGISTERED_IN_BELGIUM = new Set([
  'IE00BK5BQT80', // VWCE
  'IE00BFMXXD54', // VUAA
  'IE00BK5BR626', // VHYA
  'IE00BFNM3J75', // SNAW
  'IE00BYX2JD69', // SUSW
  'IE000RHYOR04', // ERNX
  'LU0380865021', // XESC
]);

const alternatives = Object.values(STRATEGY_CONTENT).flatMap(content => content?.alternatives ?? []);

describe('TOB rates', () => {
  it('match the FSMA register for every single-fund alternative', () => {
    const single = alternatives.filter(a => !a.isin.includes('+'));
    expect(single.length).toBeGreaterThan(0);

    for (const a of single) {
      const expected = a.accumulating && REGISTERED_IN_BELGIUM.has(a.isin) ? 0.0132 : 0.0012;
      expect({ ticker: a.ticker, tob: a.tob }).toEqual({ ticker: a.ticker, tob: expected });
    }
  });

  it('match the FSMA register in the WEBN vs IMIE comparison', () => {
    for (const fund of [WEBN, IMIE]) {
      expect(REGISTERED_IN_BELGIUM.has(fund.isin)).toBe(false);
      expect(fund.tob).toBe(0.0012);
    }
  });

  it('never recommend a registered accumulating fund as a core holding at 0.12%', () => {
    for (const strategy of STRATEGIES) {
      for (const etf of strategy.etfs) {
        expect(etf.accumulating && REGISTERED_IN_BELGIUM.has(etf.isin)).toBe(false);
      }
    }
  });
});

describe('WEBN vs IMIE', () => {
  it('describes the same IMIE fund as the All-in-one strategy', () => {
    const [etf] = STRATEGIES.find(s => s.id === 'tout-en-un')!.etfs;
    expect(IMIE).toMatchObject({ isin: etf.isin, name: etf.name, ter: etf.ter });
  });

  it('quotes a fee gap in favour of the cheaper fund', () => {
    const { gap, withImie } = feeGapExample();
    expect(gap).toBeGreaterThan(0);
    expect(gap / withImie).toBeLessThan(0.05);
  });
});
