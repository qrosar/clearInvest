/**
 * Where the site's time-sensitive figures come from.
 *
 * Only list a page that was opened and that states the figure it supports.
 * Prefer the primary source (public authority, the provider itself) to a
 * comparison site: those have lagged by months.
 */
type Localised = { fr: string; nl: string; en: string };

interface Source {
  publisher: string;
  title: Localised;
  /** One URL, or one per language when the publisher translates the page. */
  href: string | Localised;
}

const SOURCES = {
  cgt: {
    publisher: 'SPF Finances / FOD Financiën',
    title: { fr: 'Taxe sur les plus-values', nl: 'Meerwaardebelasting', en: 'Capital gains tax (in French)' },
    href: {
      fr: 'https://fin.belgium.be/fr/particuliers/declaration-impot/revenus/taxe-plus-values',
      nl: 'https://fin.belgium.be/nl/particulieren/belastingaangifte/inkomsten/meerwaardebelasting',
      en: 'https://fin.belgium.be/fr/particuliers/declaration-impot/revenus/taxe-plus-values',
    },
  },
  tob: {
    publisher: 'SPF Finances / FOD Financiën',
    title: { fr: 'Taxe sur les opérations de bourse', nl: 'Taks op de beursverrichtingen (in het Frans)', en: 'Stock exchange tax (in French)' },
    href: 'https://finances.belgium.be/fr/experts_partenaires/investisseurs/taxe-sur-les-operations-de-bourse',
  },
  fsmaRegister: {
    publisher: 'FSMA',
    title: { fr: 'Fonds étrangers enregistrés en Belgique (PDF)', nl: 'In België geregistreerde buitenlandse fondsen (PDF, in het Frans)', en: 'Foreign funds registered in Belgium (PDF, in French)' },
    href: 'https://www.fsma.be/sites/default/files/media/files/replacement_files/ccp2_li_FR.pdf',
  },
  tact: {
    publisher: 'KBC',
    title: { fr: 'Taxe annuelle sur les comptes-titres', nl: 'Jaarlijkse taks op effectenrekeningen (in het Frans)', en: 'Annual securities account tax (in French)' },
    href: 'https://www.kbc.be/particuliers/fr/informations-legales/documentation-investissements/taxe-sur-comptes-titres.html',
  },
  savingsTax: {
    publisher: 'Wikifin (FSMA)',
    title: { fr: 'Intérêts et dividendes : exonérations', nl: 'Vrijstellingen voor interesten en dividenden (in het Frans)', en: 'Interest and dividend exemptions (in French)' },
    href: 'https://www.wikifin.be/fr/impots-emploi-et-revenus/declaration-dimpots/vos-investissements-leurs-avantages-fiscaux/les',
  },
  pension: {
    publisher: 'SPF Finances / FOD Financiën',
    title: { fr: 'Épargne-pension', nl: 'Pensioensparen', en: 'Pension savings (in French)' },
    href: {
      fr: 'https://fin.belgium.be/fr/particuliers/avantages-fiscaux/epargne-pension',
      nl: 'https://fin.belgium.be/nl/particulieren/belastingvoordelen/pensioensparen',
      en: 'https://fin.belgium.be/fr/particuliers/avantages-fiscaux/epargne-pension',
    },
  },
  inflation: {
    publisher: 'Statbel',
    title: { fr: 'Indice des prix à la consommation, décembre 2026', nl: 'Consumptieprijsindex, december 2026', en: 'Consumer price index, December 2026' },
    href: {
      fr: 'https://statbel.fgov.be/fr/themes/prix-la-consommation/indice-des-prix-la-consommation',
      nl: 'https://statbel.fgov.be/nl/themas/consumptieprijsindex/consumptieprijsindex',
      en: 'https://statbel.fgov.be/en/themes/consumer-prices/consumer-price-index',
    },
  },
  activeFunds: {
    publisher: 'Morningstar',
    title: { fr: 'European Active/Passive Barometer, données à fin 2025 (en anglais)', nl: 'European Active/Passive Barometer, gegevens eind 2025 (in het Engels)', en: 'European Active/Passive Barometer, data to end 2025' },
    href: 'https://www.morningstar.com/content/cs-assets/v3/assets/blt9415ea4cc4157833/blt8fb375eeef108ef0/69947fdc73e3df0008d2cd5a/European_Active-Passive_Barometer_H12026.pdf',
  },
  indexReturns: {
    publisher: 'Curvo',
    title: { fr: 'Backtest : rendements historiques des indices en euros (en anglais)', nl: 'Backtest: historische indexrendementen in euro (in het Engels)', en: 'Backtest: historical index returns in euros' },
    href: 'https://curvo.eu/backtest/en',
  },
  ecbRates: {
    publisher: 'BCE / ECB',
    title: { fr: 'Taux directeurs (en anglais)', nl: 'Beleidsrentes (in het Engels)', en: 'Key interest rates' },
    href: 'https://www.ecb.europa.eu/stats/policy_and_exchange_rates/key_ecb_interest_rates/html/index.en.html',
  },
  estr: {
    publisher: 'BCE / ECB',
    title: { fr: '€STR, taux au jour le jour (en anglais)', nl: '€STR, daggeldrente (in het Engels)', en: '€STR, euro short-term rate' },
    href: 'https://www.ecb.europa.eu/stats/financial_markets_and_interest_rates/euro_short-term_rate/html/index.en.html',
  },
  foreignAccounts: {
    publisher: 'BNB / NBB',
    title: { fr: 'Déclarer un compte étranger au PCC (en anglais)', nl: 'Een buitenlandse rekening aangeven bij het CAP (in het Engels)', en: 'Reporting foreign accounts to the CPC' },
    href: 'https://www.nbb.be/en/central-credit-registers/cpc/submission/reporting-foreign-accounts',
  },
  foreignAccountsTax: {
    publisher: 'SPF Finances / FOD Financiën',
    title: { fr: "Comptes à l'étranger", nl: 'Rekeningen in het buitenland (in het Engels)', en: 'Foreign bank accounts' },
    href: {
      fr: 'https://fin.belgium.be/fr/particuliers/international/revenus-comptes-etrangers/comptes',
      nl: 'https://fin.belgium.be/en/private-individuals/international/foreign-income-accounts/accounts',
      en: 'https://fin.belgium.be/en/private-individuals/international/foreign-income-accounts/accounts',
    },
  },
  ethiasRates: {
    publisher: 'Ethias',
    title: { fr: "Hausse des taux garantis, 30 octobre 2026", nl: 'Verhoging van de gegarandeerde rentes, 30 oktober 2026 (in het Frans)', en: 'Guaranteed rate increase, 30 October 2026 (in French)' },
    href: 'https://www.newsroom.ethias.be/ethias-releve-les-taux-de-ses-assurances-vie-jusqua-370-de-taux-dinteret-garanti-brut',
  },
  ethiasKid: {
    publisher: 'Ethias',
    title: { fr: "Savings 21+ 9 ans : document d'informations clés (PDF)", nl: 'Savings 21+ 9 jaar: essentiële-informatiedocument (PDF, in het Frans)', en: 'Savings 21+ 9 years: key information document (PDF, in French)' },
    href: 'https://www.ethias.be/content/dam/B2C/general/pdf/infofiche/fi-ethias-saving-21+_9y-fr.pdf',
  },
  agRates: {
    publisher: 'AG',
    title: { fr: 'Nouveaux taux branche 21 au 21 novembre 2026', nl: 'Nieuwe tak 21-rentes vanaf 21 november 2026 (in het Frans)', en: 'New branch 21 rates from 21 November 2026 (in French)' },
    href: 'https://newsroom.ag.be/ag-augmente-les-taux-de-ses-produits-de-placement-en-branche-21-2w2nrm',
  },
  belfiusRates: {
    publisher: 'Belfius',
    title: { fr: 'Assurances-placements branche 21 : taux actuels', nl: 'Tak 21-beleggingsverzekeringen: actuele rentes (in het Frans)', en: 'Branch 21 insurance: current rates (in French)' },
    href: 'https://www.belfius.be/retail/fr/produits/epargner-investir/investir/assurances-placements/branche21/index.aspx',
  },
} satisfies Record<string, Source>;

