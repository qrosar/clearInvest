'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import Tooltip from '@/components/ui/Tooltip';
import type { Product } from '@/lib/calculator/products';
import { formatEuro, inTodaysEuros, ASSUMED_INFLATION, type TaxBreakdown, type DividendBreakdown } from '@/lib/calculator/compute';
import { asDynamic } from '@/lib/i18n/dynamicKeys';

interface SummaryEntry {
  finalValueAfterTax: number;
  totalTaxPaid: number;
  taxBreakdown: TaxBreakdown;
  dividends?: DividendBreakdown;
}

interface Props {
  products: Product[];
  summaryData: Record<string, SummaryEntry>;
  rates: Record<string, number>;
  lumpSum: number;
  monthlyContribution: number;
  years: number;
  isPensionLocked?: boolean;
  pensionAnnual?: 1050 | 1350;
}

function formatPct(rate: number): string {
  return parseFloat((rate * 100).toFixed(3)) + '%';
}

// ── Tax breakdown row ────────────────────────────────────────────────────────
function BreakdownRow({ label, amount }: { label: string; amount: number }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <span className="min-w-0 text-[var(--charcoal)]/70">{label}</span>
      <span className="flex-shrink-0 whitespace-nowrap text-right text-[var(--charcoal)]/75">{formatEuro(amount)}</span>
    </div>
  );
}

