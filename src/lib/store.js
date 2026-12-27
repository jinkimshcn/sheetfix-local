export const UTM_SOURCE = 'sheetfix-local';

export const STORE_HOME = 'https://jinkim6.gumroad.com/';

export const SISTER_TOOLS = Object.freeze([
  { href: 'https://jinkimshcn.github.io/devclean-local/', name: 'DevClean Local' },
  { href: 'https://jinkimshcn.github.io/imgclean-local/', name: 'ImgClean Local' },
  { href: 'https://jinkimshcn.github.io/pdf-local/', name: 'PDF Local' },
  { href: 'https://jinkimshcn.github.io/qr-local/', name: 'QRLocal' },
  { href: 'https://jinkimshcn.github.io/kbeauty-local/', name: 'K-Beauty Local' }
]);

export function sisterHref(tool, campaign = 'footer') {
  const url = new URL(tool.href);
  url.searchParams.set('utm_source', UTM_SOURCE);
  url.searchParams.set('utm_medium', 'sister_cta');
  url.searchParams.set('utm_campaign', campaign);
  return url.toString();
}

export function sisterFooterLinksHtml() {
  return SISTER_TOOLS.map(
    (tool) =>
      `<a class="footer-sister" href="${sisterHref(tool)}" target="_blank" rel="noopener noreferrer">${tool.name}</a>`
  ).join('\n          ');
}

export const STORE = {
  free: {
    campaign: 'starter_pack',
    en: {
      href: 'https://jinkim6.gumroad.com/l/sheets-na-query-cheatsheet-free',
      price: '$0+',
      title: 'Sheets #N/A & QUERY Cheat Sheet ($0+)'
    },
    ko: {
      href: 'https://jinkim6.gumroad.com/l/workflowkr-na-cheatsheet-free',
      price: '$0+',
      title: 'WorkFlowKR #N/A 치트시트 ($0+)'
    }
  },
  calendar: {
    campaign: 'calendar_free',
    en: {
      href: 'https://jinkim6.gumroad.com/l/2027-free-annual-calendar-sheets',
      price: '$0+',
      title: '2027 Free Annual Calendar ($0+)'
    },
    ko: {
      href: 'https://jinkim6.gumroad.com/l/2027-kr-free-annual-calendar-sheets',
      price: '$0+',
      title: '2027 무료 연간 캘린더 ($0+)'
    }
  },
  formula: {
    campaign: 'error_fix_kit',
    en: {
      href: 'https://jinkim6.gumroad.com/l/sheets-error-query-fix-kit',
      price: '$12',
      title: 'Sheets Error & QUERY Fix Kit ($12)'
    },
    ko: {
      href: 'https://jinkim6.gumroad.com/l/workflowkr-sheets-automation-pack',
      price: '$9.90',
      title: 'WorkFlowKR 시트 오류 해결 + 업무 자동화 팩 ($9.90)'
    }
  },
  script: {
    campaign: 'apps_script_pack',
    en: {
      href: 'https://jinkim6.gumroad.com/l/apps-script-zero-cost-automation-pack',
      price: '$14',
      title: 'Google Sheets Apps Script Zero-Cost Automation Pack ($14)'
    },
    ko: {
      href: 'https://jinkim6.gumroad.com/l/workflowkr-apps-script-automation-pack',
      price: '$11.90',
      title: '구글시트 Apps Script 0원 업무 자동화 팩 ($11.90)'
    }
  },
  pack3: {
    campaign: 'pack3_settlement',
    en: {
      href: 'https://jinkim6.gumroad.com/l/sheets-ops-settlement-dashboard-pack',
      price: '$15',
      title: 'Ops Settlement, Budget & KPI Dashboard Pack ($15)'
    },
    ko: {
      href: 'https://jinkim6.gumroad.com/l/workflowkr-ops-settlement-dashboard-pack',
      price: '$12.90',
      title: '실무 정산·예산·KPI 대시보드 자동화팩 ($12.90)'
    }
  },
  bundle: {
    campaign: 'all_in_one_bundle',
    en: {
      href: 'https://jinkim6.gumroad.com/l/sheets-all-in-one-bundle',
      price: '$29',
      save: '$12',
      compare: '$41',
      title: 'All-in-One Bundle ($29, Save $12 vs $41)'
    },
    ko: {
      href: 'https://jinkim6.gumroad.com/l/workflowkr-all-in-one-bundle',
      price: '$24.90',
      save: '$9.80',
      compare: '$34.70',
      title: '올인원 번들 ($24.90, 개별 대비 $9.80 절약)'
    }
  }
};

export const STORE_BANNER_CAMPAIGN = {
  free: 'store_free',
  formula: 'store_error_fix',
  script: 'store_script',
  pack3: 'store_settlement',
  bundle: 'store_bundle'
};

export function utmLang(lang) {
  return lang === 'en' ? 'en' : 'kr';
}

export function withUtm(href, { medium, campaign, content }) {
  const url = new URL(href);
  url.searchParams.set('utm_source', UTM_SOURCE);
  url.searchParams.set('utm_medium', medium);
  url.searchParams.set('utm_campaign', campaign);
  if (content) url.searchParams.set('utm_content', content);
  return url.toString();
}

export function storeHref(productId, lang, medium, campaign) {
  const product = STORE[productId];
  if (!product) return '';
  const localized = product[lang] || product.en;
  return withUtm(localized.href, {
    medium,
    campaign: campaign || product.campaign,
    content: utmLang(lang)
  });
}

export function storeHomeHref(lang, medium = 'footer_cta', campaign = 'store_home') {
  return withUtm(STORE_HOME, {
    medium,
    campaign,
    content: utmLang(lang)
  });
}

export const HOME_CTA = Object.freeze({
  paid: Object.freeze({ productId: 'formula', medium: 'result_cta', campaign: 'primary_paid' }),
  free: Object.freeze({ productId: 'free', medium: 'result_cta', campaign: 'secondary_free' }),
  footer: Object.freeze({ productId: 'free', medium: 'footer_cta', campaign: 'secondary_free' })
});

export function homePaidHref(lang) {
  return storeHref(HOME_CTA.paid.productId, lang, HOME_CTA.paid.medium, HOME_CTA.paid.campaign);
}

export function homeFreeHref(lang, medium = HOME_CTA.free.medium) {
  const campaign = medium === HOME_CTA.footer.medium ? HOME_CTA.footer.campaign : HOME_CTA.free.campaign;
  return storeHref(HOME_CTA.free.productId, lang, medium, campaign);
}

export function storeProduct(productId, lang) {
  const product = STORE[productId];
  if (!product) return null;
  return product[lang] || product.en;
}
