import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { STRINGS } from '../src/i18n.js';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const sitemap = readFileSync(new URL('../public/sitemap.xml', import.meta.url), 'utf8');
const robots = readFileSync(new URL('../public/robots.txt', import.meta.url), 'utf8');
const viteConfig = readFileSync(new URL('../vite.config.js', import.meta.url), 'utf8');

function jsonLdBlocks(source) {
  return [...source.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((match) =>
    JSON.parse(match[1])
  );
}

describe('SEO markup and bilingual guides', () => {
  it('keeps Search Console, robots, canonical, and Pages base path', () => {
    assert.match(
      html,
      /<meta name="google-site-verification" content="mxK98tR5WlJCBDQMYTrxXlJ8VPRVt_---oWSYVXvLMU" \/>/
    );
    assert.match(html, /<meta name="robots" content="index,follow" \/>/);
    assert.match(html, /<link rel="canonical" href="https:\/\/jinkimshcn\.github\.io\/sheetfix-local\/" \/>/);
    assert.match(viteConfig, /base:\s*'\/sheetfix-local\/'/);
    assert.match(robots, /Sitemap: https:\/\/jinkimshcn\.github\.io\/sheetfix-local\/sitemap\.xml/);
    assert.match(sitemap, /<lastmod>2026-12-25<\/lastmod>/);
    assert.equal((sitemap.match(/<lastmod>2026-12-25<\/lastmod>/g) || []).length, 25);
    assert.equal((sitemap.match(/<loc>/g) || []).length, 25);
  });

  it('embeds valid WebApplication and FAQPage JSON-LD without fake ratings', () => {
    const blocks = jsonLdBlocks(html);
    assert.equal(blocks.length, 1);
    const graph = blocks[0]['@graph'];
    const app = graph.find((node) => node['@type'] === 'WebApplication');
    const faq = graph.find((node) => node['@type'] === 'FAQPage');
    assert.ok(app, 'WebApplication JSON-LD missing');
    assert.ok(faq, 'FAQPage JSON-LD missing');
    assert.equal(app.name, 'SheetFix Local');
    assert.equal(app.url, 'https://jinkimshcn.github.io/sheetfix-local/');
    assert.equal(app.offers.price, '0');
    assert.equal(JSON.stringify(blocks[0]).includes('aggregateRating'), false);
    assert.equal(JSON.stringify(blocks[0]).includes('reviewCount'), false);
    assert.ok(faq.mainEntity.length >= 8);

    for (const question of faq.mainEntity) {
      assert.equal(question['@type'], 'Question');
      assert.ok(html.includes(question.name), `FAQ question missing from HTML: ${question.name}`);
      assert.ok(
        html.includes(question.acceptedAnswer.text),
        `FAQ answer missing from HTML: ${question.name}`
      );
    }
  });

  it('keeps crawlable Korean and English troubleshooting guides in the initial HTML', () => {
    const required = [
      'Excel CSV 한글 깨짐 해결',
      '앞자리 0 사라짐과 지수 표기 방지',
      '쉼표·세미콜론·탭 구분자 깨짐',
      '서버 업로드 없는 CSV ↔ JSON / TSV 변환',
      'VLOOKUP #N/A와 Google Sheets QUERY 오류',
      '구글시트 Apps Script 코드 생성',
      '월별 정산·예산 수식 만들기',
      'Fix garbled Excel CSV characters',
      'Keep leading zeros and stop scientific notation',
      'Fix delimiter mismatch and broken columns',
      'Convert CSV, JSON, and TSV with zero upload',
      'Fix VLOOKUP #N/A and Google Sheets QUERY errors',
      'Generate Google Sheets Apps Script locally',
      'Build monthly settlement and budget formulas',
      '위 도구에서 바로 해결하기',
      'Try this in the tool above'
    ];
    for (const text of required) {
      assert.ok(html.includes(text), `Missing crawlable guide text: ${text}`);
    }
    assert.match(html, /id="guide-ko"/);
    assert.match(html, /id="guide-en"/);
    assert.match(html, /id="faq-ko"/);
    assert.match(html, /id="faq-en"/);
    assert.equal((html.match(/data-jump-tab="encoding"/g) || []).length, 4);
    assert.equal((html.match(/data-jump-tab="converter"/g) || []).length, 4);
    assert.equal((html.match(/data-jump-tab="formula"/g) || []).length, 2);
    assert.equal((html.match(/data-jump-tab="apps-script"/g) || []).length, 2);
    assert.equal((html.match(/data-jump-tab="settlement"/g) || []).length, 2);
  });

  it('does not add external fonts, trackers, or remote scripts', () => {
    assert.equal(/fonts\.googleapis|googletagmanager|google-analytics|gtag\(|facebook\.net/i.test(html), false);
    assert.equal(/<script[^>]+src="https?:/i.test(html), false);
    assert.equal(/<link[^>]+href="https?:\/\/(?!jinkimshcn\.github\.io)/i.test(html), false);
  });

  it('keeps UI headings and labels free of trailing periods', () => {
    const headingMatches = [...html.matchAll(/<(h[1-4]|summary)[^>]*>([^<]+)<\/\1>/g)];
    for (const match of headingMatches) {
      const text = match[2].trim();
      assert.equal(text.endsWith('.'), false, `Heading has a trailing period: ${text}`);
    }
    for (const lang of ['ko', 'en']) {
      for (const key of ['guideTitle', 'faqTitle', 'jumpToTool', 'tabEncoding', 'tabCleaner', 'tabConverter', 'tabFormula', 'tabAppsScript', 'tabSettlement', 'formulaPresets', 'formulaInput', 'errorType', 'detectedCause', 'fixedFormula', 'copyFix', 'verifyChecklist', 'appsScriptTemplates', 'sheetName', 'recipientEmail', 'statusColumn', 'triggerValue', 'webhookPropertyKey', 'generatedCode', 'copyCode', 'downloadGs', 'setupChecklist', 'kitKicker', 'kitTitle', 'kitCta', 'scriptKitTitle', 'scriptKitCta', 'freeKitCta', 'pack3Title', 'pack3Cta', 'bundleTitle', 'bundleCta', 'storeTitle', 'settlementTasks', 'generatedFormulas', 'copyFormulas', 'settlementChecklist', 'seoGuidesTitle', 'paidKitLink', 'freeStarterLink', 'bundleLink', 'storeFreeTitle']) {
        assert.equal(STRINGS[lang][key].endsWith('.'), false, `${lang}.${key} has a trailing period`);
      }
    }
  });

  it('keeps a bilingual Gumroad kit CTA below each tool result', () => {
    const koHref = 'https://jinkim6.gumroad.com/l/workflowkr-sheets-automation-pack';
    const enHref = 'https://jinkim6.gumroad.com/l/sheets-error-query-fix-kit';
    assert.equal((html.match(new RegExp(koHref.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g')) || []).length, 5);
    assert.equal(html.includes(enHref), false);
    assert.equal((html.match(/target="_blank"/g) || []).length, 30);
    assert.equal((html.match(/rel="noopener noreferrer"/g) || []).length, 30);
    assert.equal((html.match(/https:\/\/jinkim6\.gumroad\.com\/l\/workflowkr-na-cheatsheet-free/g) || []).length, 7);
    assert.equal(html.includes('https://jinkim6.gumroad.com/l/sheets-na-query-cheatsheet-free'), false);
    assert.equal((html.match(/utm_source=sheetfix-local/g) || []).length, 30);
    assert.equal((html.match(/utm_source=sheetfix_local/g) || []).length, 0);
    assert.equal((html.match(/utm_medium=result_cta/g) || []).length, 19);
    assert.equal((html.match(/utm_medium=store_banner/g) || []).length, 5);
    assert.equal((html.match(/utm_medium=footer_cta/g) || []).length, 1);
    assert.equal((html.match(/utm_medium=sister_cta/g) || []).length, 5);
    assert.equal((html.match(/utm_medium=app_cta/g) || []).length, 0);
    assert.equal((html.match(/utm_content=kr/g) || []).length, 25);
    assert.equal((html.match(/utm_campaign=settlement_calendar/g) || []).length, 1);
    assert.equal((html.match(/utm_campaign=encoding_free/g) || []).length, 1);
    assert.equal((html.match(/utm_campaign=cleaner_free/g) || []).length, 1);
    assert.equal((html.match(/utm_campaign=convert_free/g) || []).length, 1);
    assert.equal((html.match(/utm_campaign=formula_free/g) || []).length, 1);
    assert.equal((html.match(/utm_campaign=script_paid/g) || []).length, 1);
    assert.equal((html.match(/utm_campaign=settlement_paid/g) || []).length, 1);
    assert.equal((html.match(/utm_campaign=store_bundle/g) || []).length, 1);
    assert.match(html, /id="store-banner"/);
    assert.equal(html.indexOf('id="store-banner"') > html.indexOf('id="kit-cta-settlement"'), true);
    assert.equal(html.indexOf('id="tool"') < html.indexOf('id="store-banner"'), true);
    assert.ok(html.includes('복구된 파일을 받았습니다. 다음에 CSV를 열 때 또 깨지지 않게 하려면, 무료 #N/A·오류 진단 치트시트로 가져오기 점검을 이어가세요.'));
    assert.ok(html.includes('중복·빈 줄 정리가 끝났습니다. 정리한 시트에서 자주 나는 #N/A·수식 오류는 무료 치트시트로 바로 확인할 수 있습니다.'));
    assert.ok(html.includes('변환이 끝났습니다. 변환한 데이터를 시트에 붙인 뒤 생기는 오류는 무료 #N/A 진단 치트시트로 점검해 보세요.'));
    assert.ok(html.includes('오류 원인을 확인했습니다. 같은 유형의 오류를 다시 만나면 무료 치트시트로 원인을 빠르게 찾고, 자주 반복되면 6탭 오류해결 팩($9.90)을 참고하세요.'));
    assert.ok(html.includes('코드가 준비됐습니다. 먼저 무료 스타터 팩($0+)을 받은 뒤, 필요하면 완성 코드 10종 팩을 확인하세요.'));
    assert.ok(html.includes('정산 수식이 만들어졌습니다. 먼저 무료 스타터 팩($0+)으로 점검 항목을 받아 보세요. 시즌 옵션으로 2027 무료 연간 캘린더도 받을 수 있습니다.'));
    assert.equal(STRINGS.en.encodingCtaBody, 'Your file is fixed. To catch import problems next time, grab the free #N/A & QUERY quick-fix starter.');
    assert.equal(STRINGS.en.cleanerCtaBody, 'Cleanup done. If the cleaned sheet shows #N/A or formula errors, the free starter lists the usual fixes.');
    assert.equal(STRINGS.en.convertCtaBody, 'Conversion finished. After pasting the result into a sheet, the free #N/A starter helps you check for formula errors.');
    assert.equal(STRINGS.en.formulaCtaBody, 'Cause identified. Keep the free #N/A & QUERY starter handy for next time, or get the full Fix Kit ($12) if these errors keep coming back.');
    assert.equal(STRINGS.en.scriptCtaBody, 'Your script is ready. Start with the free starter pack ($0+), then open the 10-script pack if you want finished automations.');
    assert.equal(STRINGS.en.settlementCtaBody, 'Formula generated. Start with the free starter pack ($0+). The 2027 free annual calendar is also available as a seasonal option.');
    assert.match(html, /https:\/\/jinkimshcn\.github\.io\/devclean-local\//);
    assert.match(html, /https:\/\/jinkimshcn\.github\.io\/imgclean-local\//);
    assert.match(html, /https:\/\/jinkimshcn\.github\.io\/pdf-local\//);
    assert.match(html, /https:\/\/jinkimshcn\.github\.io\/qr-local\//);
    assert.match(html, /https:\/\/jinkimshcn\.github\.io\/kbeauty-local\//);
    assert.equal(html.includes(['apps', 'grok', 'bot'].join('.')), false);
    assert.equal(STRINGS.ko.footerSister, '자매 도구');
    assert.equal(STRINGS.en.footerSister, 'Sister tools');
    assert.equal(STRINGS.en.freeKitHref, 'https://jinkim6.gumroad.com/l/sheets-na-query-cheatsheet-free');
    assert.equal(STRINGS.ko.freeKitHref, 'https://jinkim6.gumroad.com/l/workflowkr-na-cheatsheet-free');
    assert.match(html, /id="seo-guides-ko"/);
    assert.match(html, /id="seo-guides-en"/);
    assert.match(html, /href="\.\/guides\/kr-sheets-na-error\/"/);
    assert.match(html, /href="\.\/guides\/google-sheets-na-error-fix\/"/);
    assert.match(html, /href="\.\/guides\/google-sheets-ref-error-fix\/"/);
    assert.match(html, /href="\.\/guides\/google-sheets-xlookup-guide-kr\/"/);
    assert.equal((html.match(/href="\.\/guides\/[^"]+\/"/g) || []).length, 24);
    assert.match(html, /id="kit-cta-encoding"/);
    assert.match(html, /id="kit-cta-cleaner"/);
    assert.match(html, /id="kit-cta-converter"/);
    assert.match(html, /id="kit-cta-formula"/);
    assert.match(html, /id="kit-cta-apps-script"/);
    assert.match(html, /id="kit-cta-settlement"/);
    assert.match(html, /id="tab-formula"/);
    assert.match(html, /id="panel-formula"/);
    assert.match(html, /id="tab-apps-script"/);
    assert.match(html, /id="panel-apps-script"/);
    assert.match(html, /id="tab-settlement"/);
    assert.match(html, /id="panel-settlement"/);
    assert.ok(html.includes('WorkFlowKR 시트 오류 해결 + 업무 자동화 팩 ($9.90)'));
    assert.ok(html.includes('전체 자동화 팩 받기 ($9.90)'));
    assert.equal(STRINGS.en.kitTitle, 'Sheets Error & QUERY Fix Kit ($12)');
    assert.equal(STRINGS.en.kitCta, 'Get the Full Fix Kit ($12)');
    assert.equal(STRINGS.en.kitHref, enHref);
    assert.equal(STRINGS.en.kitBody.includes('252 verified live formulas'), true);
    assert.equal(STRINGS.ko.kitTitle, 'WorkFlowKR 시트 오류 해결 + 업무 자동화 팩 ($9.90)');
    assert.equal(STRINGS.ko.kitCta, '전체 자동화 팩 받기 ($9.90)');
    assert.equal(STRINGS.ko.kitHref, koHref);
    assert.equal(STRINGS.ko.kitBody.includes('252'), true);
  });

  it('keeps a bilingual Apps Script Gumroad CTA below the generated code', () => {
    const koHref = 'https://jinkim6.gumroad.com/l/workflowkr-apps-script-automation-pack';
    const enHref = 'https://jinkim6.gumroad.com/l/apps-script-zero-cost-automation-pack';
    assert.equal((html.match(new RegExp(koHref.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g')) || []).length, 2);
    assert.equal(html.includes(enHref), false);
    assert.ok(html.includes('완성 코드 10종 받기 ($11.90)'));
    assert.match(html, /id="kit-cta-apps-script"[\s\S]*무료 스타터 팩 \(\$0\+\)/);
    assert.equal(STRINGS.en.scriptKitTitle, 'Google Sheets Apps Script Zero-Cost Automation Pack ($14)');
    assert.equal(STRINGS.en.scriptKitCta, 'Get All 10 Scripts ($14)');
    assert.equal(STRINGS.en.scriptKitHref, enHref);
    assert.equal(STRINGS.ko.scriptKitTitle, '구글시트 Apps Script 0원 업무 자동화 팩 ($11.90)');
    assert.equal(STRINGS.ko.scriptKitCta, '완성 코드 10종 받기 ($11.90)');
    assert.equal(STRINGS.ko.scriptKitHref, koHref);
    assert.match(html, /id="apps-script-copy"/);
    assert.match(html, /id="apps-script-download"/);
    assert.match(html, /id="apps-script-code"/);
  });

  it('keeps bilingual Pack #3 and All-in-One Bundle CTAs', () => {
    assert.equal((html.match(/https:\/\/jinkim6\.gumroad\.com\/l\/workflowkr-ops-settlement-dashboard-pack/g) || []).length, 2);
    assert.equal((html.match(/https:\/\/jinkim6\.gumroad\.com\/l\/workflowkr-all-in-one-bundle/g) || []).length, 7);
    assert.equal(html.includes('https://jinkim6.gumroad.com/l/sheets-ops-settlement-dashboard-pack'), false);
    assert.equal(html.includes('https://jinkim6.gumroad.com/l/sheets-all-in-one-bundle'), false);
    assert.ok(html.includes('Pack #3 받기 ($12.90)'));
    assert.ok(html.includes('올인원 번들 받기 ($24.90)'));
    assert.equal(STRINGS.en.pack3Cta, 'Get Pack #3 ($15)');
    assert.equal(STRINGS.en.bundleCta, 'Get the All-in-One Bundle ($29)');
    assert.equal(STRINGS.en.bundleTitle.includes('Save $12'), true);
    assert.equal(STRINGS.ko.bundleTitle.includes('$9.80'), true);
    assert.equal(STRINGS.en.pack3Href, 'https://jinkim6.gumroad.com/l/sheets-ops-settlement-dashboard-pack');
    assert.equal(STRINGS.ko.pack3Href, 'https://jinkim6.gumroad.com/l/workflowkr-ops-settlement-dashboard-pack');
    assert.equal(STRINGS.en.bundleHref, 'https://jinkim6.gumroad.com/l/sheets-all-in-one-bundle');
    assert.equal(STRINGS.ko.bundleHref, 'https://jinkim6.gumroad.com/l/workflowkr-all-in-one-bundle');
  });
});
