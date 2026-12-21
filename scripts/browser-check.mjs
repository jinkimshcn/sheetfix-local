import { chromium } from 'playwright';

const BASE = process.env.SHEETFIX_URL || 'http://127.0.0.1:4173';

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

async function main() {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome',
    headless: true,
    args: ['--no-sandbox', '--disable-gpu']
  });

  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const externalRequests = [];
  page.on('request', (request) => {
    const url = request.url();
    if (!url.startsWith(BASE) && !url.startsWith('data:') && !url.startsWith('blob:')) {
      externalRequests.push(url);
    }
  });

  await page.goto(`${BASE}/?lang=ko`, { waitUntil: 'networkidle' });

  const badge = await page.locator('#privacy-badge').innerText();
  assert(badge.includes('100% 브라우저 로컬 처리'), `Korean privacy badge missing: ${badge}`);
  assert(await page.locator('h1').innerText() === 'SheetFix Local', 'App title missing');

  await page.click('#load-sample-encoding');
  await page.waitForSelector('#encoding-table table');
  const recovered = await page.locator('#encoding-table').innerText();
  assert(recovered.includes('김하늘'), `CP949 sample was not recovered: ${recovered}`);
  assert(recovered.includes('이름'), 'Recovered header missing');
  const detected = await page.locator('#encoding-detected').innerText();
  assert(detected.includes('EUC-KR') || detected.includes('CP949'), `Expected CP949 detection, got ${detected}`);

  await page.selectOption('#encoding-select', 'utf-8');
  const garbled = await page.locator('#encoding-raw').innerText();
  assert(!garbled.includes('김하늘'), 'UTF-8 decode should not recover CP949 Hangul');
  await page.selectOption('#encoding-select', 'euc-kr');
  const recoveredAgain = await page.locator('#encoding-table').innerText();
  assert(recoveredAgain.includes('박서준'), 'Switching back to CP949 should restore Hangul');

  await page.click('#tab-cleaner');
  await page.click('#load-sample-cleaner');
  await page.waitForSelector('#cleaner-table table');
  const beforeCurrency = await page.locator('#cleaner-table').innerText();
  assert(beforeCurrency.includes('2026-01-05'), 'Date normalization missing');
  assert(beforeCurrency.includes('김민수'), 'Trimmed Korean name missing');
  const rowsRemoved = Number(await page.locator('#stat-rows').innerText());
  const cellsFixed = Number(await page.locator('#stat-cells').innerText());
  assert(rowsRemoved >= 2, `Expected blank and duplicate rows removed, got ${rowsRemoved}`);
  assert(cellsFixed > 0, 'Expected cleaned cells');

  await page.check('#toggle-currency');
  const afterCurrency = await page.locator('#cleaner-table').innerText();
  assert(afterCurrency.includes('3200000'), `Currency strip failed: ${afterCurrency}`);
  assert(!afterCurrency.includes('₩3,200,000'), 'Currency symbol should be gone');

  await page.uncheck('#toggle-dates');
  const datesOff = await page.locator('#cleaner-table').innerText();
  assert(datesOff.includes('2026.01.05') || datesOff.includes('2026/1/5'), 'Turning dates off should keep original dates');
  await page.check('#toggle-dates');

  await page.click('#tab-converter');
  await page.click('#load-sample-converter');
  const jsonOut = await page.locator('#converter-output').inputValue();
  const parsed = JSON.parse(jsonOut);
  assert(Array.isArray(parsed) && parsed[0].이름 === '김하늘', `CSV to JSON failed: ${jsonOut}`);

  await page.selectOption('#converter-output-format', 'csv');
  await page.fill('#converter-input', jsonOut);
  await page.selectOption('#converter-input-format', 'json');
  const csvOut = await page.locator('#converter-output').inputValue();
  assert(csvOut.includes('김하늘') && csvOut.includes('이름'), `JSON to CSV round-trip failed: ${csvOut}`);

  await page.fill('#converter-input', '{"name": }');
  await page.selectOption('#converter-input-format', 'json');
  const errorVisible = await page.locator('#converter-error').isVisible();
  assert(errorVisible, 'Invalid JSON should show a validation error');

  await page.click('#lang-toggle');
  const enBadge = await page.locator('#privacy-badge').innerText();
  assert(enBadge.includes('100% Browser Local'), `English privacy badge missing: ${enBadge}`);
  assert((await page.locator('#tab-encoding').innerText()) === 'Fix Garbled CSV', 'English tab label missing');
  assert(await page.locator('#faq-en').isVisible(), 'English FAQ should be visible');
  assert(!(await page.locator('#faq-ko').isVisible()), 'Korean FAQ should be hidden in English');

  await page.setViewportSize({ width: 390, height: 844 });
  await page.click('#tab-encoding');
  assert(await page.locator('#load-sample-encoding').isVisible(), 'Mobile encoding sample button missing');

  assert(externalRequests.length === 0, `Unexpected external requests: ${externalRequests.join(', ')}`);

  await browser.close();
  console.log('browser-check: all flows passed');
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
