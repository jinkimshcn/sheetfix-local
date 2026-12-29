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
    assert.match(sitemap, /<lastmod>2026-12-27<\/lastmod>/);
    assert.equal((sitemap.match(/<lastmod>2026-12-27<\/lastmod>/g) || []).length, 25);
    assert.equal((sitemap.match(/<lastmod>2026-12-25<\/lastmod>/g) || []).length, 0);
    assert.match(robots, /Allow: \//);
    assert.match(robots, /User-agent: \*/);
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
      for (const key of ['heroTitle', 'tryExample', 'openMyFile', 'guideTitle', 'faqTitle', 'jumpToTool', 'tabEncoding', 'tabCleaner', 'tabConverter', 'tabFormula', 'tabAppsScript', 'tabSettlement', 'formulaPresets', 'formulaInput', 'errorType', 'detectedCause', 'fixedFormula', 'copyFix', 'verifyChecklist', 'appsScriptTemplates', 'sheetName', 'recipientEmail', 'statusColumn', 'triggerValue', 'webhookPropertyKey', 'generatedCode', 'copyCode', 'downloadGs', 'setupChecklist', 'kitKicker', 'kitTitle', 'kitCta', 'scriptKitTitle', 'scriptKitCta', 'freeKitCta', 'pack3Title', 'pack3Cta', 'bundleTitle', 'bundleCta', 'storeTitle', 'settlementTasks', 'generatedFormulas', 'copyFormulas', 'settlementChecklist', 'seoGuidesTitle', 'paidKitLink', 'freeStarterLink', 'bundleLink', 'storeFreeTitle', 'resultCtaTitle', 'primaryPaidCta', 'secondaryFreeCta', 'sitemapIndexTitle', 'footerStore']) {
        assert.equal(STRINGS[lang][key].endsWith('.'), false, `${lang}.${key} has a trailing period`);
      }
    }
  });

  it('compresses homepage Gumroad CTAs to one paid, one free, and one footer starter', () => {
    const koPaid = 'https://jinkim6.gumroad.com/l/workflowkr-sheets-automation-pack?utm_source=sheetfix-local&amp;utm_medium=result_cta&amp;utm_campaign=primary_paid&amp;utm_content=kr';
    const koFree = 'https://jinkim6.gumroad.com/l/workflowkr-na-cheatsheet-free?utm_source=sheetfix-local&amp;utm_medium=result_cta&amp;utm_campaign=secondary_free&amp;utm_content=kr';
    const koFooter = 'https://jinkim6.gumroad.com/l/workflowkr-na-cheatsheet-free?utm_source=sheetfix-local&amp;utm_medium=footer_cta&amp;utm_campaign=secondary_free&amp;utm_content=kr';
    assert.equal((html.match(/https:\/\/jinkim6\.gumroad\.com/g) || []).length, 3);
    assert.equal(html.includes(koPaid), true);
    assert.equal(html.includes(koFree), true);
    assert.equal(html.includes(koFooter), true);
    assert.equal(html.includes('https://jinkim6.gumroad.com/?'), false);
    assert.equal(html.includes('https://jinkim6.gumroad.com/"'), false);
    assert.equal(html.includes('utm_campaign=store_home'), false);
    assert.equal(html.includes('id="store-banner"'), false);
    assert.equal(html.includes('kit-cta-encoding'), false);
    assert.equal(html.includes('workflowkr-all-in-one-bundle'), false);
    assert.equal(html.includes('workflowkr-apps-script-automation-pack'), false);
    assert.equal(html.includes('workflowkr-ops-settlement-dashboard-pack'), false);
    assert.equal(html.includes('2027-kr-free-annual-calendar-sheets'), false);
    assert.equal(html.includes('https://jinkim6.gumroad.com/l/sheets-error-query-fix-kit'), false);
    assert.equal(html.includes('https://jinkim6.gumroad.com/l/sheets-na-query-cheatsheet-free'), false);
    assert.equal((html.match(/target="_blank"/g) || []).length, 8);
    assert.equal((html.match(/rel="noopener noreferrer"/g) || []).length, 8);
    assert.equal((html.match(/utm_source=sheetfix-local/g) || []).length, 8);
    assert.equal((html.match(/utm_medium=result_cta/g) || []).length, 2);
    assert.equal((html.match(/utm_medium=footer_cta/g) || []).length, 1);
    assert.equal((html.match(/utm_medium=sister_cta/g) || []).length, 5);
    assert.equal((html.match(/utm_campaign=primary_paid/g) || []).length, 1);
    assert.equal((html.match(/utm_campaign=secondary_free/g) || []).length, 2);
    assert.equal((html.match(/utm_content=kr/g) || []).length, 3);
    assert.match(html, /id="result-cta"/);
    assert.match(html, /id="result-cta"[^>]*hidden/);
    assert.equal(html.indexOf('id="tool"') < html.indexOf('id="result-cta"'), true);
    assert.equal(html.indexOf('id="result-cta"') < html.indexOf('id="guides"'), true);
    assert.match(html, /id="result-cta"[\s\S]*오류해결 팩 받기 \(\$9\.90\)/);
    assert.match(html, /id="result-cta"[\s\S]*무료 스타터 팩 받기 \(\$0\+\)/);
    assert.equal(STRINGS.ko.primaryPaidCta, '오류해결 팩 받기 ($9.90)');
    assert.equal(STRINGS.en.primaryPaidCta, 'Get the Full Fix Kit ($12)');
    assert.equal(STRINGS.ko.secondaryFreeCta, '무료 스타터 팩 받기 ($0+)');
    assert.equal(STRINGS.en.secondaryFreeCta, 'Get the free starter pack ($0+)');
    assert.equal(STRINGS.ko.footerStore, '무료 스타터 팩 ($0+)');
    assert.equal(STRINGS.en.footerStore, 'Free starter pack ($0+)');
    assert.equal(STRINGS.ko.storePack1Body.includes('252'), true);
    assert.equal(STRINGS.ko.kitBody.includes('252'), true);
    assert.equal(STRINGS.ko.resultCtaBody.includes('252'), true);
    assert.equal(STRINGS.en.storePack1Body, '239 verified live formulas, zero paid add-ons');
    assert.equal(STRINGS.en.kitBody.includes('239 verified live formulas'), true);
    assert.equal(STRINGS.en.resultCtaBody.includes('239 verified live formulas'), true);
    assert.equal(STRINGS.en.storePack1Body.includes('252'), false);
    assert.equal(STRINGS.en.kitBody.includes('252'), false);
    assert.equal(STRINGS.en.resultCtaBody.includes('252'), false);
    assert.equal(STRINGS.ko.encodingLead.includes('Windows-1252'), true);
    assert.equal(STRINGS.en.encodingLead.includes('Windows-1252'), true);
    assert.equal(STRINGS.ko.resultCtaKicker, '무료 스타터 + 유료 팩');
    assert.equal(STRINGS.en.resultCtaKicker, 'Free starter + paid kit');
    assert.match(html, /id="result-cta"[\s\S]*data-i18n="resultCtaKicker"/);
    assert.equal(html.includes('id="result-cta"') && html.slice(html.indexOf('id="result-cta"'), html.indexOf('id="guides"')).includes('Paid digital kit'), false);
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
    assert.equal(STRINGS.en.kitHref, 'https://jinkim6.gumroad.com/l/sheets-error-query-fix-kit');
    assert.equal(STRINGS.ko.kitHref, 'https://jinkim6.gumroad.com/l/workflowkr-sheets-automation-pack');
    assert.match(html, /id="seo-guides-ko"/);
    assert.match(html, /id="seo-guides-en"/);
    assert.match(html, /id="sitemap-index"/);
    assert.match(html, /href="\.\/guides\/kr-sheets-na-error\/"/);
    assert.match(html, /href="\.\/guides\/google-sheets-na-error-fix\/"/);
    assert.match(html, /href="\.\/guides\/google-sheets-ref-error-fix\/"/);
    assert.match(html, /href="\.\/guides\/google-sheets-xlookup-guide-kr\/"/);
    assert.equal((html.match(/id="sitemap-index"[\s\S]*?<\/nav>/)[0].match(/href="\.\/guides\/[^"]+\/"/g) || []).length, 24);
    assert.equal((html.match(/id="sitemap-index-ko"[\s\S]*?<\/div>/)[0].match(/href="\.\/guides\/[^"]+\/"/g) || []).length, 12);
    assert.equal((html.match(/id="sitemap-index-en"[\s\S]*?<\/div>/)[0].match(/href="\.\/guides\/[^"]+\/"/g) || []).length, 12);
    assert.match(html, /id="sitemap-index-en"[^>]*hidden/);
    assert.match(html, /id="tab-formula"/);
    assert.match(html, /id="panel-formula"/);
    assert.match(html, /id="tab-apps-script"/);
    assert.match(html, /id="panel-apps-script"/);
    assert.match(html, /id="tab-settlement"/);
    assert.match(html, /id="panel-settlement"/);
    assert.match(html, /id="apps-script-copy"/);
    assert.match(html, /id="apps-script-download"/);
    assert.match(html, /id="apps-script-code"/);
  });

  it('adds unique below-the-fold walkthroughs and a local-processing comparison', () => {
    const required = [
      '실무 사례: CP949 CSV를 UTF-8로 열면 한글이 깨지는 과정',
      '실무 사례: 같아 보이는 키가 #N/A가 되는 이유',
      '실무 사례: QUERY에서 Col1을 쓰면 실패하는 이유',
      '온라인 변환기와 100% 브라우저 로컬 처리 비교',
      'Walkthrough: Windows-1252 CSV garbled when opened as UTF-8',
      'Walkthrough: identical-looking keys that still return #N/A',
      'Walkthrough: QUERY fails when the formula uses Col1',
      'Why 100% browser-local processing differs from an online converter',
      'id="editorial-ko"',
      'id="editorial-en"',
      'id="local-compare-ko"',
      'id="local-compare-en"'
    ];
    for (const text of required) {
      assert.ok(html.includes(text), `Missing unique editorial text: ${text}`);
    }
    assert.equal(html.indexOf('id="tool"') < html.indexOf('id="editorial-ko"'), true);
  });
});
