'use client';

import { useLocale, useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';

// The chart and every amount next to it derive from these assumptions, so they
// can't drift apart. 3% is what the better regulated accounts pay in December
// 2026, loyalty premium included — generous as a 30-year average.
const MONTHLY = 300;
const ETF_RATE = 0.08;
const SAVINGS_RATE = 0.03;
const HORIZON = 30;

/** Value after `years` of end-of-year deposits, as in the guides' examples. */
const futureValue = (rate: number, years: number) =>
  (MONTHLY * 12 * ((1 + rate) ** years - 1)) / rate;

const toThousands = (n: number) => Math.round(n / 1000) * 1000;

const ETF_FINAL = toThousands(futureValue(ETF_RATE, HORIZON));
const SAVINGS_FINAL = toThousands(futureValue(SAVINGS_RATE, HORIZON));

// Bar heights as a share of the plot, leaving a little headroom at the top.
const barHeight = (value: number) => (value / ETF_FINAL) * 96;

const chartPoints = [5, 10, 15, 20, 25, 30].map(count => ({
  count,
  bank: barHeight(futureValue(SAVINGS_RATE, count)),
  etf: barHeight(futureValue(ETF_RATE, count)),
}));

export default function Hero() {
  const t = useTranslations('hero');
  const locale = useLocale();
  const euros = (n: number) => `€${n.toLocaleString(locale === 'en' ? 'en-GB' : 'nl-BE')}`;
  const chartData = chartPoints.map(p => ({ ...p, label: t('chart_year_label', { count: p.count }) }));

  return (
    <section className="relative min-h-screen overflow-hidden bg-[var(--forest-deep)]">
      {/* Radial glow on right half */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 60% 70% at 80% 35%, rgba(45,90,53,0.55) 0%, transparent 70%)',
        }}
      />

      <div className="relative mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-6 pb-20 pt-32 lg:grid-cols-2 lg:gap-16">

        {/* ── Left: text ───────────────────────────────────── */}
        <div>
          {/* Pill tag */}
          <span
            className="fade-up inline-block rounded-full border border-[var(--sage)]/25 bg-[var(--sage)]/15 px-4 py-1.5 text-sm font-medium text-[var(--sage-light)]"
            style={{ animationDelay: '0ms' }}
          >
            {t('tag')}
          </span>

          {/* H1 */}
          <h1
            className="fade-up mt-6 font-heading text-5xl font-semibold leading-snug text-[var(--warm-white)] lg:text-6xl xl:text-[4.5rem]"
            style={{ animationDelay: '80ms' }}
          >
            {t('title')}{' '}
            <span className="text-[var(--amber)]">{t('titleItalic')}</span>
          </h1>

          {/* Subtitle */}
          <p
            className="fade-up mt-6 max-w-lg text-lg leading-relaxed text-[var(--warm-tan)]"
            style={{ animationDelay: '160ms' }}
          >
            {t('subtitle')}
          </p>

          {/* CTAs */}
          <div
            className="fade-up mt-10 flex flex-wrap items-center gap-5"
            style={{ animationDelay: '240ms' }}
          >
            <Link
              href="/strategies"
              className="rounded-full bg-[var(--amber)] px-7 py-3.5 text-sm font-semibold text-[var(--forest-deep)] shadow-md transition-opacity hover:opacity-90"
            >
              {t('cta_primary')}
            </Link>
            <Link
              href="/calculateur"
              className="group flex items-center gap-1.5 text-sm font-medium text-[var(--warm-white)]/70 transition-colors hover:text-[var(--warm-white)]"
            >
              {t('cta_secondary')}
              <span className="transition-transform group-hover:translate-x-0.5">→</span>
            </Link>
          </div>
        </div>

        {/* ── Right: chart card ─────────────────────────────── */}
        <div
          className="fade-up relative"
          style={{ animationDelay: '180ms' }}
        >
          {/* Floating badge */}
          <div className="badge-float absolute -right-3 -top-5 z-10 rounded-xl bg-[var(--amber)] px-4 py-2.5 shadow-xl lg:-right-6">
            <p className="text-sm font-bold leading-none text-[var(--forest-deep)]">
              {t('chart_badge_rate')}
            </p>
            <p className="mt-0.5 text-xs text-[var(--forest-deep)]/90">
              {t('chart_badge_label')}
            </p>
          </div>

          {/* Card */}
          <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-6 shadow-2xl backdrop-blur-sm">
            {/* Legend */}
            <div className="mb-5 flex items-center gap-5 text-xs">
              <span className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-sm bg-[#8a9ba8]" />
                <span className="text-[var(--warm-white)]/70">{t('chart_savings')}</span>
              </span>
              <span className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-sm bg-[var(--sage)]" />
                <span className="text-[var(--warm-white)]/70">{t('chart_etf')}</span>
              </span>
            </div>

            {/* Bar chart */}
            <div className="flex items-end justify-between gap-2" style={{ height: '160px' }}>
              {chartData.map(({ label, bank, etf }, i) => (
                <div
                  key={label}
                  className="bar-group flex flex-1 flex-col items-center gap-1.5"
                  style={{ animationDelay: `${300 + i * 60}ms` }}
                >
                  <div className="flex w-full items-end justify-center gap-1" style={{ height: '148px' }}>
                    <div
                      className="w-[42%] rounded-t-sm bg-[#8a9ba8] transition-all"
                      style={{ height: `${bank}%` }}
                    />
                    <div
                      className="w-[42%] rounded-t-sm bg-[var(--sage)] transition-all"
                      style={{ height: `${etf}%` }}
                    />
                  </div>
                  <span className="text-[11px] leading-none text-[var(--warm-white)]/70">
                    {label}
                  </span>
                </div>
              ))}
            </div>

            {/* Summary row */}
            <div className="mt-5 border-t border-white/10 pt-5">
              <p className="text-xs text-[var(--warm-white)]/70">
                {t('chart_subtitle')}
              </p>
              <div className="mt-2 flex items-center justify-between">
                <p className="font-heading text-2xl font-bold text-[var(--warm-white)]">
                  {euros(ETF_FINAL)}
                </p>
                <span className="rounded-full bg-[var(--sage)]/20 px-3 py-1 text-xs font-semibold text-[var(--warm-white)]">
                  {t('chart_delta', { amount: euros(ETF_FINAL - SAVINGS_FINAL) })}
                </span>
              </div>
            </div>
          </div>
          <p className="mt-2.5 text-left text-[11px] text-[var(--warm-white)]/70">
            {t('chart_disclaimer', { savingsRate: SAVINGS_RATE * 100 })}
          </p>
        </div>
      </div>
    </section>
  );
}
