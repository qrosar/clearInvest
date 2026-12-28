'use client';

import React from 'react';
import { useTranslations } from 'next-intl';
import Tooltip, { TooltipIcon } from '@/components/ui/Tooltip';
import { taxLevel, type Broker, type TaxLevel } from '@/lib/brokers/brokers';
import { asDynamic, type DynamicTranslator } from '@/lib/i18n/dynamicKeys';

// ── Helpers ───────────────────────────────────────────────────────────────────

// Explicit display order, grouped by tier
const DISPLAY_ORDER = [
  'medirect', 'trade_republic',                                    // recommended
  'rebel', 'ing', 'saxo', 'bolero', 'degiro', 'mexem', 'keytrade', 'bux',  // situational
  'ibkr', 'revolut',                                               // not_recommended
  'robinhood',                                                     // avoid
];

// ── Cell components ───────────────────────────────────────────────────────────
function Yes() {
  const t = useTranslations('brokers');
  return (
    <span role="img" aria-label={t('yes')} className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[var(--forest)]/10 text-sm font-bold text-[var(--forest)]">
      ✓
    </span>
  );
}
function No() {
  const t = useTranslations('brokers');
  return (
    <span role="img" aria-label={t('no')} className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-red-50 text-sm font-bold text-red-700">
      ✗
    </span>
  );
}
const TAX_PILL: Record<TaxLevel, string> = {
  all: 'bg-[var(--forest)]/10 text-[var(--forest)]',
  tob: 'bg-amber-100 text-amber-700',
  none: 'bg-red-50 text-red-700',
};

/** One pill for the whole Belgian tax picture: everything, TOB only, or nothing. */
function TaxCell({ level }: { level: TaxLevel }) {
  const t = useTranslations('brokers');
  return (
    <span
      className={`inline-flex h-6 items-center justify-center whitespace-nowrap rounded-full px-2 text-[11px] font-semibold ${TAX_PILL[level]}`}
    >
      {t(`tax_${level}`)}
    </span>
  );
}

/**
 * Fee fields hold either a message key or a ready-to-display literal ("€2,50").
 * Bare snake_case is the key shape; anything else is already display text.
 */
function resolve(t: DynamicTranslator, value: string) {
  return /^[a-z][a-z0-9_]*$/.test(value) ? t(value) : value;
}

function FeeCell({ value, note }: { value: string; note?: string }) {
  const isEmpty = value === '—';
  const baseClass = `font-mono text-xs ${isEmpty ? 'text-[var(--charcoal)]/70' : 'text-[var(--charcoal)]'}`;
  if (!note) return <span className={baseClass}>{value}</span>;
  return (
    <Tooltip text={note}>
      <span className={baseClass}>
        {value}
        <sup className="ml-px text-[11px] font-semibold not-italic text-[var(--charcoal)]/70">*</sup>
      </span>
    </Tooltip>
  );
}

function ColHeader({ label, tooltip }: { label: string; tooltip: string }) {
  return (
    <Tooltip text={tooltip}>
      <span className="inline-flex items-center justify-center gap-1">
        {label}
        <TooltipIcon />
      </span>
    </Tooltip>
  );
}

// Shared cell padding constants
const TH = 'px-3 py-3 text-xs font-semibold uppercase tracking-wide text-[var(--charcoal)]/70';
const TD = 'px-3 py-2.5';

// ── Main component ────────────────────────────────────────────────────────────
interface Props {
  brokers: Broker[];
  highlightIds: string[];
}

type TierKey = 'recommended' | 'situational' | 'not_recommended' | 'avoid';

