import { chromium } from 'playwright';

const ORIGIN = process.env.SHEETFIX_ORIGIN || 'http://127.0.0.1:4173';
const BASE = process.env.SHEETFIX_URL || `${ORIGIN}/sheetfix-local`;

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
  const consoleErrors = [];
  page.on('request', (request) => {
    const url = request.url();
    if (!url.startsWith(ORIGIN) && !url.startsWith('data:') && !url.startsWith('blob:')) {
      externalRequests.push(url);
    }
  });
  page.on('console', (message) => {
    if (message.type() === 'error') consoleErrors.push(message.text());
  });
  page.on('pageerror', (error) => {
    consoleErrors.push(error.message);
  });

  await page.goto(`${BASE}/?lang=ko`, { waitUntil: 'networkidle' });
  assert(!(await page.locator('#result-cta').isVisible()), 'Result CTA should stay hidden before a tool result exists');
  assert(await page.locator('#sitemap-index-ko').isVisible(), 'Korean sitemap index should be visible');
  assert(!(await page.locator('#sitemap-index-en').isVisible()), 'English sitemap index should be hidden in Korean');
  assert((await page.locator('#sitemap-index-ko a[href^="./guides/"]').count()) === 12, 'Korean sitemap index should list 12 guides');
  assert((await page.locator('#sitemap-index a[href^="./guides/"]').count()) === 24, 'Homepage sitemap index should keep all 24 crawlable guide links');

  const badge = await page.locator('#privacy-badge').innerText();
  assert(badge.includes('100% 브라우저 로컬 처리'), `Korean privacy badge missing: ${badge}`);
  assert(await page.locator('h1').innerText() === '깨진 CSV와 수식 오류를 브라우저에서 바로 고칩니다', 'Korean benefit headline missing');
  assert(await page.locator('#try-example').isVisible(), 'Hero try-example button missing');
  await page.click('#try-example');
  await page.waitForSelector('#encoding-table table');
  assert((await page.locator('#encoding-table').innerText()).includes('김하늘'), 'Hero try-example should recover the garbled CSV sample');
  assert(await page.locator('#encoding-ready').isVisible(), 'Encoding success line should appear after the example');
  assert(await page.locator('#guide-ko').isVisible(), 'Korean troubleshooting guide should be visible');
  assert(!(await page.locator('#guide-en').isVisible()), 'English troubleshooting guide should be hidden in Korean');
  assert((await page.locator('#guide-encoding-ko h3').innerText()) === 'Excel CSV 한글 깨짐 해결', 'Korean encoding guide heading missing');

  await page.click('#try-example');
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

  const resultCta = page.locator('#result-cta');
  assert(await resultCta.isVisible(), 'Compressed result CTA should be visible');
  const paidLink = resultCta.locator('a.kit-cta-paid');
  const freeLink = resultCta.locator('a.kit-cta-free');
  assert(await paidLink.getAttribute('href') === 'https://jinkim6.gumroad.com/l/workflowkr-sheets-automation-pack?utm_source=sheetfix-local&utm_medium=result_cta&utm_campaign=primary_paid&utm_content=kr', 'Korean primary paid CTA missing');
  assert(await freeLink.getAttribute('href') === 'https://jinkim6.gumroad.com/l/workflowkr-na-cheatsheet-free?utm_source=sheetfix-local&utm_medium=result_cta&utm_campaign=secondary_free&utm_content=kr', 'Korean secondary free CTA missing');
  assert(await paidLink.getAttribute('target') === '_blank', 'Paid CTA should open in a new tab');
  assert(await paidLink.getAttribute('rel') === 'noopener noreferrer', 'Paid CTA should set noopener noreferrer');
  assert((await resultCta.locator('h2').innerText()) === '결과를 받은 뒤 다음 단계', 'Korean result CTA title missing');
  assert((await paidLink.innerText()) === '오류해결 팩 받기 ($9.90)', 'Korean primary paid button missing');
  assert((await freeLink.innerText()) === '무료 스타터 팩 받기 ($0+)', 'Korean secondary free button missing');
  assert(await resultCta.locator('a[href*="gumroad.com"]').count() === 2, 'Result CTA should have exactly two Gumroad links');
  assert(await page.locator('a[href*="gumroad.com"]').count() === 3, 'Homepage should render exactly 3 Gumroad links');
  assert(await page.locator('#store-banner').count() === 0, 'Store banner should be removed from the homepage');
  const toolBox = await page.locator('#tool').boundingBox();
  const ctaBox = await resultCta.boundingBox();
  assert(toolBox && ctaBox && ctaBox.y > toolBox.y, 'Result CTA should sit below the tool workspace');
  assert(await page.locator('a.footer-sister[href^="https://jinkimshcn.github.io/devclean-local/"]').count() === 1, 'Footer DevClean Local link missing');
  assert(await page.locator('a.footer-sister[href^="https://jinkimshcn.github.io/imgclean-local/"]').count() === 1, 'Footer ImgClean Local link missing');
  assert(await page.locator('a.footer-sister[href^="https://jinkimshcn.github.io/pdf-local/"]').count() === 1, 'Footer PDF Local link missing');
  assert(await page.locator('a.footer-sister[href^="https://jinkimshcn.github.io/qr-local/"]').count() === 1, 'Footer QRLocal link missing');
  assert(await page.locator('a.footer-sister[href^="https://jinkimshcn.github.io/kbeauty-local/"]').count() === 1, 'Footer K-Beauty Local link missing');
  assert(await page.locator('a.footer-store').getAttribute('href') === 'https://jinkim6.gumroad.com/l/workflowkr-na-cheatsheet-free?utm_source=sheetfix-local&utm_medium=footer_cta&utm_campaign=secondary_free&utm_content=kr', 'Korean footer free starter CTA missing');
  assert(await page.locator('#result-cta').isVisible(), 'Result CTA should appear after the encoding sample result');
  assert(await page.locator('#editorial-ko').isVisible(), 'Korean walkthrough editorial should be visible');
  assert(await page.locator('#seo-guides-ko').isVisible(), 'Korean SEO guides index should be visible');
  assert(!(await page.locator('#seo-guides-en').isVisible()), 'English SEO guides index should be hidden in Korean');
  await page.locator('#seo-guides-ko summary').click();
  assert(await page.locator('#seo-guides-ko a[href="./guides/kr-sheets-na-error/"]').isVisible(), 'Korean NA guide link missing');
  assert(await page.locator('#seo-guides-ko a[href="./guides/google-sheets-ref-error-fix-kr/"]').isVisible(), 'Korean REF guide link missing');
  assert((await page.locator('#seo-guides-ko a[href^="./guides/"]').count()) === 12, 'Korean SEO guides index should list 12 pages');

  await page.click('#tab-cleaner');
  assert(!(await page.locator('#result-cta').isVisible()), 'Cleaner CTA should hide until a cleaner result exists');
  await page.click('#try-example');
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
  assert(await page.locator('#result-cta').isVisible(), 'Cleaner result should keep the compressed CTA visible');

  await page.click('#tab-converter');
  await page.click('#try-example');
  const jsonOut = await page.locator('#converter-output').inputValue();
  const parsed = JSON.parse(jsonOut);
  assert(Array.isArray(parsed) && parsed[0].이름 === '김하늘', `CSV to JSON failed: ${jsonOut}`);

  await page.selectOption('#converter-output-format', 'csv');
  await page.fill('#converter-input', jsonOut);
  await page.selectOption('#converter-input-format', 'json');
  const csvOut = await page.locator('#converter-output').inputValue();
  assert(csvOut.includes('김하늘') && csvOut.includes('이름'), `JSON to CSV round-trip failed: ${csvOut}`);
  assert(await page.locator('#result-cta').isVisible(), 'Converter result should keep the compressed CTA visible');

  await page.fill('#converter-input', '{"name": }');
  await page.selectOption('#converter-input-format', 'json');
  const errorVisible = await page.locator('#converter-error').isVisible();
  assert(errorVisible, 'Invalid JSON should show a validation error');

  await page.click('#tab-formula');
  assert((await page.locator('#tab-formula').innerText()) === '수식·QUERY 오류 진단기', 'Korean formula tab label missing');
  await page.click('[data-preset-id="vlookup-nbsp"]');
  await page.waitForSelector('#formula-result:not(.hidden)');
  const koCause = await page.locator('#formula-causes').innerText();
  assert(koCause.includes('CHAR(160)') || koCause.includes('공백'), `Korean VLOOKUP cause missing: ${koCause}`);
  const koFix = await page.locator('#formula-fixes').innerText();
  assert(koFix.includes('TRIM(SUBSTITUTE(') && koFix.includes('CHAR(160)'), `Korean VLOOKUP fix missing: ${koFix}`);
  assert((await page.locator('#formula-checklist li').count()) === 3, 'Korean formula checklist should have 3 steps');
  assert(await page.locator('#result-cta').isVisible(), 'Formula result should keep the compressed CTA visible');

  await page.click('[data-preset-id="query-col1"]');
  const koQueryFix = await page.locator('#formula-fixes').innerText();
  assert(koQueryFix.includes(`WHERE A = '영업'`), `Korean QUERY Col1 fix missing: ${koQueryFix}`);
  await page.click('[data-preset-id="query-groupby"]');
  const koGroupFix = await page.locator('#formula-fixes').innerText();
  assert(koGroupFix.includes('group by A'), `Korean QUERY GROUP BY fix missing: ${koGroupFix}`);
  await page.click('#formula-copy');
  await page.waitForFunction(() => {
    const node = document.getElementById('formula-copy-status');
    return node && !node.classList.contains('hidden') && node.textContent.trim().length > 0;
  });

  await page.click('#tab-apps-script');
  assert((await page.locator('#tab-apps-script').innerText()) === 'Apps Script 코드 생성기', 'Korean Apps Script tab label missing');
  assert(await page.locator('#panel-apps-script').isVisible(), 'Korean Apps Script panel should be visible');
  assert((await page.locator('#apps-script-templates .preset-btn').count()) === 5, 'Korean Apps Script tab should show 5 templates');
  assert((await page.locator('[data-script-template="form-email"]').innerText()) === '구글폼 응답 즉시 이메일 알림', 'Korean form email template missing');
  const koFormCode = await page.locator('#apps-script-code').innerText();
  assert(koFormCode.includes('onFormSubmitAlert') && koFormCode.includes('MailApp.sendEmail'), `Korean form email script missing: ${koFormCode}`);
  assert(koFormCode.includes("'시트1'"), 'Korean default sheet name missing from generated code');
  await page.fill('#apps-script-sheet-name', `팀 "Q1" O'Brien`);
  const koEscaped = await page.locator('#apps-script-code').innerText();
  assert(koEscaped.includes(`팀 \\"Q1\\" O\\'Brien`), `Korean sheet name was not escaped: ${koEscaped}`);
  await page.click('[data-script-template="status-webhook"]');
  assert(await page.locator('#apps-script-status-column').isVisible(), 'Korean webhook status column field missing');
  assert(await page.locator('#apps-script-webhook-key').isVisible(), 'Korean webhook property key field missing');
  await page.fill('#apps-script-trigger-value', '완료');
  const koWebhook = await page.locator('#apps-script-code').innerText();
  assert(koWebhook.includes('onStatusChangeAlert') && koWebhook.includes('UrlFetchApp.fetch'), `Korean webhook script missing: ${koWebhook}`);
  await page.click('[data-script-template="kpi-digest"]');
  assert((await page.locator('#apps-script-code').innerText()).includes('sendDailyKpiDigest'), 'Korean KPI digest script missing');
  await page.click('[data-script-template="overdue-reminder"]');
  assert((await page.locator('#apps-script-code').innerText()).includes('sendOverdueTaskReminders'), 'Korean overdue reminder script missing');
  await page.click('[data-script-template="weekly-backup"]');
  assert((await page.locator('#apps-script-code').innerText()).includes('weeklyTimestampedBackup'), 'Korean weekly backup script missing');
  assert((await page.locator('#apps-script-checklist li').count()) === 3, 'Korean Apps Script checklist should have 3 steps');
  await page.click('[data-script-template="form-email"]');
  await page.click('#apps-script-copy');
  await page.waitForFunction(() => {
    const node = document.getElementById('apps-script-copy-status');
    return node && !node.classList.contains('hidden') && node.textContent.trim().length > 0;
  });
  const downloadPromise = page.waitForEvent('download');
  await page.click('#apps-script-download');
  const download = await downloadPromise;
  assert(download.suggestedFilename() === 'form-email-alert.gs', `Expected .gs download, got ${download.suggestedFilename()}`);
  assert(await page.locator('#result-cta').isVisible(), 'Apps Script result should keep the compressed CTA visible');

  await page.locator('#guide-encoding-ko .jump-btn').click();
  await page.waitForFunction(() => document.getElementById('tab-encoding').getAttribute('aria-selected') === 'true');
  assert(await page.locator('#panel-encoding').isVisible(), 'Encoding jump button should open the encoding tab');

  await page.locator('#guide-delimiter-ko .jump-btn').click();
  await page.waitForFunction(() => document.getElementById('tab-converter').getAttribute('aria-selected') === 'true');
  assert(await page.locator('#panel-converter').isVisible(), 'Delimiter jump button should open the converter tab');

  await page.locator('#guide-privacy-ko .jump-btn').click();
  assert(await page.locator('#tab-converter').getAttribute('aria-selected') === 'true', 'Privacy jump button should keep the converter tab');

  await page.locator('#guide-apps-script-ko .jump-btn').click();
  await page.waitForFunction(() => document.getElementById('tab-apps-script').getAttribute('aria-selected') === 'true');
  assert(await page.locator('#panel-apps-script').isVisible(), 'Korean Apps Script jump button should open the Apps Script tab');
  await page.click('#tab-settlement');
  assert((await page.locator('#tab-settlement').innerText()) === '정산·예산 수식 생성기', 'Korean settlement tab label missing');
  assert(await page.locator('#panel-settlement').isVisible(), 'Korean settlement panel should be visible');
  assert((await page.locator('#settlement-tasks .preset-btn').count()) === 4, 'Korean settlement tab should show 4 tasks');
  const koRollup = await page.locator('#settlement-formulas').innerText();
  assert(koRollup.includes('SUMIFS') && koRollup.includes('EOMONTH') && koRollup.includes('원장'), `Korean rollup formula missing: ${koRollup}`);
  await page.fill('#settlement-sheet-name', 'Ops Ledger');
  await page.fill('#settlement-amount-column', 'E:E');
  const koCustomRollup = await page.locator('#settlement-formulas').innerText();
  assert(koCustomRollup.includes("'Ops Ledger'!E:E"), `Korean custom sheet rollup missing: ${koCustomRollup}`);
  await page.click('[data-settlement-task="settlement"]');
  assert(await page.locator('#settlement-vat-enabled').isChecked(), 'Korean VAT toggle should default on');
  assert(await page.locator('#settlement-withholding-enabled').isChecked(), 'Korean withholding toggle should default on');
  const koSettle = await page.locator('#settlement-formulas').innerText();
  assert(koSettle.includes('0.1') && koSettle.includes('0.033') && koSettle.includes('ROUND'), `Korean settlement formulas missing: ${koSettle}`);
  await page.uncheck('#settlement-withholding-enabled');
  const koNoWithholding = await page.locator('#settlement-formulas').innerText();
  assert(!koNoWithholding.includes('0.033'), 'Turning withholding off should drop the 3.3% formula');
  await page.check('#settlement-withholding-enabled');
  await page.click('[data-settlement-task="budget"]');
  const koBudget = await page.locator('#settlement-formulas').innerText();
  assert(koBudget.includes('IFERROR') && koBudget.includes('예산 초과') && koBudget.includes('주의') && koBudget.includes('정상'), `Korean budget flags missing: ${koBudget}`);
  await page.click('[data-settlement-task="mom"]');
  const koMom = await page.locator('#settlement-formulas').innerText();
  assert(koMom.includes('IFERROR') && koMom.includes('INDEX') && koMom.includes('MATCH') && koMom.includes('EOMONTH'), `Korean MoM formula missing: ${koMom}`);
  await page.click('[data-settlement-task="rollup"]');
  await page.click('#settlement-copy');
  await page.waitForFunction(() => {
    const node = document.getElementById('settlement-copy-status');
    return node && !node.classList.contains('hidden') && node.textContent.trim().length > 0;
  });
  assert(await page.locator('#result-cta').isVisible(), 'Settlement result should keep the compressed CTA visible');

  await page.locator('#guide-settlement-ko .jump-btn').click();
  await page.waitForFunction(() => document.getElementById('tab-settlement').getAttribute('aria-selected') === 'true');
  assert(await page.locator('#panel-settlement').isVisible(), 'Korean settlement jump button should open the settlement tab');
  await page.click('#tab-converter');

  await page.click('#lang-toggle');
  const enBadge = await page.locator('#privacy-badge').innerText();
  assert(enBadge.includes('100% Browser Local'), `English privacy badge missing: ${enBadge}`);
  assert(await page.locator('h1').innerText() === 'Fix garbled CSV files and formula errors in your browser', 'English benefit headline missing');
  assert((await page.locator('#try-example').innerText()) === 'Try an example', 'English try-example label missing');
  assert((await page.locator('#tab-encoding').innerText()) === 'Fix Garbled CSV', 'English tab label missing');
  assert((await page.locator('#tab-formula').innerText()) === 'Formula & QUERY Fixer', 'English formula tab label missing');
  assert((await page.locator('#tab-apps-script').innerText()) === 'Apps Script Generator', 'English Apps Script tab label missing');
  assert((await page.locator('#tab-settlement').innerText()) === 'Settlement & Budget Formula Generator', 'English settlement tab label missing');
  assert(await page.locator('#faq-en').isVisible(), 'English FAQ should be visible');
  assert(!(await page.locator('#faq-ko').isVisible()), 'Korean FAQ should be hidden in English');
  assert(await page.locator('#guide-en').isVisible(), 'English troubleshooting guide should be visible');
  assert(!(await page.locator('#guide-ko').isVisible()), 'Korean troubleshooting guide should be hidden in English');
  assert((await page.locator('#guide-encoding-en h3').innerText()) === 'Fix garbled Excel CSV characters', 'English encoding guide heading missing');
  assert((await page.locator('#result-cta h2').innerText()) === 'Next step after this result', 'English result CTA title missing');
  assert((await page.locator('#result-cta a.kit-cta-paid').innerText()) === 'Get the Full Fix Kit ($12)', 'English paid CTA copy missing');
  assert(await page.locator('#result-cta a.kit-cta-paid').getAttribute('href') === 'https://jinkim6.gumroad.com/l/sheets-error-query-fix-kit?utm_source=sheetfix-local&utm_medium=result_cta&utm_campaign=primary_paid&utm_content=en', 'English paid CTA should point at the English Gumroad kit');
  assert(await page.locator('#result-cta a.kit-cta-free').getAttribute('href') === 'https://jinkim6.gumroad.com/l/sheets-na-query-cheatsheet-free?utm_source=sheetfix-local&utm_medium=result_cta&utm_campaign=secondary_free&utm_content=en', 'English free starter CTA missing');
  assert((await page.locator('#result-cta a.kit-cta-free').innerText()) === 'Get the free starter pack ($0+)', 'English free starter button missing');
  assert(await page.locator('a.footer-store').getAttribute('href') === 'https://jinkim6.gumroad.com/l/sheets-na-query-cheatsheet-free?utm_source=sheetfix-local&utm_medium=footer_cta&utm_campaign=secondary_free&utm_content=en', 'English footer free starter CTA missing');
  assert(await page.locator('a[href*="gumroad.com"]').count() === 3, 'English homepage should still render exactly 3 Gumroad links');
  assert(await page.locator('#editorial-en').isVisible(), 'English walkthrough editorial should be visible');
  assert(await page.locator('#sitemap-index-en').isVisible(), 'English sitemap index should be visible');
  assert(!(await page.locator('#sitemap-index-ko').isVisible()), 'Korean sitemap index should be hidden in English');
  assert((await page.locator('#sitemap-index-en a[href^="./guides/"]').count()) === 12, 'English sitemap index should list 12 guides');
  assert(await page.locator('#seo-guides-en').isVisible(), 'English SEO guides index should be visible');
  assert(!(await page.locator('#seo-guides-ko').isVisible()), 'Korean SEO guides index should be hidden in English');
  await page.locator('#seo-guides-en summary').click();
  assert(await page.locator('#seo-guides-en a[href="./guides/google-sheets-na-error-fix/"]').isVisible(), 'English NA guide link missing');
  assert(await page.locator('#seo-guides-en a[href="./guides/google-sheets-xlookup-guide/"]').isVisible(), 'English XLOOKUP guide link missing');
  assert((await page.locator('#seo-guides-en a[href^="./guides/"]').count()) === 12, 'English SEO guides index should list 12 pages');

  await page.locator('#guide-zeros-en .jump-btn').click();
  await page.waitForFunction(() => document.getElementById('tab-encoding').getAttribute('aria-selected') === 'true');
  assert(await page.locator('#panel-encoding').isVisible(), 'English leading-zero jump button should open the encoding tab');

  await page.locator('#guide-formula-en .jump-btn').click();
  await page.waitForFunction(() => document.getElementById('tab-formula').getAttribute('aria-selected') === 'true');
  assert(await page.locator('#panel-formula').isVisible(), 'English formula jump button should open the formula tab');
  await page.click('[data-preset-id="query-date"]');
  const enDateFix = await page.locator('#formula-fixes').innerText();
  assert(enDateFix.includes(`date '2026-01-05'`), `English QUERY DATE fix missing: ${enDateFix}`);
  const enCause = await page.locator('#formula-causes').innerText();
  assert(enCause.includes('YYYY-MM-DD'), `English QUERY cause missing: ${enCause}`);
  await page.click('[data-preset-id="value-currency"]');
  const enValueFix = await page.locator('#formula-fixes').innerText();
  assert(enValueFix.includes('VALUE(SUBSTITUTE'), `English #VALUE! fix missing: ${enValueFix}`);
  assert(await page.locator('#result-cta a.kit-cta-paid').getAttribute('href') === 'https://jinkim6.gumroad.com/l/sheets-error-query-fix-kit?utm_source=sheetfix-local&utm_medium=result_cta&utm_campaign=primary_paid&utm_content=en', 'English formula result should keep the English paid CTA');

  await page.locator('#guide-apps-script-en .jump-btn').click();
  await page.waitForFunction(() => document.getElementById('tab-apps-script').getAttribute('aria-selected') === 'true');
  assert(await page.locator('#panel-apps-script').isVisible(), 'English Apps Script jump button should open the Apps Script tab');
  assert((await page.locator('[data-script-template="form-email"]').innerText()) === 'Google Form → Instant Email Alert', 'English form email template missing');
  assert((await page.locator('[data-script-template="status-webhook"]').innerText()) === 'Row Status Change → Slack / Discord Webhook', 'English webhook template missing');
  assert((await page.locator('[data-script-template="kpi-digest"]').innerText()) === 'Daily KPI Summary Email Digest', 'English KPI template missing');
  assert((await page.locator('[data-script-template="overdue-reminder"]').innerText()) === 'Overdue Task Reminder Email', 'English overdue template missing');
  assert((await page.locator('[data-script-template="weekly-backup"]').innerText()) === 'Weekly Timestamped Sheet Backup', 'English backup template missing');
  await page.click('[data-script-template="form-email"]');
  await page.fill('#apps-script-sheet-name', 'Sheet1');
  await page.fill('#apps-script-recipient-email', 'alerts@example.com');
  const enFormCode = await page.locator('#apps-script-code').innerText();
  assert(enFormCode.includes("'Sheet1'") && enFormCode.includes("'alerts@example.com'"), `English form email script missing live values: ${enFormCode}`);
  await page.fill('#apps-script-sheet-name', `Ops "Night" \\ board`);
  const enEscaped = await page.locator('#apps-script-code').innerText();
  assert(enEscaped.includes(`Ops \\"Night\\" \\\\ board`), `English sheet name was not escaped: ${enEscaped}`);
  await page.click('[data-script-template="status-webhook"]');
  await page.fill('#apps-script-status-column', 'Status');
  await page.fill('#apps-script-trigger-value', 'Done');
  await page.fill('#apps-script-webhook-key', 'SLACK_WEBHOOK');
  const enWebhook = await page.locator('#apps-script-code').innerText();
  assert(enWebhook.includes("'SLACK_WEBHOOK'") && enWebhook.includes("'Done'"), `English webhook fields did not live-update: ${enWebhook}`);
  assert(await page.locator('#result-cta').isVisible(), 'English Apps Script result should keep the compressed CTA visible');
  assert((await page.locator('#apps-script-copy').innerText()) === 'Copy Code', 'English Copy Code button missing');
  assert((await page.locator('#apps-script-download').innerText()) === 'Download .gs', 'English Download .gs button missing');

  await page.locator('#guide-settlement-en .jump-btn').click();
  await page.waitForFunction(() => document.getElementById('tab-settlement').getAttribute('aria-selected') === 'true');
  assert(await page.locator('#panel-settlement').isVisible(), 'English settlement jump button should open the settlement tab');
  assert((await page.locator('[data-settlement-task="rollup"]').innerText()) === 'Monthly Revenue / Cost Rollup', 'English rollup task missing');
  await page.fill('#settlement-sheet-name', 'Ledger');
  const enRollup = await page.locator('#settlement-formulas').innerText();
  assert(enRollup.includes('SUMIFS') && enRollup.includes('Ledger'), `English rollup formula missing: ${enRollup}`);
  await page.click('[data-settlement-task="settlement"]');
  assert(await page.locator('#settlement-vat-enabled').isChecked(), 'English VAT toggle should default on');
  assert(!(await page.locator('#settlement-withholding-enabled').isChecked()), 'English withholding toggle should default off');
  await page.check('#settlement-withholding-enabled');
  await page.fill('#settlement-fee-percent', '2.9');
  const enSettle = await page.locator('#settlement-formulas').innerText();
  assert(enSettle.includes('0.029') && enSettle.includes('0.033'), `English settlement live rates missing: ${enSettle}`);
  await page.click('[data-settlement-task="budget"]');
  const enBudget = await page.locator('#settlement-formulas').innerText();
  assert(enBudget.includes('OVER BUDGET') && enBudget.includes('WATCH') && enBudget.includes('OK'), `English budget flags missing: ${enBudget}`);
  assert(await page.locator('#result-cta').isVisible(), 'English settlement result should keep the compressed CTA visible');

  await page.setViewportSize({ width: 390, height: 844 });
  await page.click('#tab-encoding');
  assert(await page.locator('#try-example').isVisible(), 'Mobile try-example button missing');
  assert(await page.locator('#load-sample-encoding').count() === 0, 'Duplicate encoding sample button should be gone');
  assert(await page.locator('#guide-en').isVisible(), 'Mobile English guide should stay visible');
  assert(await page.locator('#guide-delimiter-en .jump-btn').isVisible(), 'Mobile jump button missing');
  assert(await page.locator('#result-cta').isVisible(), 'Mobile encoding view should keep the compressed CTA visible');
  assert(await page.locator('#result-cta a.kit-cta-paid').isVisible(), 'Mobile paid CTA missing');
  assert(await page.locator('#result-cta a.kit-cta-free').isVisible(), 'Mobile free CTA missing');
  await page.click('#tab-formula');
  assert(await page.locator('#formula-input').isVisible(), 'Mobile formula input missing');
  assert(await page.locator('[data-preset-id="query-unquoted"]').isVisible(), 'Mobile QUERY preset missing');
  assert(await page.locator('#result-cta').isVisible(), 'Mobile formula view should keep the compressed CTA visible');
  assert(await page.locator('#result-cta a.kit-cta-paid').getAttribute('href') === 'https://jinkim6.gumroad.com/l/sheets-error-query-fix-kit?utm_source=sheetfix-local&utm_medium=result_cta&utm_campaign=primary_paid&utm_content=en', 'Mobile English CTA should keep the English Gumroad kit URL');
  await page.click('#tab-apps-script');
  assert(await page.locator('#apps-script-code').isVisible(), 'Mobile Apps Script code preview missing');
  assert(await page.locator('[data-script-template="weekly-backup"]').isVisible(), 'Mobile Apps Script template missing');
  assert(await page.locator('#apps-script-copy').isVisible(), 'Mobile Copy Code button missing');
  assert(await page.locator('#result-cta').isVisible(), 'Mobile Apps Script view should keep the compressed CTA visible');
  await page.click('#tab-settlement');
  assert(await page.locator('#settlement-formulas').isVisible(), 'Mobile settlement formula preview missing');
  assert(await page.locator('#result-cta a.kit-cta-free').isVisible(), 'Mobile settlement view should keep the free starter CTA visible');

  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(`${BASE}/?tab=formula&lang=en`, { waitUntil: 'networkidle' });
  assert(await page.locator('#tab-formula').getAttribute('aria-selected') === 'true', 'Deep link should open the formula tab');
  assert(await page.locator('#panel-formula').isVisible(), 'Formula panel should be visible from ?tab=formula');
  assert((await page.locator('#privacy-badge').innerText()).includes('100% Browser Local'), 'Deep link lang=en should switch the app to English');

  await page.goto(`${BASE}/?tab=encoding&lang=ko`, { waitUntil: 'networkidle' });
  assert(await page.locator('#tab-encoding').getAttribute('aria-selected') === 'true', 'Deep link should open the encoding tab');
  assert((await page.locator('#privacy-badge').innerText()).includes('100% 브라우저 로컬 처리'), 'Deep link lang=ko should switch the app to Korean');

  await page.goto(`${BASE}/?tab=cleaner&lang=en`, { waitUntil: 'networkidle' });
  assert(await page.locator('#tab-cleaner').getAttribute('aria-selected') === 'true', 'Deep link should open the cleaner tab');

  await page.goto(`${BASE}/?tab=apps-script&lang=ko`, { waitUntil: 'networkidle' });
  assert(await page.locator('#tab-apps-script').getAttribute('aria-selected') === 'true', 'Deep link should open the Apps Script tab');
  assert(await page.locator('#panel-apps-script').isVisible(), 'Apps Script panel should be visible from ?tab=apps-script');

  await page.goto(`${BASE}/?tab=settlement&lang=en`, { waitUntil: 'networkidle' });
  assert(await page.locator('#tab-settlement').getAttribute('aria-selected') === 'true', 'Deep link should open the settlement tab');
  assert(await page.locator('#panel-settlement').isVisible(), 'Settlement panel should be visible from ?tab=settlement');
  assert((await page.locator('#privacy-badge').innerText()).includes('100% Browser Local'), 'Deep link lang=en should keep the settlement tab in English');

  const guideSlugs = [
    'google-sheets-na-error-fix',
    'google-sheets-query-parse-error',
    'excel-csv-utf8-garbled-fix',
    'google-sheets-value-ref-error-fix',
    'google-sheets-remove-duplicates-csv',
    'google-sheets-apps-script-email-alert',
    'google-sheets-ref-error-fix',
    'google-sheets-value-error-fix',
    'google-sheets-name-error-fix',
    'google-sheets-div0-error-fix',
    'google-sheets-importrange-error-fix',
    'google-sheets-xlookup-guide',
    'kr-sheets-na-error',
    'kr-sheets-query-error',
    'kr-csv-utf8-encoding-fix',
    'kr-sheets-value-ref-error',
    'kr-csv-duplicate-cleaner',
    'kr-apps-script-auto-email',
    'google-sheets-ref-error-fix-kr',
    'google-sheets-value-error-fix-kr',
    'google-sheets-name-error-fix-kr',
    'google-sheets-div0-error-fix-kr',
    'google-sheets-importrange-error-fix-kr',
    'google-sheets-xlookup-guide-kr'
  ];
  for (const slug of guideSlugs) {
    const response = await page.goto(`${BASE}/guides/${slug}/`, { waitUntil: 'networkidle' });
    assert(response && response.ok(), `Guide page failed to load: ${slug}`);
    assert((await page.locator('h1').innerText()).length > 0, `Guide h1 missing: ${slug}`);
    assert(await page.locator('link[rel="canonical"]').getAttribute('href') === `https://jinkimshcn.github.io/sheetfix-local/guides/${slug}/`, `Canonical missing: ${slug}`);
    assert(await page.locator('a[href*="gumroad.com"]').count() <= 2, `Guide page should have at most 2 Gumroad links: ${slug}`);
    assert(await page.locator('#guide-offer a[target="_blank"]').count() === 1, `Guide offer should have 1 paid Gumroad link: ${slug}`);
    assert(await page.locator('#guide-offer a.kit-cta-btn').getAttribute('href').then((href) => href.includes(`utm_campaign=${slug}`) && href.includes('utm_medium=guide_cta')), `Guide paid UTM missing: ${slug}`);
    assert(await page.locator('a.footer-store').getAttribute('href').then((href) => href.includes('utm_medium=footer_cta') && href.includes('utm_campaign=secondary_free') && !href.includes('jinkim6.gumroad.com/?')), `Guide footer free starter missing: ${slug}`);
    assert(await page.locator('a[href*="jinkim6.gumroad.com/?"]').count() === 0, `Guide store-home link should be gone: ${slug}`);
    assert(await page.locator('a.footer-sister[href^="https://jinkimshcn.github.io/devclean-local/"]').count() === 1, `Guide DevClean footer missing: ${slug}`);
    assert(await page.locator('a.footer-sister[href^="https://jinkimshcn.github.io/imgclean-local/"]').count() === 1, `Guide ImgClean footer missing: ${slug}`);
    assert(await page.locator('a.footer-sister[href^="https://jinkimshcn.github.io/pdf-local/"]').count() === 1, `Guide PDF Local footer missing: ${slug}`);
    assert(await page.locator('a.footer-sister[href^="https://jinkimshcn.github.io/qr-local/"]').count() === 1, `Guide QRLocal footer missing: ${slug}`);
    assert(await page.locator('a.footer-sister[href^="https://jinkimshcn.github.io/kbeauty-local/"]').count() === 1, `Guide K-Beauty footer missing: ${slug}`);
  }

  await page.goto(`${BASE}/guides/google-sheets-na-error-fix/`, { waitUntil: 'networkidle' });
  await page.locator('a.jump-btn').click();
  await page.waitForFunction(() => document.getElementById('tab-formula') && document.getElementById('tab-formula').getAttribute('aria-selected') === 'true');
  assert(page.url().includes('tab=formula') && page.url().includes('lang=en'), `NA guide CTA should deep-link to the English formula tab: ${page.url()}`);

  await page.goto(`${BASE}/guides/kr-csv-utf8-encoding-fix/`, { waitUntil: 'networkidle' });
  await page.setViewportSize({ width: 390, height: 844 });
  assert(await page.locator('h1').isVisible(), 'Korean encoding guide should stay readable on mobile');
  assert(await page.locator('a.jump-btn').isVisible(), 'Korean encoding guide tool button missing on mobile');
  await page.locator('a.jump-btn').click();
  await page.waitForFunction(() => document.getElementById('tab-encoding') && document.getElementById('tab-encoding').getAttribute('aria-selected') === 'true');
  assert(page.url().includes('tab=encoding') && page.url().includes('lang=ko'), `Korean encoding guide CTA should deep-link to the Korean encoding tab: ${page.url()}`);

  await page.goto(`${BASE}/guides/google-sheets-apps-script-email-alert/`, { waitUntil: 'networkidle' });
  await page.locator('a.jump-btn').click();
  await page.waitForFunction(() => document.getElementById('tab-apps-script') && document.getElementById('tab-apps-script').getAttribute('aria-selected') === 'true');
  assert(page.url().includes('tab=apps-script') && page.url().includes('lang=en'), `Apps Script guide CTA should deep-link to the English Apps Script tab: ${page.url()}`);

  assert(consoleErrors.length === 0, `Console errors: ${consoleErrors.join(' | ')}`);
  assert(externalRequests.length === 0, `Unexpected external requests: ${externalRequests.join(', ')}`);

  await browser.close();
  console.log('browser-check: all flows passed');
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
