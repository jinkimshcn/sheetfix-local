import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { GUIDES, SITE, SISTER_TOOLS } from '../src/guides-data.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const sitemap = readFileSync(join(root, 'public/sitemap.xml'), 'utf8');
const homepage = readFileSync(join(root, 'index.html'), 'utf8');

function htmlFiles() {
  const files = [join(root, 'index.html')];
  for (const guide of GUIDES) {
    files.push(join(root, 'guides', guide.slug, 'index.html'));
  }
  return files;
}

function localTarget(fromFile, href) {
  if (!href || href.startsWith('mailto:') || href.startsWith('data:') || href.startsWith('blob:')) return null;
  if (href.startsWith('https://jinkim6.gumroad.com/')) return null;
  if (SISTER_TOOLS.some((tool) => href === tool.href || href.startsWith(tool.href))) return null;
  if (href.startsWith(`${SITE}/`) || href === SITE || href === `${SITE}/` || href.startsWith(`${SITE}?`)) {
    const path = href.slice(SITE.length).split('?')[0].split('#')[0] || '/';
    return sitePathToFile(path);
  }
  if (/^https?:/i.test(href)) return { external: href };

  const [rawPath] = href.split('#');
  const pathOnly = rawPath.split('?')[0];
  if (!pathOnly) return { file: fromFile };

  if (pathOnly.startsWith('/')) {
    if (pathOnly === '/favicon.svg') return { file: join(root, 'public/favicon.svg') };
    if (pathOnly === '/og-card.png') return { file: join(root, 'public/og-card.png') };
    if (pathOnly === '/guide-copy.js') return { file: join(root, 'public/guide-copy.js') };
    if (pathOnly === '/src/styles.css') return { file: join(root, 'src/styles.css') };
    if (pathOnly === '/src/main.js') return { file: join(root, 'src/main.js') };
    return sitePathToFile(pathOnly);
  }

  const resolved = normalize(join(dirname(fromFile), pathOnly));
  if (resolved.endsWith('/')) return { file: join(resolved, 'index.html') };
  if (existsSync(resolved) && statSync(resolved).isDirectory()) return { file: join(resolved, 'index.html') };
  return { file: resolved };
}

function sitePathToFile(path) {
  const clean = path.replace(/\/+$/, '') || '/';
  if (clean === '/' || clean === '') return { file: join(root, 'index.html') };
  if (clean === '/sitemap.xml') return { file: join(root, 'public/sitemap.xml') };
  if (clean === '/robots.txt') return { file: join(root, 'public/robots.txt') };
  if (clean === '/og-card.png') return { file: join(root, 'public/og-card.png') };
  if (clean === '/guide-copy.js') return { file: join(root, 'public/guide-copy.js') };
  if (clean.startsWith('/guides/')) {
    const slug = clean.slice('/guides/'.length);
    return { file: join(root, 'guides', slug, 'index.html') };
  }
  return { file: join(root, clean.replace(/^\//, '')) };
}

describe('sitemap and internal links', () => {
  it('lists the homepage and all 24 guide URLs in sitemap.xml', () => {
    const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
    assert.equal(locs.length, 25);
    assert.equal(locs[0], `${SITE}/`);
    for (const guide of GUIDES) {
      assert.equal(locs.includes(`${SITE}/guides/${guide.slug}/`), true, `sitemap missing ${guide.slug}`);
    }
    assert.equal(new Set(locs).size, 25);
  });

  it('links every guide from the matching homepage language index', () => {
    for (const guide of GUIDES) {
      const href = `./guides/${guide.slug}/`;
      assert.equal(homepage.includes(`href="${href}"`), true, `homepage missing ${href}`);
    }
    assert.equal((homepage.match(/id="seo-guides-ko"[\s\S]*?<\/details>/)[0].match(/href="\.\/guides\//g) || []).length, 12);
    assert.equal((homepage.match(/id="seo-guides-en"[\s\S]*?<\/details>/)[0].match(/href="\.\/guides\//g) || []).length, 12);
    const sitemapIndex = homepage.match(/id="sitemap-index"[\s\S]*?<\/nav>/)[0];
    assert.equal((sitemapIndex.match(/href="\.\/guides\//g) || []).length, 24);
    assert.equal((homepage.match(/id="sitemap-index-ko"[\s\S]*?<\/div>/)[0].match(/href="\.\/guides\//g) || []).length, 12);
    assert.equal((homepage.match(/id="sitemap-index-en"[\s\S]*?<\/div>/)[0].match(/href="\.\/guides\//g) || []).length, 12);
    for (const guide of GUIDES) {
      assert.equal(sitemapIndex.includes(`href="./guides/${guide.slug}/"`), true, `sitemap index missing ${guide.slug}`);
    }
  });

  it('has zero broken internal links across the homepage and guide pages', () => {
    const broken = [];
    for (const file of htmlFiles()) {
      const html = readFileSync(file, 'utf8');
      const hrefs = [...html.matchAll(/\s(?:href|src)="([^"]+)"/g)].map((match) => match[1]);
      for (const href of hrefs) {
        const target = localTarget(file, href);
        if (!target || target.external) continue;
        if (!existsSync(target.file)) broken.push(`${file} -> ${href} (${target.file})`);
      }
    }
    assert.deepEqual(broken, []);
  });

  it('keeps generated guide directories aligned with GUIDES', () => {
    const dirs = readdirSync(join(root, 'guides')).filter((name) =>
      existsSync(join(root, 'guides', name, 'index.html'))
    );
    assert.equal(dirs.length, 24);
    for (const guide of GUIDES) {
      assert.equal(dirs.includes(guide.slug), true, `missing generated directory ${guide.slug}`);
    }
  });
});
