import { getLocale, getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import {
  EXAMPLE_ETF,
  EXAMPLE_ETF_PERIOD,
  EXAMPLE_SAVINGS,
  EXAMPLE_YEARS,
  exampleSimulations,
} from '@/lib/calculator/examples';
import { PRODUCTS } from '@/lib/calculator/products';
import { euroFormatter } from '@/lib/i18n/euro';

const LINKS = [
  { key: 'link_etf', href: '/strategies/tout-en-un' },
  { key: 'link_bank', href: '/comprendre/produits-bancaires' },
  { key: 'link_tax', href: '/comprendre/fiscalite' },
  { key: 'link_buy', href: '/ressources/premier-achat' },
] as const;

/**
 * Worked examples and explanations under the calculator.
 *
 * The calculator itself only renders in the browser, so this is the part of the
 * page that exists as plain HTML. Every rate comes from the product data.
 */
export default async function CalculatorGuide() {
  const t = await getTranslations('calculatorGuide');
  const locale = await getLocale();

  const euro = euroFormatter(locale);
  const percent = (fraction = 0, digits = 0) =>
    `${new Intl.NumberFormat(locale, { minimumFractionDigits: digits, maximumFractionDigits: 2 }).format(fraction * 100)}%`;
  const taxes = (id: string) => PRODUCTS.find(p => p.id === id)?.taxConfig ?? {};

  const savingsTax = EXAMPLE_SAVINGS.taxConfig ?? {};
  const etfTax = EXAMPLE_ETF.taxConfig ?? {};
  const rows = exampleSimulations();

  const points = [
    {
      title: t('savings_title'),
      text: t('savings_text', {
        exemption: euro(savingsTax.interestExemption ?? 0),
        tax: percent(savingsTax.interestTax),
      }),
    },
    {
      title: t('fixed_title'),
      text: t('fixed_text', {
        tax: percent(taxes('depot-terme-argenta-1yr').interestTax),
        premium: percent(taxes('branche21').premiumTax),
      }),
    },
    {
      title: t('etf_title'),
      text: t('etf_text', { tob: percent(etfTax.tob, 2), cgt: percent(etfTax.capitalGainsTax) }),
    },
  ];

  return (
    <div className="mx-auto mt-16 max-w-3xl border-t border-[var(--warm-tan)]/50 pt-12">
      <section>
        <h2 className="font-heading text-2xl font-bold text-[var(--charcoal)]">
          {t('examples_title', { years: EXAMPLE_YEARS })}
        </h2>
        <div className="mt-5 overflow-x-auto rounded-xl border border-[var(--warm-tan)]/40 bg-white">
          <table className="w-full text-right text-[13px] tabular-nums sm:text-sm">
            <thead>
              <tr className="bg-[var(--warm-tan)]/10 align-bottom text-[11px] text-[var(--charcoal)] sm:text-sm">
                <th scope="col" className="px-2 py-3 text-left font-semibold sm:px-5">{t('col_monthly')}</th>
                <th scope="col" className="px-2 py-3 font-semibold sm:px-5">{t('col_paid')}</th>
                <th scope="col" className="px-2 py-3 font-semibold sm:px-5">
                  {t('col_savings', { rate: percent(EXAMPLE_SAVINGS.defaultRate ?? 0, 2) })}
                </th>
                <th scope="col" className="px-2 py-3 font-semibold text-[var(--forest)] sm:px-5">
                  {t('col_etf', { rate: percent(EXAMPLE_ETF.defaultRate ?? 0) })}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--warm-tan)]/20">
              {rows.map(row => (
                <tr key={row.monthly}>
                  <th scope="row" className="px-2 py-3 text-left font-semibold text-[var(--charcoal)] sm:px-5">{euro(row.monthly)}</th>
                  <td className="px-2 py-3 text-[var(--charcoal)]/75 sm:px-5">{euro(row.paidIn)}</td>
                  <td className="px-2 py-3 font-medium text-[var(--charcoal)] sm:px-5">{euro(row.savings)}</td>
                  <td className="px-2 py-3 font-semibold text-[var(--forest)] sm:px-5">{euro(row.etf)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs leading-relaxed text-[var(--charcoal)]/70">
          {t('examples_note', { period: EXAMPLE_ETF_PERIOD })}
        </p>
      </section>

      <section className="mt-12">
        <h2 className="font-heading text-2xl font-bold text-[var(--charcoal)]">{t('guide_title')}</h2>
        <div className="mt-5 space-y-5">
          {points.map(point => (
            <div key={point.title}>
              <h3 className="text-base font-bold text-[var(--charcoal)]">{point.title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-[var(--charcoal)]/75">{point.text}</p>
            </div>
          ))}
        </div>
      </section>

      <nav aria-label={t('links_title')} className="mt-10">
        <h2 className="text-sm font-semibold text-[var(--charcoal)]">{t('links_title')}</h2>
        <ul className="mt-3 space-y-2 text-sm">
          {LINKS.map(({ key, href }) => (
            <li key={key}>
              <Link href={href} className="text-[var(--forest)] underline underline-offset-2 hover:no-underline">
                {t(key)}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
