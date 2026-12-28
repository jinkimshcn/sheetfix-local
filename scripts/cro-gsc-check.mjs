import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const PORT = 4173;
const ORIGIN = `http://127.0.0.1:${PORT}`;
const BASE = `${ORIGIN}/sheetfix-local`;
const sitemap = readFileSync(join(root, 'public/sitemap.xml'), 'utf8');
const sitemapLocs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);

const CTA = {
  ko: {
    paid: 'https://jinkim6.gumroad.com/l/workflowkr-sheets-automation-pack?utm_source=sheetfix-local&utm_medium=result_cta&utm_campaign=primary_paid&utm_content=kr',
    free: 'https://jinkim6.gumroad.com/l/workflowkr-na-cheatsheet-free?utm_source=sheetfix-local&utm_medium=result_cta&utm_campaign=secondary_free&utm_content=kr',
    footer: 'https://jinkim6.gumroad.com/l/workflowkr-na-cheatsheet-free?utm_source=sheetfix-local&utm_medium=footer_cta&utm_campaign=secondary_free&utm_content=kr',
    paidCopy: '오류해결 팩 받기 ($9.90)',
    freeCopy: '무료 스타터 팩 받기 ($0+)'
  },
  en: {
    paid: 'https://jinkim6.gumroad.com/l/sheets-error-query-fix-kit?utm_source=sheetfix-local&utm_medium=result_cta&utm_campaign=primary_paid&utm_content=en',
    free: 'https://jinkim6.gumroad.com/l/sheets-na-query-cheatsheet-free?utm_source=sheetfix-local&utm_medium=result_cta&utm_campaign=secondary_free&utm_content=en',
    footer: 'https://jinkim6.gumroad.com/l/sheets-na-query-cheatsheet-free?utm_source=sheetfix-local&utm_medium=footer_cta&utm_campaign=secondary_free&utm_content=en',
    paidCopy: 'Get the Full Fix Kit ($12)',
    freeCopy: 'Get the free starter pack ($0+)'
  }
};

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function waitForServer(url, timeoutMs = 20000) {
  const start = Date.now();
  return new Promise((resolve, reject) => {
    const tick = async () => {
      try {
        const response = await fetch(url);
        if (response.ok) {
          resolve();
          return;
        }
      } catch {
        // Vite is still starting.
      }
      if (Date.now() - start > timeoutMs) {
        reject(new Error(`Timed out waiting for ${url}`));
        return;
      }
      setTimeout(tick, 150);
    };
    tick();
  });
}