type SourceId = keyof typeof SOURCES;

/** Sources shown at the foot of each page, keyed by path below the locale. */
const PAGE_SOURCES: Record<string, SourceId[]> = {
  '/comprendre/etf': ['inflation', 'activeFunds', 'indexReturns'],
  '/comprendre/fiscalite': ['cgt', 'tob', 'fsmaRegister', 'savingsTax', 'pension', 'tact'],
  '/comprendre/produits-bancaires': ['savingsTax', 'pension', 'ecbRates', 'estr', 'activeFunds'],
  '/ressources/declarer-compte-etranger': ['foreignAccounts', 'foreignAccountsTax', 'cgt'],
  '/analyse-produits/nn-strategy': ['activeFunds'],
  '/analyse-produits/axa-index4p': ['activeFunds'],
  '/analyse-produits/ethias-savings-21': ['ethiasRates', 'ethiasKid', 'estr', 'indexReturns'],
  '/analyse-produits/ag-safe-plus': ['agRates', 'estr', 'indexReturns'],
  '/analyse-produits/belfius-invest-capital-safe': ['belfiusRates', 'estr', 'indexReturns'],
};

export function sourcesFor(path: string, locale: string) {
  const l = (locale === 'nl' || locale === 'en' ? locale : 'fr') as keyof Localised;
  return (PAGE_SOURCES[path] ?? []).map(id => {
    const source: Source = SOURCES[id];
    return {
      publisher: source.publisher,
      title: source.title[l],
      href: typeof source.href === 'string' ? source.href : source.href[l],
    };
  });
}
