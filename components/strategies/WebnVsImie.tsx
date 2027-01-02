import { getLocale, getTranslations } from 'next-intl/server';
import {
  COMPARISON_DATE,
  COST_EXAMPLE,
  IMIE,
  WEBN,
  feeGapExample,
  type ComparedFund,
} from '@/lib/strategies/webnVsImie';
import { euroFormatter } from '@/lib/i18n/euro';

const FUNDS = [WEBN, IMIE];

/** Side-by-side comparison shown on the All-in-one strategy page. */
export default async function WebnVsImie() {
  const t = await getTranslations('webnVsImie');
  const locale = await getLocale();

  const euro = euroFormatter(locale);
  const number = new Intl.NumberFormat(locale);
  const percent = (fraction: number, digits = 0) =>
    `${new Intl.NumberFormat(locale, { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(fraction * 100)}%`;
  const date = (iso: string, options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(locale === 'en' ? 'en-GB' : locale, { ...options, timeZone: 'UTC' }).format(new Date(iso));
  const toNearest = (value: number, step: number) => euro(Math.round(value / step) * step);

  const rows: { label: string; value: (fund: ComparedFund) => string }[] = [
    { label: t('row_ter'), value: f => percent(f.ter / 100, 2) },
    { label: t('row_tob'), value: f => percent(f.tob, 2) },
    { label: t('row_coverage'), value: f => `± ${percent(f.coverage)}` },
    { label: t('row_small_caps'), value: f => (f.smallCaps ? t('yes') : t('no')) },
    { label: t('row_holdings'), value: f => t('more_than', { count: number.format(f.holdings) }) },
    { label: t('row_index'), value: f => f.index },
    { label: t('row_dividends'), value: f => (f.accumulating ? t('reinvested') : t('distributed')) },
    { label: t('row_launched'), value: f => date(f.launched, { month: 'long', year: 'numeric' }) },
    { label: t('row_size'), value: f => t('billions', { amount: number.format(f.fundSize) }) },
  ];

  const { gap, withImie } = feeGapExample();
  const feeGap = (IMIE.ter - WEBN.ter) / 100;

  const points = [
    {
      title: t('fees_title', { gap: euro(feeGap * 10_000), amount: euro(10_000) }),
      text: t('fees_text', {
        percent: percent(feeGap, 2),
        monthly: euro(COST_EXAMPLE.monthly),
        years: COST_EXAMPLE.years,
        gap: toNearest(gap, 100),
        total: toNearest(withImie, 1000),
      }),
    },
    {
      title: t('small_caps_title'),
      text: t('small_caps_text', { imie: percent(IMIE.coverage), webn: percent(WEBN.coverage) }),
    },
    { title: t('history_title'), text: t('history_text') },
    { title: t('tax_title'), text: t('tax_text', { tob: percent(IMIE.tob, 2) }) },
    { title: t('switch_title'), text: t('switch_text', { cost: percent(IMIE.tob + WEBN.tob, 2) }) },
  ];

  return (
    <section id="webn-vs-imie" className="mb-10 scroll-mt-24">
      <h2 className="mb-4 font-heading text-xl font-bold text-[var(--charcoal)]">{t('title')}</h2>

      <p className="rounded-xl border border-[var(--forest)]/20 bg-[var(--sage-pale)]/40 px-5 py-4 text-sm leading-relaxed text-[var(--charcoal)]/80">
        {t('summary')}
      </p>

      <div className="mt-4 overflow-hidden rounded-xl border border-[var(--warm-tan)]/40 bg-[var(--warm-white)]">
        <table className="w-full table-fixed text-left text-sm">
          <thead>
            <tr className="bg-[var(--warm-tan)]/10 align-top">
              <td className="w-[34%] px-3 py-3 sm:px-5" />
              {FUNDS.map(f => (
                <th key={f.ticker} scope="col" className="px-3 py-3 sm:px-5">
                  <span className="font-mono text-base font-bold text-[var(--charcoal)]">{f.ticker}</span>
                  <a
                    href={`https://www.justetf.com/en/etf-profile.html?isin=${f.isin}`}
                    title={f.name}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-0.5 block break-all font-mono text-[11px] font-normal text-[var(--forest)] hover:underline"
                  >
                    {f.isin} ↗
                  </a>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--warm-tan)]/20">
            {rows.map(row => (
              <tr key={row.label} className="align-top">
                <th scope="row" className="px-3 py-2.5 font-normal text-[var(--charcoal)]/75 sm:px-5">{row.label}</th>
                {FUNDS.map(f => (
                  <td key={f.ticker} className="px-3 py-2.5 font-medium text-[var(--charcoal)] sm:px-5">{row.value(f)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-xs italic leading-relaxed text-[var(--charcoal)]/70">
        {t('note', { date: date(COMPARISON_DATE, { day: 'numeric', month: 'long', year: 'numeric' }) })}
      </p>

      <div className="mt-6 space-y-5">
        {points.map(point => (
          <div key={point.title}>
            <h3 className="text-base font-bold text-[var(--charcoal)]">{point.title}</h3>
            <p className="mt-1 text-sm leading-relaxed text-[var(--charcoal)]/75">{point.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
