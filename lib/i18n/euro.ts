/** Whole-euro amounts written the way the site's copy does: 1 000 €, €1.000, €1,000. */
export function euroFormatter(locale: string): (value: number) => string {
  const number = new Intl.NumberFormat(locale === 'en' ? 'en-GB' : `${locale}-BE`, { maximumFractionDigits: 0 });
  return value => (locale === 'fr' ? `${number.format(value)}\u00a0€` : `€${number.format(value)}`);
}
