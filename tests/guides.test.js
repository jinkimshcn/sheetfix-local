import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { GUIDES, SITE } from '../src/guides-data.js';

function jsonLdBlocks(source) {
  return [...source.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((match) =>
    JSON.parse(match[1])
  );
}

describe('static SEO guide pages', () => {
  it('ships 24 crawlable guide HTML files with canonical, OG, and schema', () => {
    assert.equal(GUIDES.length, 24);
    assert.equal(GUIDES.filter((guide) => guide.lang === 'en').length, 12);
    assert.equal(GUIDES.filter((guide) => guide.lang === 'ko').length, 12);

    for (const guide of GUIDES) {
      const path = new URL(`../guides/${guide.slug}/index.html`, import.meta.url);
      assert.equal(existsSync(path), true, `Missing source guide ${guide.slug}`);
      const html = readFileSync(path, 'utf8');
      const canonical = `${SITE}/guides/${guide.slug}/`;
      assert.match(html, new RegExp(`<link rel="canonical" href="${canonical}" />`));
      const escapedTitle = guide.title.replaceAll('&', '&amp;');
      assert.equal(html.includes(`<title>${escapedTitle} · SheetFix Local</title>`), true, `Title missing for ${guide.slug}`);
      assert.match(html, /<meta name="description" /);
      assert.match(html, /<meta property="og:title"/);
      assert.match(html, /<meta property="og:description"/);
      assert.match(html, /<meta property="og:url"/);
      assert.equal(html.includes(guide.h1.replaceAll('&', '&amp;')), true);
      assert.match(html, new RegExp(`href="\\.\\./\\.\\./\\?tab=${guide.tab}&lang=${guide.lang}"`));
      assert.match(html, /utm_source=sheetfix-local/);
      assert.match(html, /utm_medium=guide_cta/);
      assert.match(html, new RegExp(`utm_campaign=${guide.slug}`));
      assert.match(html, new RegExp(`utm_content=${guide.lang === 'en' ? 'en' : 'kr'}`));
      assert.equal(html.includes('utm_medium=seo_guide'), false);
      assert.match(html, /target="_blank" rel="noopener noreferrer"/);
      assert.equal((html.match(/target="_blank"/g) || []).length, 7);
      assert.equal((html.match(/https:\/\/jinkim6\.gumroad\.com/g) || []).length, 2);
      assert.equal(html.includes('https://jinkim6.gumroad.com/?'), false);
      assert.equal(html.includes('utm_campaign=store_home'), false);
      assert.equal(html.includes('utm_campaign=pack3_settlement'), false);
      assert.equal(html.includes('utm_campaign=all_in_one_bundle'), false);
      assert.equal((html.match(/utm_content=/g) || []).length, 2);
      assert.equal((html.match(/utm_medium=guide_cta/g) || []).length, 1);
      assert.equal((html.match(/utm_medium=footer_cta/g) || []).length, 1);
      assert.match(html, /https:\/\/jinkimshcn\.github\.io\/devclean-local\//);
      assert.match(html, /https:\/\/jinkimshcn\.github\.io\/imgclean-local\//);
      assert.match(html, /https:\/\/jinkimshcn\.github\.io\/pdf-local\//);
      assert.match(html, /https:\/\/jinkimshcn\.github\.io\/qr-local\//);
      assert.match(html, /https:\/\/jinkimshcn\.github\.io\/kbeauty-local\//);
      assert.match(html, /utm_medium=footer_cta/);
      assert.match(html, /Content-Security-Policy/);
      assert.match(html, /connect-src 'none'/);
      assert.match(html, /og:image/);
      assert.match(html, /id="guide-main" tabindex="-1"/);
      assert.equal(html.includes('<script src="/guide-copy.js"></script>'), true);
      assert.equal(/<script>([\s\S]*?)<\/script>/.test(html), false);
      assert.equal(html.includes(['apps', 'grok', 'bot'].join('.')), false);
      assert.equal(/fonts\.googleapis|googletagmanager|google-analytics|gtag\(/i.test(html), false);
      assert.equal(/<script[^>]+src="https?:/i.test(html), false);

      const blocks = jsonLdBlocks(html);
      assert.equal(blocks.some((block) => block['@type'] === 'FAQPage'), true, `${guide.slug} missing FAQPage`);
      assert.equal(blocks.some((block) => block['@type'] === 'HowTo'), true, `${guide.slug} missing HowTo`);

      const headingMatches = [...html.matchAll(/<(h[1-4]|summary)[^>]*>([^<]+)<\/\1>/g)];
      for (const match of headingMatches) {
        const text = match[2].trim();
        assert.equal(text.endsWith('.'), false, `${guide.slug} heading has a trailing period: ${text}`);
      }

      for (const related of guide.related) {
        assert.match(html, new RegExp(`href="\\.\\./${related}/"`));
      }
      assert.match(html, /SheetFix Local home|SheetFix Local 홈/);
      if (guide.lang === 'en' && guide.pack !== 'script') {
        assert.equal(html.includes('239 verified live formulas'), true, `${guide.slug} should cite the English Fix Kit count`);
        assert.equal(html.includes('252 verified live formulas'), false, `${guide.slug} still cites the Korean pack count`);
      }
      if (guide.lang === 'ko' && guide.pack !== 'script') {
        assert.equal(html.includes('검증된 라이브 수식 252개'), true, `${guide.slug} should keep the Korean pack count`);
      }
    }
  });

  it('points each guide at the matching free and paid Gumroad packs', () => {
    for (const guide of GUIDES) {
      const html = readFileSync(new URL(`../guides/${guide.slug}/index.html`, import.meta.url), 'utf8');
      if (guide.lang === 'en') {
        assert.equal(
          html.includes('https://jinkim6.gumroad.com/l/sheets-na-query-cheatsheet-free?utm_source=sheetfix-local&utm_medium=footer_cta&utm_campaign=secondary_free&utm_content=en'),
          true
        );
        if (guide.pack === 'script') assert.match(html, /apps-script-zero-cost-automation-pack/);
        else assert.match(html, /sheets-error-query-fix-kit/);
        assert.equal(html.includes('workflowkr-'), false);
      } else {
        assert.equal(
          html.includes('https://jinkim6.gumroad.com/l/workflowkr-na-cheatsheet-free?utm_source=sheetfix-local&utm_medium=footer_cta&utm_campaign=secondary_free&utm_content=kr'),
          true
        );
        if (guide.pack === 'script') assert.match(html, /workflowkr-apps-script-automation-pack/);
        else assert.match(html, /workflowkr-sheets-automation-pack/);
        assert.equal(html.includes('sheets-na-query-cheatsheet-free'), false);
      }
    }
  });
});