async function measure(page, url, viewport, lang) {
  await page.setViewportSize(viewport);
  const response = await page.goto(url, { waitUntil: 'networkidle' });
  assert(response && response.ok(), `HTTP ${response && response.status()} for ${url}`);
  await page.waitForTimeout(400);
  const cls = await page.evaluate(() => window.__cls || 0);
  const gumroad = await page.$$eval('a[href*="gumroad.com"]', (nodes) => nodes.map((node) => node.getAttribute('href')));
  const footer = await page.locator('a.footer-store').getAttribute('href');
  const expected = CTA[lang];
  assert(await page.locator('#result-cta').isVisible() === false, `${lang} result CTA should be hidden before a result`);
  assert(footer === expected.footer, `${lang} footer href mismatch: ${footer}`);
  assert(gumroad.length === 3, `${lang} Gumroad count ${gumroad.length}`);
  assert(gumroad.every((href) => href && !/^https:\/\/jinkim6\.gumroad\.com\/?(?:\?|$)/.test(href)), `${lang} store-home link present`);
  const visibleIndex = lang === 'en' ? '#sitemap-index-en' : '#sitemap-index-ko';
  const hiddenIndex = lang === 'en' ? '#sitemap-index-ko' : '#sitemap-index-en';
  assert(await page.locator(visibleIndex).isVisible(), `${lang} sitemap index should be visible`);
  assert(await page.locator(hiddenIndex).isVisible() === false, `${lang} opposite-language sitemap index should be hidden`);
  const visibleTitles = await page.$$eval(`${visibleIndex} a`, (nodes) => nodes.map((node) => node.textContent.trim()));
  assert(visibleTitles.length === 12, `${lang} visible sitemap titles ${visibleTitles.length}`);
  if (lang === 'ko') {
    assert(visibleTitles.every((title) => /[가-힣]/.test(title)), `KR view showed a non-Korean guide title: ${visibleTitles.join(' | ')}`);
  } else {
    assert(visibleTitles.every((title) => !/[가-힣]/.test(title)), `EN view showed a Korean guide title: ${visibleTitles.join(' | ')}`);
  }
  await page.click('#load-sample-encoding');
  await page.waitForSelector('#encoding-table table');
  assert(await page.locator('#result-cta').isVisible(), `${lang} result CTA should appear after a tool result`);
  const paid = await page.locator('#result-cta a.kit-cta-paid').getAttribute('href');
  const free = await page.locator('#result-cta a.kit-cta-free').getAttribute('href');
  const paidCopy = await page.locator('#result-cta a.kit-cta-paid').innerText();
  const freeCopy = await page.locator('#result-cta a.kit-cta-free').innerText();
  assert(paid === expected.paid, `${lang} paid href mismatch: ${paid}`);
  assert(free === expected.free, `${lang} free href mismatch: ${free}`);
  assert(paidCopy === expected.paidCopy, `${lang} paid copy mismatch: ${paidCopy}`);
  assert(freeCopy === expected.freeCopy, `${lang} free copy mismatch: ${freeCopy}`);
  assert(cls < 0.05, `${lang} ${viewport.width}x${viewport.height} CLS ${cls}`);
  return { status: response.status(), cls, gumroad: gumroad.length, paid, free, footer };
}