// ── Single result card ───────────────────────────────────────────────────────
function ResultCard({
  product, sd, rate, totalContributed, years, t,
}: {
  product: Product;
  sd: SummaryEntry;
  rate: number;
  totalContributed: number;
  years: number;
  t: ReturnType<typeof useTranslations<'calculator'>>;
}) {
  const td = useTranslations();
  const tdDyn = asDynamic(td);
  const [showBreakdown, setShowBreakdown] = useState(false);
  const isEtf = product.category === 'etf';
  const isBankProduct = !isEtf;
  const isActiveFund = product.subcategory === 'active-fund';
  const isPensionOnCard = !!(product.taxConfig?.pensionTax);
  const bd = sd.taxBreakdown;
  const div = sd.dividends;
  
  // finalValueAfterTax is already net of every tax and fee and, for pension
  // savings, already holds the reinvested tax relief. Subtracting the taxes or
  // crediting the relief again here would count them twice.
  const gain = sd.finalValueAfterTax - totalContributed;
    
  const gainPositive = gain >= 0;
  const hasCgt = bd.capitalGainsTax > 0;
  const hasPrecompte = bd.precompte > 0;
  const isInterestProduct = !!(product.taxConfig?.interestTax);
  const hasTer = bd.annualFeesCumulative > 0 && product.category === 'etf';
  const isBranche21 = !!(product.taxConfig?.branche21WithholdingTax);
  const isBranche21Exempt = isBranche21 && years >= (product.taxConfig?.branche21MinYears ?? 8);

  const name = product.name.startsWith('data.') ? tdDyn(product.name) : product.name;
  const provider = product.provider?.startsWith('data.') ? tdDyn(product.provider) : product.provider;

  // Dynamic rate label
  let rateLabel = t('param_gross_rate');
  if (product.subcategory === 'etf-strategy') {
    rateLabel = t('param_rate_etf');
  } else if (product.subcategory === 'active-fund' || isPensionOnCard) {
    rateLabel = t('param_rate_simulated');
  } else if (product.id.startsWith('savings-') || product.id.startsWith('depot-terme-')) {
    rateLabel = t('param_rate_savings');
  } else if (isBranche21) {
    rateLabel = t('param_rate_guaranteed');
  } else if (product.isCustom || product.subcategory === 'custom') {
    rateLabel = t('param_rate_estimated');
  }

  return (
    <div className="flex min-w-0 flex-col rounded-xl border border-[var(--warm-tan)]/40 bg-[var(--warm-white)] p-5">

      {/* ── Card header ─────────────────────────────────────── */}
      <div className="mb-4">
        <div className="flex min-w-0 items-center gap-2">
          <span className="h-2.5 w-2.5 flex-shrink-0 rounded-full" style={{ backgroundColor: product.color }} />
          <p className="min-w-0 truncate text-sm font-bold leading-tight text-[var(--charcoal)]" title={name}>
            {name}
          </p>
          {product.isCustom && (
            <span className="flex-shrink-0 text-xs leading-none" title={t('badge_custom')}>✏️</span>
          )}
        </div>
        <div className="mt-1.5 flex min-w-0 items-center justify-between gap-2 pl-[18px]">
          {provider
            ? <p className="min-w-0 truncate text-[11px] leading-tight text-[var(--charcoal)]/70" title={provider}>{provider}</p>
            : <span />
          }
          <span className={`flex-shrink-0 rounded px-1.5 py-0.5 text-[11px] font-semibold uppercase ${
            isEtf ? 'bg-[var(--forest)]/10 text-[var(--forest)]' : 'bg-[var(--warm-tan)]/50 text-[var(--charcoal)]/70'
          }`}>
            {isEtf ? t('badge_etf') : t('badge_bank')}
          </span>
        </div>
      </div>

      {/* ── Parameter rows ───────────────────────────────────── */}
      <div className="space-y-2 text-xs">
        <div className="flex items-baseline justify-between gap-3">
          <span className="min-w-0 text-[var(--charcoal)]/70">{rateLabel}</span>
          <span className="flex-shrink-0 whitespace-nowrap text-right text-[var(--charcoal)]/70">{formatPct(rate)}</span>
        </div>
        {isBankProduct && (
          <p className="text-[11px] italic leading-relaxed text-[var(--charcoal)]/70">
            {t('bank_rate_note')}
          </p>
        )}
        {(isActiveFund || isPensionOnCard) && product.grossBaseline !== undefined && product.ter !== undefined && (
          <p className="text-[11px] leading-relaxed text-[var(--charcoal)]/70">
            {t('rate_formula', { grossBaseline: formatPct(product.grossBaseline), ter: formatPct(product.ter) })}
          </p>
        )}
        {isActiveFund && (
          <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] leading-relaxed text-amber-800">
            {t('active_fund_warning', { rate: formatPct(rate) })}
            {product.warningNote && (
              <p className="mt-1 font-medium">
                {product.warningNote.startsWith('data.') || product.warningNote.startsWith('p_') ? tdDyn(product.warningNote) : product.warningNote}
              </p>
            )}
          </div>
        )}

        <div className="my-1 border-t border-[var(--warm-tan)]/30" />

        <div className="flex items-baseline justify-between gap-3">
          <span className="min-w-0 text-[var(--charcoal)]/70">{t('total_contributed')}</span>
          <span className="flex-shrink-0 whitespace-nowrap text-right font-medium text-[var(--charcoal)]">{formatEuro(totalContributed)}</span>
        </div>

        {isPensionOnCard && (
          <>
            <div className="flex items-baseline justify-between gap-3 text-xs -mt-1">
              <span className="flex min-w-0 items-center gap-1 text-[var(--charcoal)]/70 italic">
                {t('tax_relief_refund')}
                <Tooltip text={t('tax_relief_tooltip')} />
              </span>
              <span className="flex-shrink-0 whitespace-nowrap text-right font-medium text-[var(--forest)]">+{formatEuro(bd.taxBenefit)}</span>
            </div>
          </>
        )}

        <div className="flex items-center justify-between gap-3">
          <span className="flex min-w-0 items-center gap-1 text-[var(--charcoal)]/70">
            {t('total_tax')}
            {hasCgt && <Tooltip text={t('cgt_tooltip')} />}
          </span>
          <span className="flex-shrink-0 whitespace-nowrap text-right font-medium text-[var(--charcoal)]/75">{formatEuro(sd.totalTaxPaid)}</span>
        </div>
        <div className="flex items-baseline justify-between gap-3">
          <span className="min-w-0 text-[var(--charcoal)]/70">{t('total_gain')}</span>
          <span className="flex-shrink-0 whitespace-nowrap text-right font-semibold" style={{ color: gainPositive ? 'var(--forest)' : '#dc2626' }}>
            {gainPositive ? '+' : ''}{formatEuro(gain)}
          </span>
        </div>
      </div>

      {/* ── Dividend panel — the reason to pick an income strategy ─ */}
      {div && (
        <div className="mt-3 rounded-lg border border-[#e8d9a8] bg-[#fdf8e9] p-3">
          <div className="flex items-baseline justify-between gap-2">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-[#7a5f12]">
              {t('dividends_title')}
            </p>
            <p className="text-[11px] font-medium text-[#7a5f12]">
              {t('dividends_yield_inline', {
                gross: formatPct(div.grossYield),
                net: formatPct(div.netYield),
              })}
            </p>
          </div>

          <p className="mt-1.5 font-heading text-xl font-bold leading-none text-[#7a5f12]">
            {formatEuro(div.netTotal)}
          </p>
          <p className="mt-1 text-[11px] leading-snug text-[#7a5f12]">
            {t('dividends_net_over_period', { years })}
          </p>

          <div className="mt-2 space-y-1 border-t border-[#e8d9a8] pt-2 text-xs">
            <div className="flex items-baseline justify-between gap-3">
              <span className="min-w-0 text-[#7a5f12]">{t('dividends_gross')}</span>
              <span className="flex-shrink-0 whitespace-nowrap text-right text-[#7a5f12]">{formatEuro(div.grossTotal)}</span>
            </div>
            <div className="flex items-baseline justify-between gap-3">
              <span className="min-w-0 text-[#7a5f12]">{t('dividends_precompte')}</span>
              <span className="flex-shrink-0 whitespace-nowrap text-right text-[#b45309]">−{formatEuro(div.precompte)}</span>
            </div>
            <div className="flex items-baseline justify-between gap-3 border-t border-[#e8d9a8] pt-1">
              <span className="min-w-0 text-[#7a5f12]">{t('dividends_if_cashed_out')}</span>
              <span className="flex-shrink-0 whitespace-nowrap text-right font-medium text-[#7a5f12]">{formatEuro(div.cashCollected)}</span>
            </div>
          </div>
        </div>
      )}

      {/* ── Final value — pushed to bottom ───────────────────── */}
      <div className="mt-auto border-t border-[var(--warm-tan)]/30 pt-4">
        <p className="text-[11px] uppercase tracking-wide text-[var(--charcoal)]/70">
          {div ? t('final_value_reinvested') : t('final_value')}
        </p>
        <p className="mt-1 font-heading text-2xl font-bold leading-none text-[var(--charcoal)]">
          {formatEuro(sd.finalValueAfterTax)}
        </p>
        <p className="mt-1.5 text-xs leading-snug text-[var(--charcoal)]/70">
          {t('final_value_real', {
            amount: formatEuro(inTodaysEuros(sd.finalValueAfterTax, years)),
            rate: formatPct(ASSUMED_INFLATION),
          })}
        </p>

        {div && (
          <div className="mt-3 border-t border-dashed border-[var(--warm-tan)]/50 pt-2.5">
            <p className="text-[11px] uppercase tracking-wide text-[var(--charcoal)]/70">
              {t('final_value_cashed_out')}
            </p>
            <p className="mt-1 font-heading text-xl font-bold leading-none text-[var(--charcoal)]/75">
              {formatEuro(div.totalIfCashedOut)}
            </p>
            <p className="mt-1 text-[11px] leading-snug text-[var(--charcoal)]/70">
              {t('final_value_cashed_out_detail', {
                portfolio: formatEuro(div.portfolioIfCashedOut),
                cash: formatEuro(div.cashCollected),
              })}
            </p>
          </div>
        )}
      </div>

      {/* ── Expandable breakdown ─────────────────────────────── */}
      <div className="mt-3 border-t border-[var(--warm-tan)]/30 pt-2">
        <button
          type="button"
          onClick={() => setShowBreakdown(v => !v)}
          aria-expanded={showBreakdown}
          className="flex w-full items-center justify-between text-left"
        >
          <span className="text-xs font-medium text-[var(--charcoal)]/70">
            {t('tax_detail_label')}
          </span>
          <span
            className="text-[11px] text-[var(--charcoal)]/70 transition-transform duration-200"
            style={{ transform: showBreakdown ? 'rotate(180deg)' : 'rotate(0deg)' }}
            aria-hidden
          >
            ▾
          </span>
        </button>

        <div
          inert={!showBreakdown}
          className="overflow-hidden transition-all duration-300 ease-in-out"
          style={{ maxHeight: showBreakdown ? '500px' : '0px' }}
        >
          <div className="mt-2 space-y-1.5 text-xs">
            {bd.tobBuy > 0 && <BreakdownRow label={t('tax_detail_tob_buy')} amount={bd.tobBuy} />}
            {bd.tobSell > 0 && <BreakdownRow label={t('tax_detail_tob_sell')} amount={bd.tobSell} />}
            {/* Précompte: branche 21 shows context-sensitive label; others show normal label */}
            {isBranche21Exempt ? (
              <div className="flex items-baseline justify-between gap-3">
                <span className="min-w-0 text-[var(--charcoal)]/70">{t('tax_detail_precompte_interest')}</span>
                <span className="flex-shrink-0 whitespace-nowrap text-right text-[var(--forest)]">{t('tax_detail_branche21_exempt')}</span>
              </div>
            ) : hasPrecompte && (
              <BreakdownRow
                label={isBranche21 ? t('tax_detail_precompte_branche21_early') : isInterestProduct ? t('tax_detail_precompte_interest') : t('tax_detail_precompte_div')}
                amount={bd.precompte}
              />
            )}
            {bd.reynders > 0 && <BreakdownRow label={t('tax_detail_reynders')} amount={bd.reynders} />}
            {bd.capitalGainsTax > 0 && <BreakdownRow label={t('tax_detail_cgt')} amount={bd.capitalGainsTax} />}
            {bd.premiumTax > 0 && <BreakdownRow label={t('tax_detail_premium_tax')} amount={bd.premiumTax} />}
            {bd.entryFees > 0 && <BreakdownRow
              label={isBranche21 ? t('tax_detail_entry_fee_assureur') : (isPensionOnCard || isActiveFund) ? t('tax_detail_entry_fee_fund') : t('tax_detail_entry_fee')}
              amount={bd.entryFees}
            />}
            
            {/* Pension exit tax (8%) */}
            {bd.pensionTax > 0 && (
              <div className="flex items-baseline justify-between gap-3">
                <span className="min-w-0 text-[var(--charcoal)]/70">{t('tax_detail_pension')}</span>
                <span className="flex-shrink-0 whitespace-nowrap text-right text-[#dc2626]">−{formatEuro(bd.pensionTax)}</span>
              </div>
            )}

            {/* TER — shown separately, already in rate */}
            {hasTer && (
              <div className="flex items-baseline justify-between gap-3 pt-1">
                <span className="min-w-0 text-[var(--charcoal)]/70">{t('tax_detail_ter')}</span>
                <span className="flex-shrink-0 whitespace-nowrap text-right text-[var(--charcoal)]/70">{formatEuro(bd.annualFeesCumulative)}</span>
              </div>
            )}

            {/* Total */}
            <div className="flex items-baseline justify-between gap-3 border-t border-[var(--warm-tan)]/30 pt-1.5">
              <span className="min-w-0 font-semibold text-[var(--charcoal)]/70">{t('tax_detail_total')}</span>
              <span className="flex-shrink-0 whitespace-nowrap text-right font-semibold text-[var(--charcoal)]">{formatEuro(bd.total)}</span>
            </div>

            {hasTer && (
              <p className="text-[11px] leading-relaxed text-[var(--charcoal)]/70">
                {t('tax_detail_ter_note')}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Main export ──────────────────────────────────────────────────────────────
export default function ResultSummary({ products, summaryData, rates, lumpSum, monthlyContribution, years, isPensionLocked, pensionAnnual }: Props) {
  const t = useTranslations('calculator');
  const totalContributed = lumpSum + monthlyContribution * 12 * years;

  if (!products.length) return null;

  const single = products.length === 1;

  return (
    <div className="mt-5 space-y-4">
      <div
        className={single ? 'mx-auto w-full max-w-[420px]' : 'grid grid-cols-1 gap-4 sm:grid-cols-2'}
      >
        {products.map(product => {
          const sd = summaryData[product.id] ?? { finalValueAfterTax: 0, totalTaxPaid: 0, taxBreakdown: { tobBuy: 0, tobSell: 0, precompte: 0, reynders: 0, capitalGainsTax: 0, entryFees: 0, premiumTax: 0, annualFeesCumulative: 0, pensionTax: 0, taxBenefit: 0, total: 0 } };
          return (
            <ResultCard
              key={product.id}
              product={product}
              sd={sd}
              rate={rates[product.id] ?? product.defaultRate}
              totalContributed={totalContributed}
              years={years}
              t={t}
            />
          );
        })}
      </div>

      {/* ── Bank data horizon note ───────────────────────────── */}
      {products.some(p => p.category === 'bank') && (
        <p className="text-xs leading-relaxed text-[var(--charcoal)]/70">
          {t('bank_data_note')}
        </p>
      )}

      {/* ── Branche 21 note ──────────────────────────────────── */}
      {products.some(p => p.taxConfig?.branche21WithholdingTax) && (
        <p className="text-xs leading-relaxed text-[var(--charcoal)]/70">
          {t('branche21_note')}
        </p>
      )}

      {/* ── Pension comparison note ───────────────────────────── */}
      {isPensionLocked && pensionAnnual && (
        <p className="text-xs leading-relaxed text-[#92400e]">
          {t('pension_comparison_note', {
            monthly: new Intl.NumberFormat('fr-BE', { style: 'currency', currency: 'EUR', minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(pensionAnnual / 12),
            annual: new Intl.NumberFormat('fr-BE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(pensionAnnual),
            rate: pensionAnnual === 1050 ? 30 : 25,
          })}
        </p>
      )}

    </div>
  );
}
