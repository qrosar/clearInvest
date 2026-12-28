'use client';

import { useTranslations } from 'next-intl';
import { STRATEGY_RETURNS, type PeriodReturns } from '@/lib/strategies/historicalReturns';
import { asDynamic } from '@/lib/i18n/dynamicKeys';

interface Props {
  strategyId: string;
  /** 'card' = compact strip for StrategyCard, 'detail' = fuller block for StrategyDetail */
  variant?: 'card' | 'detail';
}

type PeriodKey = keyof Omit<PeriodReturns, 'source' | 'estimated' | 'netOfFees'>;

const PERIODS: { key: PeriodKey; labelKey: string }[] = [
  { key: 'y1',  labelKey: 'label_y1'  },
  { key: 'y3',  labelKey: 'label_y3' },
  { key: 'y5',  labelKey: 'label_y5' },
  { key: 'y10', labelKey: 'label_y10' },
];

function fmt(v: number): string {
  const sign = v >= 0 ? '+' : '';
  return `${sign}${(v * 100).toFixed(1)}%`;
}

// Same scale as colorFor(), darkened: the bar shades are too light to read as
// small text (3.5:1 and below).
function textColorFor(v: number): string {
  if (v >= 0.10) return '#256b31';
  if (v >= 0.00) return '#3f6b2a';
  return '#a93226';
}

function colorFor(v: number): string {
  if (v >= 0.18) return 'var(--forest)';
  if (v >= 0.10) return '#2d7a3a';
  if (v >= 0.05) return '#5a8a3f';
  if (v >= 0.00) return '#8aab6a';
  return '#c0392b';
}

function ReturnPill({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex flex-col items-center gap-0.5">
      <span
        className="text-[13px] font-bold tabular-nums leading-none"
        style={{ color: textColorFor(value) }}
      >
        {fmt(value)}
      </span>
      <span className="text-[11px] font-medium uppercase tracking-wide text-[var(--charcoal)]/70 leading-none">
        {label}
      </span>
    </div>
  );
}

export default function StrategyReturnsBar({ strategyId, variant = 'card' }: Props) {
  const t = useTranslations('strategies_returns');
  const tDyn = asDynamic(t);
  const returns = STRATEGY_RETURNS[strategyId];
  if (!returns) return null;

  const translatedSource = tDyn(returns.source);

  /* ── Card variant: compact pill strip ─────────────────────────── */
  if (variant === 'card') {
    // Extract prefix for card (first part before parenthesis)
    const sourcePrefix = translatedSource.split('(')[0].trim();

    return (
      <div className="mt-4 rounded-xl border border-[var(--warm-tan)]/40 bg-[var(--warm-cream,#faf6ef)] px-3 py-2.5">
        <p className="mb-2 text-[11px] font-semibold uppercase tracking-widest text-[var(--charcoal)]/70">
          {t('title_card')}
        </p>
        <div className="grid grid-cols-4 divide-x divide-[var(--warm-tan)]/40">
          {PERIODS.map(({ key, labelKey }) => (
            <ReturnPill key={key} label={tDyn(labelKey)} value={returns[key]} />
          ))}
        </div>
        <p className="mt-2 text-[11px] leading-relaxed text-[var(--charcoal)]/70">
          {t('disclaimer_card', { source: sourcePrefix })}
        </p>
        {returns.estimated && (
          <p className="mt-1 text-[11px] leading-relaxed text-[var(--charcoal)]/70 italic">
            {t('disclaimer_estimated')}
          </p>
        )}
        {returns.netOfFees && (
          <p className="mt-1 text-[11px] leading-relaxed text-[var(--charcoal)]/70 italic">
            {t('disclaimer_net_of_fees')}
          </p>
        )}
      </div>
    );
  }

  /* ── Detail variant: horizontal bar chart ─────────────────────── */
  const max = Math.max(returns.y1, returns.y3, returns.y5, returns.y10);

  return (
    <div className="rounded-2xl border border-[var(--warm-tan)]/40 bg-[var(--warm-cream,#faf6ef)] px-5 py-4">
      <div className="mb-4 flex items-baseline justify-between gap-2">
        <h3 className="text-sm font-bold text-[var(--charcoal)]">
          {t('title_detail')}
        </h3>
        <span className="text-[11px] text-[var(--charcoal)]/70">
          {t('subtitle_detail')}
        </span>
      </div>

      <div className="space-y-3">
        {PERIODS.map(({ key, labelKey }) => {
          const value = returns[key];
          const barWidth = max > 0 ? Math.max(4, (value / max) * 100) : 4;
          return (
            <div key={key} className="flex items-center gap-3">
              <span className="w-12 shrink-0 text-right text-[11px] font-semibold text-[var(--charcoal)]/70">
                {tDyn(labelKey)}
              </span>
              <div className="relative h-5 flex-1 overflow-hidden rounded-full bg-[var(--warm-tan)]/25">
                <div
                  className="absolute inset-y-0 left-0 rounded-full transition-all duration-700"
                  style={{
                    width: `${barWidth}%`,
                    backgroundColor: colorFor(value),
                    opacity: 0.75,
                  }}
                />
              </div>
              <span
                className="w-14 shrink-0 text-right text-[13px] font-bold tabular-nums"
                style={{ color: textColorFor(value) }}
              >
                {fmt(value)}
              </span>
            </div>
          );
        })}
      </div>

      <p className="mt-4 text-[11px] leading-relaxed text-[var(--charcoal)]/70">
        {t('disclaimer_detail', { source: translatedSource })}
      </p>
      {returns.estimated && (
        <p className="mt-1 text-[11px] leading-relaxed text-[var(--charcoal)]/70 italic">
          {t('disclaimer_estimated')}
        </p>
      )}
      {returns.netOfFees && (
        <p className="mt-1 text-[11px] leading-relaxed text-[var(--charcoal)]/70 italic">
          {t('disclaimer_net_of_fees')}
        </p>
      )}
    </div>
  );
}
