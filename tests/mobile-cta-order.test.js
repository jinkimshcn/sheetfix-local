import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const PORT = 4176;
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

const TABS = [
  { tab: 'formula', copy: '#formula-copy', result: '#formula-result' },
  { tab: 'apps-script', copy: '#apps-script-copy', result: '#apps-script-code' },
  { tab: 'settlement', copy: '#settlement-copy', result: '#settlement-formulas' }
];

describe('mobile result CTA sits below copy and download actions', () => {
  it('keeps the CTA under the action buttons on formula, Apps Script, and settlement', async () => {
    const vite = spawn(
      process.execPath,
      [join(root, 'node_modules/vite/bin/vite.js'), '--host', '127.0.0.1', '--port', String(PORT), '--strictPort', '--bypass-lock'],
      { cwd: root, stdio: ['ignore', 'pipe', 'pipe'] }
    );

    let browser;
    try {
      await waitForServer(`${BASE}/`);
      browser = await chromium.launch({
        executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome',
        headless: true,
        args: ['--no-sandbox', '--disable-gpu']
      });

      for (const viewport of [{ width: 1280, height: 800 }, { width: 390, height: 844 }]) {
        for (const lang of ['ko', 'en']) {
          const context = await browser.newContext({ viewport });
          const page = await context.newPage();
          const external = [];
          const consoleErrors = [];
          await page.addInitScript(() => {
            window.__cls = 0;
            new PerformanceObserver((list) => {
              for (const entry of list.getEntries()) {
                if (!entry.hadRecentInput) window.__cls += entry.value;
              }
            }).observe({ type: 'layout-shift', buffered: true });
          });
          page.on('request', (request) => {
            const url = request.url();
            if (!url.startsWith(ORIGIN) && !url.startsWith('data:') && !url.startsWith('blob:')) external.push(url);
          });
          page.on('console', (message) => {
            if (message.type() === 'error') consoleErrors.push(message.text());
          });
          page.on('pageerror', (error) => consoleErrors.push(error.message));

          const url = lang === 'en' ? `${BASE}/?lang=en` : `${BASE}/?lang=ko`;
          await page.goto(url, { waitUntil: 'networkidle' });

          for (const item of TABS) {
            await page.click(`#tab-${item.tab}`);
            await page.click('#try-example');
            await page.waitForSelector('#result-cta:not([hidden])');
            const order = await page.evaluate(({ copy, result }) => {
              const copyNode = document.querySelector(copy);
              const resultNode = document.querySelector(result);
              const cta = document.querySelector('#result-cta');
              const copyBox = copyNode.getBoundingClientRect();
              const ctaBox = cta.getBoundingClientRect();
              return {
                resultVisible: Boolean(resultNode && resultNode.textContent.trim()),
                ctaVisible: !cta.hidden,
                ctaBelowCopy: ctaBox.top >= copyBox.bottom - 1,
                ctaFollowsCopy: Boolean(copyNode.compareDocumentPosition(cta) & Node.DOCUMENT_POSITION_FOLLOWING),
                overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
                cls: window.__cls
              };
            }, item);

            assert.equal(order.resultVisible, true, `${lang} ${viewport.width} ${item.tab} result missing`);
            assert.equal(order.ctaVisible, true, `${lang} ${viewport.width} ${item.tab} CTA hidden`);
            assert.equal(order.ctaFollowsCopy, true, `${lang} ${viewport.width} ${item.tab} CTA is not after the copy button`);
            if (viewport.width <= 860) {
              assert.equal(order.ctaBelowCopy, true, `${lang} mobile ${item.tab} CTA is above the copy button`);
              assert.equal(order.overflow, false, `${lang} mobile ${item.tab} overflow`);
            }
            assert.equal(order.cls < 0.1, true, `${lang} ${viewport.width} CLS ${order.cls}`);
          }

          assert.equal(external.length, 0, `${lang} ${viewport.width} external requests: ${external.join(', ')}`);
          assert.equal(consoleErrors.length, 0, `${lang} ${viewport.width} console errors: ${consoleErrors.join(' | ')}`);
          await context.close();
        }
      }
    } finally {
      if (browser) await browser.close();
      vite.kill('SIGTERM');
    }
  });
});
