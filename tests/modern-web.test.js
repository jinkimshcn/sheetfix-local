import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { GUIDES } from '../src/guides-data.js';
import { CSP_CONTENT } from '../src/security.js';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const css = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');

describe('modern web guidance and privacy markup', () => {
  it('ships static CSP, referrer policy, and a local social image', () => {
    assert.match(html, new RegExp(`<meta http-equiv="Content-Security-Policy" content="${CSP_CONTENT.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}" />`));
    assert.match(html, /<meta name="referrer" content="strict-origin-when-cross-origin" \/>/);
    assert.match(html, /<meta property="og:image" content="https:\/\/jinkimshcn\.github\.io\/sheetfix-local\/og-card\.png" \/>/);
    assert.match(html, /<meta name="twitter:image" content="https:\/\/jinkimshcn\.github\.io\/sheetfix-local\/og-card\.png" \/>/);
    assert.equal(existsSync(new URL('../public/og-card.png', import.meta.url)), true);
    assert.equal(html.includes('https://jinkimshcn.github.io/sheetfix-local/og-card.png'), true);
    assert.equal(/googletagmanager|google-analytics|gtag\(/.test(html), false);
  });

  it('keeps skip-link, live regions, reduced motion, and stable tabs', () => {
    assert.match(html, /id="tool" tabindex="-1"/);
    assert.match(html, /id="status-live"[^>]*aria-live="polite"/);
    assert.match(html, /id="error-live"[^>]*role="alert"/);
    assert.match(css, /:focus-visible/);
    assert.match(css, /prefers-reduced-motion:\s*reduce/);
    assert.match(css, /\.tabs \{[\s\S]*flex-wrap:\s*nowrap/);
    assert.match(css, /\.tabs \{[\s\S]*overflow-x:\s*auto/);
    assert.match(css, /min-height:\s*44px/);
  });

  it('applies the same CSP and skip target to generated guides', () => {
    for (const guide of GUIDES) {
      const page = readFileSync(new URL(`../guides/${guide.slug}/index.html`, import.meta.url), 'utf8');
      assert.match(page, /connect-src 'none'/);
      assert.match(page, /strict-origin-when-cross-origin/);
      assert.match(page, /id="guide-main" tabindex="-1"/);
      assert.match(page, /og-card\.png/);
    }
  });
});
