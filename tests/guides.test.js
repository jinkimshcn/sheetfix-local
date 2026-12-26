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
      assert.equal((html.match(/target="_blank"/g) || []).length, 10);
      assert.match(html, /utm_campaign=pack3_settlement/);
      assert.match(html, /utm_campaign=all_in_one_bundle/);
      assert.equal((html.match(/utm_content=/g) || []).length, 5);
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
    }
  });

  it('points each guide at the matching free and paid Gumroad packs', () => {
    for (const guide of GUIDES) {
      const html = readFileSync(new URL(`../guides/${guide.slug}/index.html`, import.meta.url), 'utf8');
      if (guide.lang === 'en') {
        assert.match(html, /sheets-na-query-cheatsheet-free/);
        if (guide.pack === 'script') assert.match(html, /apps-script-zero-cost-automation-pack/);
        else assert.match(html, /sheets-error-query-fix-kit/);
        assert.match(html, /sheets-ops-settlement-dashboard-pack/);
        assert.match(html, /sheets-all-in-one-bundle/);
        assert.match(html, /Save \$12/);
      } else {
        assert.match(html, /workflowkr-na-cheatsheet-free/);
        if (guide.pack === 'script') assert.match(html, /workflowkr-apps-script-automation-pack/);
        else assert.match(html, /workflowkr-sheets-automation-pack/);
        assert.match(html, /workflowkr-ops-settlement-dashboard-pack/);
        assert.match(html, /workflowkr-all-in-one-bundle/);
        assert.match(html, /\$9\.80/);
      }
    }
  });
});