export default function BrokerTable({ brokers, highlightIds }: Props) {
  const t = useTranslations('brokers');
  const tDyn = asDynamic(t);

  // Sort brokers by display order
  const sorted = [...brokers].sort((a, b) => {
    const ai = DISPLAY_ORDER.indexOf(a.id);
    const bi = DISPLAY_ORDER.indexOf(b.id);
    return (ai === -1 ? 999 : ai) - (bi === -1 ? 999 : bi);
  });

  const tierGroups: Array<{ key: TierKey; label: string; rows: Broker[] }> = [
    {
      key: 'recommended',
      label: t('tier_label_recommended'),
      rows: sorted.filter((b) => b.tier === 'recommended'),
    },
    {
      key: 'situational',
      label: t('tier_label_situational'),
      rows: sorted.filter((b) => b.tier === 'situational'),
    },
    {
      key: 'not_recommended',
      label: t('tier_label_not_recommended'),
      rows: sorted.filter((b) => b.tier === 'not_recommended'),
    },
    {
      key: 'avoid',
      label: t('tier_label_avoid'),
      rows: sorted.filter((b) => b.tier === 'avoid'),
    },
  ];

  // Left border color per tier
  const tierBorderColor: Record<TierKey, string> = {
    recommended: 'bg-[var(--sage)]',
    situational: '',
    not_recommended: 'bg-[var(--warm-tan)]',
    avoid: 'bg-red-400',
  };

  return (
    <div>
      <div className="overflow-x-auto rounded-2xl border border-[var(--warm-tan)]/40">
        <div className="h-1 rounded-t-2xl bg-[var(--forest)]" />

        <table className="w-full min-w-[780px] table-fixed bg-[var(--warm-white)] text-sm">
          {/* Column widths: Broker | Fixed | % | Savings | Fractional | Taxes | Protection */}
          <colgroup>
            <col style={{ width: '22%' }} />
            <col style={{ width: '12%' }} />
            <col style={{ width: '13%' }} />
            <col style={{ width: '11%' }} />
            <col style={{ width: '11%' }} />
            <col style={{ width: '16%' }} />
            <col style={{ width: '15%' }} />
          </colgroup>

          {/* ── Header ─────────────────────────────────────────────────── */}
          <thead>
            <tr className="border-b border-[var(--warm-tan)]/40 bg-[var(--warm-cream)]">
              <th className={`sticky left-0 z-10 bg-[var(--warm-cream)] ${TH} text-left`}>
                {t('col_broker')}
              </th>
              <th className={`${TH} text-center`}>
                <ColHeader label={t('col_fixed_fee')} tooltip={t('fee_tooltip')} />
              </th>
              <th className={`${TH} text-center`}>
                <ColHeader label={t('col_percent_fee')} tooltip={t('fee_tooltip')} />
              </th>
              <th className={`${TH} text-center`}>
                {t('col_savings_plan')}
              </th>
              <th className={`${TH} text-center`}>
                <ColHeader label={t('col_fractional')} tooltip={t('fractional_tooltip')} />
              </th>
              <th className={`${TH} text-center`}>
                <ColHeader label={t('col_taxes')} tooltip={t('taxes_tooltip')} />
              </th>
              <th className={`${TH} text-center`}>
                <ColHeader label={t('col_protection_cash')} tooltip={t('protection_cash_tooltip')} />
              </th>
            </tr>
          </thead>

          {/* ── Body — grouped by tier ──────────────────────────────────── */}
          <tbody>
            {tierGroups.map(({ key, label, rows }) => (
              rows.length === 0 ? null : (
                <React.Fragment key={key}>
                  {/* Tier divider row */}
                  <tr key={`divider-${key}`} className="border-b border-[var(--warm-tan)]/20 bg-[var(--warm-cream)]/60">
                    <td colSpan={7} className="px-4 py-1.5">
                      <span className="text-[11px] font-semibold uppercase tracking-widest text-[var(--charcoal)]/70">
                        {label}
                      </span>
                    </td>
                  </tr>

                  {/* Broker rows */}
                  {rows.map((broker, idx) => {
                    const dimmed = highlightIds.length > 0 && !highlightIds.includes(broker.id);
                    const rowBg = idx % 2 === 0 ? 'bg-[var(--warm-white)]' : 'bg-[var(--warm-cream)]';
                    const leftBorder = tierBorderColor[key];

                    return (
                      <tr
                        key={broker.id}
                        className={`border-b border-[var(--warm-tan)]/30 last:border-0 transition-opacity ${
                          dimmed ? 'opacity-25' : ''
                        } ${rowBg}`}
                      >
                        {/* Sticky broker name */}
                        <td className={`relative sticky left-0 z-10 ${TD} ${rowBg}`}>
                          {leftBorder && (
                            <div className={`absolute left-0 top-0 h-full w-0.5 ${leftBorder}`} />
                          )}
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="whitespace-nowrap font-semibold text-[var(--charcoal)]">
                              {broker.name}
                            </span>
                            {broker.recommendedBadge && (
                              <span
                                className={`rounded-full px-1.5 py-0.5 text-[11px] font-bold ${
                                  broker.recommendedBadge === 'meilleur_cout'
                                    ? 'bg-[var(--sage)]/20 text-[var(--forest)]'
                                    : 'bg-[var(--forest)]/10 text-[var(--forest)]'
                                }`}
                              >
                                {broker.recommendedBadge === 'meilleur_cout' ? '🏆' : '🤖'}
                              </span>
                            )}
                            {/* Tax risk has its own column; ℹ️ points to the card's other notes. */}
                            {broker.warningNote && (
                              <a
                                href={`#broker-${broker.id}`}
                                className="text-[11px] text-[var(--charcoal)]/70 no-underline hover:text-[var(--charcoal)]/75"
                                title={t('note_scroll_hint')}
                              >
                                ℹ️
                              </a>
                            )}
                          </div>
                        </td>

                        <td className={`${TD} text-center`}>
                          <FeeCell
                            value={resolve(tDyn, broker.fees.fixedFeePerTrade)}
                            note={broker.fees.note ? tDyn(broker.fees.note) : undefined}
                          />
                        </td>
                        <td className={`${TD} text-center`}>
                          <FeeCell
                            value={resolve(tDyn, broker.fees.percentFeePerTrade)}
                            note={broker.id === 'robinhood' ? tDyn('robinhood_fs0_note') : undefined}
                          />
                        </td>

                        <td className={`${TD} text-center`}>
                          {broker.automation.savingsPlan ? (
                            broker.id === 'saxo' ? (
                              <Tooltip text={tDyn('saxo_fs0_note')}>
                                <span className="cursor-help"><Yes /></span>
                              </Tooltip>
                            ) : (
                              <Yes />
                            )
                          ) : (
                            <No />
                          )}
                        </td>

                        <td className={`${TD} text-center`}>
                          {broker.automation.fractionalShares ? <Yes /> : <No />}
                        </td>

                        <td className={`${TD} text-center`}>
                          <TaxCell level={taxLevel(broker)} />
                        </td>

                        {/* Cash protection column */}
                        <td className={`${TD} text-center`}>
                          <span className={`whitespace-nowrap font-mono text-xs ${
                            broker.protectionCash === '—'
                              ? 'text-[var(--charcoal)]/70'
                              : 'text-[var(--charcoal)]'
                          }`}>
                            {broker.protectionCash}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </React.Fragment>
              )
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
