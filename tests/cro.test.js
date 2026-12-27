import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { GUIDES, SITE } from '../src/guides-data.js';
import { homeFreeHref, homePaidHref } from '../src/lib/store.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(join(root, 'index.html'), 'utf8');
const sitemap = readFileSync(join(root, 'public/sitemap.xml'), 'utf8');
const robots = readFileSync(join(root, 'public/robots.txt'), 'utf8');

describe('homepage CTA compression and GSC crawl paths', () => {
  it('keeps exact KR homepage CTA URLs and no store-home links', () => {
    assert.equal(html.includes(homePaidHref('ko').replaceAll('&', '&amp;')), true);
    assert.equal(html.includes(homeFreeHref('ko').replaceAll('&', '&amp;')), true);
    assert.equal(html.includes(homeFreeHref('ko', 'footer_cta').replaceAll('&', '&amp;')), true);
    assert.equal((html.match(/https:\/\/jinkim6\.gumroad\.com/g) || []).length, 3);
    assert.equal(/https:\/\/jinkim6\.gumroad\.com\/(?:\?|"|$)/.test(html), false);
  });

  it('lists every sitemap URL as a crawlable homepage href and a real local file', () => {
    const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
    assert.equal(locs.length, 25);
    assert.equal(locs[0], `${SITE}/`);
    for (const loc of locs) {
      assert.equal(loc.startsWith(`${SITE}/`), true, `non-canonical sitemap URL: ${loc}`);
      if (loc === `${SITE}/`) {
        assert.equal(existsSync(join(root, 'index.html')), true);
        continue;
      }
      const slug = loc.slice(`${SITE}/guides/`.length).replace(/\/$/, '');
      assert.equal(html.includes(`href="./guides/${slug}/"`), true, `homepage missing crawlable link for ${slug}`);
      assert.equal(existsSync(join(root, 'guides', slug, 'index.html')), true, `dead sitemap path ${slug}`);
    }
    for (const guide of GUIDES) {
      assert.equal(locs.includes(`${SITE}/guides/${guide.slug}/`), true);
    }
    assert.match(robots, /Allow: \//);
    assert.match(robots, /Sitemap: https:\/\/jinkimshcn\.github\.io\/sheetfix-local\/sitemap\.xml/);
    assert.equal((sitemap.match(/<lastmod>2026-12-27<\/lastmod>/g) || []).length, 25);
  });
});
