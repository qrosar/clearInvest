'use client';

import { useLocale, useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import type { Strategy } from '@/lib/strategies/strategies';
import type { StrategyContent, Alternative } from '@/lib/strategies/strategyContent';
import StrategyReturnsBar from './StrategyReturnsBar';
import { asDynamic, type DynamicTranslator } from '@/lib/i18n/dynamicKeys';

interface Props {
  strategy: Strategy;
  content: StrategyContent | null;
  /** Extra section for one strategy, rendered by the route on the server */
  comparison?: React.ReactNode;
}

function Badge({ children, className }: { children: React.ReactNode; className: string }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${className}`}>
      {children}
    </span>
  );
}

// ── Key fact box ──────────────────────────────────────────────────────────────
function FactBox({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="flex flex-col rounded-xl border border-[var(--warm-tan)]/40 bg-[var(--warm-white)] px-4 py-3">
      <span className="text-[11px] uppercase tracking-wide text-[var(--charcoal)]/70">{label}</span>
      <span className="mt-1 text-lg font-bold leading-tight text-[var(--charcoal)]">{value}</span>
      {sub && <span className="mt-0.5 text-[11px] text-[var(--charcoal)]/70">{sub}</span>}
    </div>
  );
}

// ── Single alternative card ───────────────────────────────────────────────────
// ts/td resolve keys that come from strategy data, so they arrive widened.
function AlternativeCard({ alt, t, tsDyn, tdDyn }: {
  alt: Alternative;
  t: ReturnType<typeof useTranslations<'strategyDetail'>>;
  tsDyn: DynamicTranslator;
  tdDyn: DynamicTranslator;
}) {
  const tickers = alt.ticker.split(' + ');
  const isins = alt.isin.split(' + ');

  return (
    <div className="flex flex-col rounded-xl border border-[var(--warm-tan)]/40 bg-[var(--warm-white)] p-5">
      {/* Header */}
      <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-1.5">
            {tickers.map((tk, i) => (
              <span key={tk} className="font-mono text-base font-bold text-[var(--charcoal)]">
                {tk}{i < tickers.length - 1 && <span className="font-sans font-normal text-[var(--charcoal)]/70"> + </span>}
              </span>
            ))}
          </div>
          <p className="mt-0.5 text-xs text-[var(--charcoal)]/70">{alt.name}</p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-1.5">
          <span className="rounded-full bg-[var(--warm-tan)]/30 px-2 py-0.5 text-[11px] font-semibold text-[var(--charcoal)]/75">
            TER {alt.ter.toFixed(2)}%
          </span>
          <span className="rounded-full bg-[var(--warm-tan)]/30 px-2 py-0.5 text-[11px] font-semibold text-[var(--charcoal)]/75">
            TOB {(alt.tob * 100).toFixed(2)}%
          </span>
          {alt.accumulating ? (
            <span className="rounded-full bg-[var(--forest)]/10 px-2 py-0.5 text-[11px] font-semibold text-[var(--forest)]">
              {t('acc_label')}
            </span>
          ) : (
            <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-700">
              {t('dist_label')}
            </span>
          )}
        </div>
      </div>

      {/* ISINs + justETF links */}
      <div className="mb-3 flex flex-wrap gap-2">
        {isins.map(isin => (
          <a
            key={isin}
            href={`https://www.justetf.com/en/etf-profile.html?isin=${isin.trim()}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded border border-[var(--warm-tan)]/60 px-2 py-0.5 text-[11px] text-[var(--charcoal)]/70 hover:border-[var(--forest)]/40 hover:text-[var(--forest)] transition-colors"
          >
            <span className="font-mono">{isin.trim()}</span>
            <span>↗</span>
          </a>
        ))}
      </div>

      {/* Pros / Cons */}
      <div className="mb-3 grid gap-3 sm:grid-cols-2">
        <div>
          <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-[var(--forest)]">{t('alt_pros')}</p>
          <ul className="space-y-0.5">
            {alt.pros.map((p, i) => (
              <li key={i} className="flex gap-1.5 text-xs leading-snug text-[var(--charcoal)]/75">
                <span className="mt-0.5 shrink-0 text-[var(--forest)]">+</span>
                {p.startsWith('data.') ? tdDyn(p) : tsDyn(p)}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-red-700">{t('alt_cons')}</p>
          <ul className="space-y-0.5">
            {alt.cons.map((c, i) => (
              <li key={i} className="flex gap-1.5 text-xs leading-snug text-[var(--charcoal)]/75">
                <span className="mt-0.5 shrink-0 text-red-700/60">−</span>
                {c.startsWith('data.') ? tdDyn(c) : tsDyn(c)}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Verdict */}
      <div className="rounded-lg bg-[var(--warm-tan)]/15 px-3 py-2 text-xs leading-relaxed text-[var(--charcoal)]/70">
        <span className="font-semibold text-[var(--charcoal)]/70">{t('alt_verdict')} : </span>
        {alt.verdict.startsWith('data.') ? tdDyn(alt.verdict) : tsDyn(alt.verdict)}
      </div>
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────
export default function StrategyDetail({ strategy, content, comparison }: Props) {
  const locale = useLocale();
  const t = useTranslations('strategyDetail');
  const tDyn = asDynamic(t);
  const ts = useTranslations('strategies');
  const tsDyn = asDynamic(ts);
  const td = useTranslations();
  const tdDyn = asDynamic(td);

  const weightedTer = strategy.etfs.reduce(
    (sum, e) => sum + (e.ter * e.allocation) / 100,
    0
  );

  const hasDistributing = content?.hasDistributing ?? strategy.etfs.some(e => !e.accumulating);
  const hasReynders = content?.hasReynders ?? false;

  const name = strategy.name.startsWith('data.') ? tdDyn(strategy.name) : tsDyn(strategy.name);
  const tagline = strategy.tagline.startsWith('data.') ? tdDyn(strategy.tagline) : tsDyn(strategy.tagline);
  const description = strategy.description.startsWith('data.') ? tdDyn(strategy.description) : tsDyn(strategy.description);

  return (
    <div className="mx-auto max-w-4xl px-4 pb-16 sm:px-6">

      {/* ── Back button ──────────────────────────────────────────── */}
      <div className="py-6">
        <Link
          href="/strategies"
          className="inline-flex items-center gap-1.5 text-sm text-[var(--charcoal)]/70 hover:text-[var(--charcoal)] transition-colors"
        >
          <span>←</span>
          {t('back')}
        </Link>
      </div>

      {/* ── Header ───────────────────────────────────────────────── */}
      <div className="mb-8 overflow-hidden rounded-2xl border border-[var(--warm-tan)]/40 bg-[var(--warm-white)]">
        {/* Colored accent bar */}
        <div className="h-2 w-full" style={{ backgroundColor: strategy.color }} />

        <div className="p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="font-heading text-3xl font-bold leading-tight text-[var(--charcoal)]">
                {name}
              </h1>
              <p className="mt-1 text-base text-[var(--charcoal)]/70">{tagline}</p>
            </div>
          </div>

          {/* Badges */}
          <div className="mt-4 flex flex-wrap gap-2">
            <Badge className="bg-[var(--warm-tan)]/40 text-[var(--charcoal)]/75">
              {tDyn(`complexity_${strategy.complexity}`)}
            </Badge>
            {strategy.horizon.map(h => (
              <Badge key={h} className="bg-[var(--warm-tan)]/40 text-[var(--charcoal)]/75">
                {tDyn(`horizon_${h}`)}
              </Badge>
            ))}
            {strategy.esg && (
              <Badge className="bg-[var(--forest)]/10 text-[var(--forest)]">ESG</Badge>
            )}
            <Badge className="bg-[var(--warm-tan)]/20 text-[var(--forest)]">
              TOB {(strategy.tob * 100).toFixed(2)}%
            </Badge>
          </div>

          <p className="mt-5 text-sm leading-relaxed text-[var(--charcoal)]/75">
            {description}
          </p>

          {strategy.warnings && strategy.warnings.length > 0 && (
            <div className="mt-4 space-y-2">
              {strategy.warnings.map((w, i) => {
                const translated = w.startsWith('data.') ? tdDyn(w) : tsDyn(w);
                return (
                  <div
                    key={i}
                    className={`rounded-lg px-4 py-3 text-xs leading-relaxed ${
                      translated.startsWith('⚠️') ? 'bg-amber-50 text-amber-800' : 'bg-slate-50 text-slate-600'
                    }`}
                  >
                    {translated}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* ── Key facts grid ───────────────────────────────────────── */}
      <section className="mb-10">
        <h2 className="mb-4 font-heading text-xl font-bold text-[var(--charcoal)]">{t('key_facts')}</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <FactBox label={t('fact_tob')} value={`${(strategy.tob * 100).toFixed(2)}%`} sub={t('fact_tob_sub')} />
          <FactBox label={t('fact_ter')} value={`${weightedTer.toFixed(2)}%`} sub={t('fact_ter_sub')} />
          {content && (
            <FactBox
              label={t('fact_securities')}
              value={`~${content.numberOfSecurities.toLocaleString(locale)}`}
              sub={t('fact_securities_sub')}
            />
          )}
          <FactBox
            label={t('fact_return')}
            value={`~${(strategy.historicalReturn * 100).toFixed(1)}${t('per_year')}`}
            sub={strategy.historicalReturnPeriod}
          />
          <FactBox
            label={t('fact_reynders')}
            value={hasReynders ? t('fact_reynders_yes') : t('fact_reynders_no')}
          />
          <FactBox
            label={t('fact_dividends')}
            value={hasDistributing ? t('fact_dividends_distributing') : t('fact_dividends_accumulating')}
          />
        </div>
        {strategy.historicalReturnNote && (
          <p className="mt-2 text-xs italic leading-relaxed text-[var(--charcoal)]/70">
            {strategy.historicalReturnNote.startsWith('data.') ? tdDyn(strategy.historicalReturnNote) : tsDyn(strategy.historicalReturnNote)}
          </p>
        )}
      </section>

      {/* ── ETF composition ──────────────────────────────────────── */}
      <section className="mb-10">
        <h2 className="mb-4 font-heading text-xl font-bold text-[var(--charcoal)]">{t('composition')}</h2>
        <div className="space-y-3">
          {strategy.etfs.map(etf => (
            <div
              key={etf.ticker}
              className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[var(--warm-tan)]/40 bg-[var(--warm-white)] px-5 py-4"
            >
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-base font-bold text-[var(--charcoal)]">{etf.ticker}</span>
                  <span className="rounded-full bg-[var(--warm-tan)]/30 px-2 py-0.5 text-[11px] font-semibold text-[var(--charcoal)]/70">
                    {etf.allocation}%
                  </span>
                  {etf.accumulating ? (
                    <span className="rounded bg-[var(--forest)]/10 px-1.5 py-0.5 text-[11px] font-semibold text-[var(--forest)]">{t('acc_label')}</span>
                  ) : (
                    <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[11px] font-semibold text-amber-700">{t('dist_label')}</span>
                  )}
                </div>
                <p className="text-xs text-[var(--charcoal)]/75">{etf.name}</p>
                <p className="text-[11px] text-[var(--charcoal)]/70">{t('isin_label')} {etf.isin}</p>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-2">
                <span className="text-sm font-semibold text-[var(--charcoal)]/70">TER {etf.ter.toFixed(2)}%</span>
                <a
                  href={`https://www.justetf.com/en/etf-profile.html?isin=${etf.isin}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-medium text-[var(--forest)] hover:text-[var(--forest)] transition-colors"
                >
                  {t('justetf_link')}
                  <span>↗</span>
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>

      {comparison}

      {/* ── Historical returns ── */}
      <section className="mb-10">
        <StrategyReturnsBar strategyId={strategy.id} variant="detail" />
      </section>

      {/* ── Why this strategy ────────────────────────────────────── */}
      {content?.whyPoints && content.whyPoints.length > 0 && (
        <section className="mb-10">
          <h2 className="mb-4 font-heading text-xl font-bold text-[var(--charcoal)]">{t('why_title')}</h2>
          <div className="rounded-xl border border-[var(--warm-tan)]/40 bg-[var(--warm-white)] p-6">
            <ul className="space-y-4">
              {content.whyPoints.map((point, i) => (
                <li key={i} className="flex gap-3 text-sm leading-relaxed text-[var(--charcoal)]/70">
                  <span
                    className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white"
                    style={{ backgroundColor: strategy.color }}
                  >
                    {i + 1}
                  </span>
                  {point.startsWith('data.') ? tdDyn(point) : tsDyn(point)}
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* ── Alternatives ─────────────────────────────────────────── */}
      {content?.alternatives && content.alternatives.length > 0 && (
        <section className="mb-10">
          <h2 className="mb-4 font-heading text-xl font-bold text-[var(--charcoal)]">{t('alternatives_title')}</h2>
          <div className="space-y-4">
            {content.alternatives.map(alt => (
              <AlternativeCard key={alt.ticker} alt={alt} t={t} tsDyn={tsDyn} tdDyn={tdDyn} />
            ))}
          </div>
        </section>
      )}

      {/* ── Fiscal disclaimer ────────────────────────────────────── */}
      {content?.fiscalNote && (
        <section className="mb-10">
          <h2 className="mb-3 font-heading text-xl font-bold text-[var(--charcoal)]">{t('disclaimer_title')}</h2>
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm leading-relaxed text-amber-900/80">
            {content.fiscalNote.startsWith('data.') ? tdDyn(content.fiscalNote) : tsDyn(content.fiscalNote)}
          </div>
        </section>
      )}

      {/* ── CTA ──────────────────────────────────────────────────── */}
      <div className="flex flex-wrap items-center gap-4">
        <Link
          href={`/calculateur?strategy=${strategy.id}`}
          className="inline-flex items-center gap-2 rounded-xl bg-[var(--forest)] px-6 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:opacity-90 hover:shadow-md"
        >
          {t('cta_simulate')}
          <span>→</span>
        </Link>
        <Link
          href="/ressources/premier-achat"
          className="inline-flex items-center gap-2 rounded-xl border border-[var(--forest)]/30 px-6 py-3 text-sm font-semibold text-[var(--forest)] transition-colors hover:bg-[var(--forest)]/5"
        >
          {t('cta_buy')}
        </Link>
        <Link
          href="/strategies"
          className="text-sm text-[var(--charcoal)]/70 hover:text-[var(--charcoal)] transition-colors"
        >
          {t('back')}
        </Link>
      </div>

    </div>
  );
}
