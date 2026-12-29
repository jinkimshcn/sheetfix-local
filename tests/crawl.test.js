import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { GUIDES, SITE, SISTER_TOOLS } from '../src/guides-data.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const PORT = 4174;
const ORIGIN = `http://127.0.0.1:${PORT}`;
const BASE = `${ORIGIN}/sheetfix-local`;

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

describe('browser crawl of homepage and guides', () => {
  it('loads all 24 guide pages with zero console errors and working internal links', async () => {
    const vite = spawn(
      process.execPath,
      [join(root, 'node_modules/vite/bin/vite.js'), '--host', '127.0.0.1', '--port', String(PORT), '--strictPort', '--bypass-lock'],
      {
        cwd: root,
        stdio: ['ignore', 'pipe', 'pipe']
      }
    );

    let browser;
    try {
      await waitForServer(`${BASE}/`);
      browser = await chromium.launch({
        executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome',
        headless: true,
        args: ['--no-sandbox', '--disable-gpu']
      });
      const page = await browser.newPage();
      const consoleErrors = [];
      page.on('console', (message) => {
        if (message.type() === 'error') consoleErrors.push(message.text());
      });
      page.on('pageerror', (error) => {
        consoleErrors.push(error.message);
      });

      const home = await page.goto(`${BASE}/?lang=en`, { waitUntil: 'networkidle' });
      assert.equal(home?.ok(), true, 'Homepage failed to load');
      await page.locator('#seo-guides-en summary').click();
      assert.equal(await page.locator('#seo-guides-en a[href^="./guides/"]').count(), 12);

      const broken = [];
      for (const guide of GUIDES) {
        const response = await page.goto(`${BASE}/guides/${guide.slug}/`, { waitUntil: 'networkidle' });
        assert.equal(response?.ok(), true, `Guide page failed to load: ${guide.slug}`);
        assert.equal(
          await page.locator('link[rel="canonical"]').getAttribute('href'),
          `${SITE}/guides/${guide.slug}/`
        );
        const hrefs = await page.$$eval('a[href]', (nodes) => nodes.map((node) => node.getAttribute('href')));
        for (const href of hrefs) {
          if (!href || href.startsWith('https://jinkim6.gumroad.com/') || SISTER_TOOLS.some((tool) => href === tool.href || href.startsWith(`${tool.href}?`)) || href.startsWith('#')) continue;
          const next = new URL(href, page.url());
          if (next.origin !== ORIGIN) continue;
          const check = await page.request.get(next.toString());
          if (!check.ok()) broken.push(`${guide.slug} -> ${href} (${check.status()})`);
        }
      }

      const koHome = await page.goto(`${BASE}/?lang=ko`, { waitUntil: 'networkidle' });
      assert.equal(koHome?.ok(), true, 'Korean homepage failed to load');
      await page.locator('#seo-guides-ko summary').click();
      assert.equal(await page.locator('#seo-guides-ko a[href^="./guides/"]').count(), 12);

      assert.deepEqual(broken, []);
      assert.deepEqual(consoleErrors, []);
    } finally {
      if (browser) await browser.close();
      if (!vite.killed) vite.kill('SIGTERM');
      await new Promise((resolve) => {
        if (vite.exitCode !== null) {
          resolve();
          return;
        }
        const timer = setTimeout(() => {
          vite.kill('SIGKILL');
          resolve();
        }, 2000);
        vite.once('exit', () => {
          clearTimeout(timer);
          resolve();
        });
      });
    }
  });
});