async function main() {
  let vite = null;
  try {
    const existing = await fetch(`${BASE}/`);
    if (!existing.ok) throw new Error('existing server not ready');
  } catch {
    vite = spawn(
      process.execPath,
      [join(root, 'node_modules/vite/bin/vite.js'), '--host', '127.0.0.1', '--port', String(PORT), '--strictPort'],
      { cwd: root, stdio: ['ignore', 'pipe', 'pipe'] }
    );
  }

  let browser;
  const report = { beforeGumroadLinks: 25, afterGumroadLinks: 3, cases: [], sitemap: {} };
  try {
    await waitForServer(`${BASE}/`);
    browser = await chromium.launch({
      executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome',
      headless: true,
      args: ['--no-sandbox', '--disable-gpu']
    });

    const viewports = [
      { name: 'desktop', width: 1280, height: 800 },
      { name: 'mobile', width: 390, height: 844 }
    ];

    for (const viewport of viewports) {
      for (const lang of ['ko', 'en']) {
        const context = await browser.newContext({ viewport });
        const page = await context.newPage();
        const consoleErrors = [];
        const externalRequests = [];
        await page.addInitScript(() => {
          window.__cls = 0;
          new PerformanceObserver((list) => {
            for (const entry of list.getEntries()) {
              if (!entry.hadRecentInput) window.__cls += entry.value;
            }
          }).observe({ type: 'layout-shift', buffered: true });
        });
        page.on('console', (message) => {
          if (message.type() === 'error') consoleErrors.push(message.text());
        });
        page.on('pageerror', (error) => consoleErrors.push(error.message));
        page.on('request', (request) => {
          const url = request.url();
          if (!url.startsWith(ORIGIN) && !url.startsWith('data:') && !url.startsWith('blob:')) {
            externalRequests.push(url);
          }
        });

        const url = lang === 'en' ? `${BASE}/?lang=en` : `${BASE}/?lang=ko`;
        const result = await measure(page, url, viewport, lang);
        assert(consoleErrors.length === 0, `${lang} ${viewport.name} console errors: ${consoleErrors.join(' | ')}`);
        assert(externalRequests.length === 0, `${lang} ${viewport.name} external requests: ${externalRequests.join(', ')}`);

        if (lang === 'ko') {
          await page.click('#lang-toggle');
          assert(await page.locator('#result-cta a.kit-cta-paid').getAttribute('href') === CTA.en.paid, 'Toggle to EN did not switch paid href');
          assert(await page.locator('#result-cta a.kit-cta-free').getAttribute('href') === CTA.en.free, 'Toggle to EN did not switch free href');
          assert(await page.locator('a.footer-store').getAttribute('href') === CTA.en.footer, 'Toggle to EN did not switch footer href');
          assert((await page.locator('#result-cta a.kit-cta-paid').innerText()) === CTA.en.paidCopy, 'Toggle to EN did not switch paid copy');
          await page.click('#lang-toggle');
          assert(await page.locator('#result-cta a.kit-cta-paid').getAttribute('href') === CTA.ko.paid, 'Toggle back to KR did not restore paid href');
        }

        const homeLinks = await page.$$eval('#sitemap-index a[href^="./guides/"]', (nodes) =>
          nodes.map((node) => node.getAttribute('href'))
        );
        assert(homeLinks.length === 24, `Expected 24 sitemap index links, got ${homeLinks.length}`);

        report.cases.push({
          lang,
          viewport: `${viewport.width}x${viewport.height}`,
          status: result.status,
          cls: Number(result.cls.toFixed(4)),
          gumroad: result.gumroad,
          consoleErrors: consoleErrors.length,
          externalRequests: externalRequests.length
        });
        await context.close();
      }
    }

    const missing = [];
    const dead = [];
    const homeHtml = await (await fetch(`${BASE}/`)).text();
    for (const loc of sitemapLocs) {
      const path = loc.replace('https://jinkimshcn.github.io/sheetfix-local', '') || '/';
      const localUrl = `${BASE}${path === '/' ? '/' : path}`;
      const response = await fetch(localUrl);
      if (!response.ok) dead.push(`${loc} -> ${response.status}`);
      if (path !== '/') {
        const href = `.${path.endsWith('/') ? path : `${path}/`}`;
        if (!homeHtml.includes(`href="${href}"`) && !homeHtml.includes(`href="./guides/${path.split('/').filter(Boolean).pop()}/"`)) {
          missing.push(loc);
        }
      }
    }
    report.sitemap = {
      urls: sitemapLocs.length,
      lastmod: (sitemap.match(/<lastmod>2026-12-27<\/lastmod>/g) || []).length,
      missingFromHome: missing,
      deadLocal: dead
    };
    assert(missing.length === 0, `Sitemap URLs missing from home: ${missing.join(', ')}`);
    assert(dead.length === 0, `Dead sitemap URLs: ${dead.join(', ')}`);

    const guidePages = [];
    for (const loc of sitemapLocs) {
      if (loc.endsWith('/sheetfix-local/')) continue;
      const path = loc.replace('https://jinkimshcn.github.io/sheetfix-local', '');
      const html = await (await fetch(`${BASE}${path}`)).text();
      const gumroad = [...html.matchAll(/https:\/\/jinkim6\.gumroad\.com[^"']*/g)].map((match) => match[0]);
      assert(html.includes('https://jinkim6.gumroad.com/?') === false, `Store-home link remains on ${path}`);
      assert(gumroad.length <= 2, `${path} has ${gumroad.length} Gumroad links`);
      const lang = path.includes('-kr/') || path.includes('/kr-') ? 'kr' : 'en';
      const footer = lang === 'kr' ? CTA.ko.footer : CTA.en.footer;
      assert(html.includes(footer), `${path} footer is not the language-matched free starter`);
      guidePages.push({ path, gumroad: gumroad.length });
    }
    report.guides = { pages: guidePages.length, maxGumroad: Math.max(...guidePages.map((page) => page.gumroad)), storeHome: 0 };
    console.log(JSON.stringify(report, null, 2));
  } finally {
    if (browser) await browser.close();
    if (vite && !vite.killed) vite.kill('SIGTERM');
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
