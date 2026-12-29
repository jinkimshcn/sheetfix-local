import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const PORT = 4175;
const ORIGIN = `http://127.0.0.1:${PORT}`;
const BASE = `${ORIGIN}/sheetfix-local`;
const HANGUL = /[\uAC00-\uD7A3\u3131-\u318E]/;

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

async function visibleSnapshot(page) {
  return page.evaluate(() => {
    const placeholders = [...document.querySelectorAll('input, textarea')]
      .map((node) => node.getAttribute('placeholder') || '')
      .join('\n');
    const values = [...document.querySelectorAll('input, textarea, select')]
      .map((node) => node.value || '')
      .join('\n');
    return `${document.body.innerText}\n${placeholders}\n${values}`;
  });
}

describe('English mode keeps example output free of Hangul', () => {
  it('shows 0 Hangul after every example button in EN mode', async () => {
    const vite = spawn(
      process.execPath,
      [join(root, 'node_modules/vite/bin/vite.js'), '--host', '127.0.0.1', '--port', String(PORT), '--strictPort', '--bypass-lock'],
      { cwd: root, stdio: ['ignore', 'pipe', 'pipe'] }
    );

    let browser;
    try {
      await waitForServer(`${BASE}/?lang=en`);
      browser = await chromium.launch({
        executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome',
        headless: true,
        args: ['--no-sandbox', '--disable-gpu']
      });
      const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
      await page.goto(`${BASE}/?lang=en`, { waitUntil: 'networkidle' });

      const assertNoHangul = async (label) => {
        const text = await visibleSnapshot(page);
        const match = text.match(HANGUL);
        assert.equal(match, null, `${label} showed Hangul: ${match && match[0]}`);
      };

      await assertNoHangul('EN first screen');

      await page.click('#try-example');
      await page.waitForSelector('#encoding-table table');
      assert.equal((await page.locator('#encoding-table').innerText()).includes('José'), true);
      await assertNoHangul('EN encoding example');

      await page.click('#tab-cleaner');
      await page.click('#try-example');
      await page.waitForSelector('#cleaner-table table');
      await assertNoHangul('EN cleaner example');

      await page.click('#tab-converter');
      await page.click('#try-example');
      await page.waitForFunction(() => document.getElementById('converter-output').value.trim().length > 0);
      await assertNoHangul('EN converter example');

      await page.click('#tab-formula');
      const presetIds = await page.$$eval('#formula-presets [data-preset-id]', (nodes) =>
        nodes.map((node) => node.getAttribute('data-preset-id'))
      );
      for (const id of presetIds) {
        await page.click(`[data-preset-id="${id}"]`);
        await page.waitForSelector('#formula-result:not(.hidden)');
        await assertNoHangul(`EN formula example ${id}`);
      }

      await page.click('#tab-apps-script');
      const templates = await page.$$eval('#apps-script-templates [data-script-template]', (nodes) =>
        nodes.map((node) => node.getAttribute('data-script-template'))
      );
      for (const id of templates) {
        await page.click(`[data-script-template="${id}"]`);
        await assertNoHangul(`EN Apps Script example ${id}`);
      }

      await page.click('#tab-settlement');
      const tasks = await page.$$eval('#settlement-tasks [data-settlement-task]', (nodes) =>
        nodes.map((node) => node.getAttribute('data-settlement-task'))
      );
      for (const id of tasks) {
        await page.click(`[data-settlement-task="${id}"]`);
        await assertNoHangul(`EN settlement example ${id}`);
      }
    } finally {
      if (browser) await browser.close();
      if (!vite.killed) vite.kill('SIGTERM');
    }
  });
});
