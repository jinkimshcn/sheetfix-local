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

  const badge = await page.locator('#privacy-badge').innerText();
  assert(badge.includes('100% 브라우저 로컬 처리'), `Korean privacy badge missing: ${badge}`);
  assert(await page.locator('h1').innerText() === 'SheetFix Local', 'App title missing');
  assert(await page.locator('#guide-ko').isVisible(), 'Korean troubleshooting guide should be visible');
  assert(!(await page.locator('#guide-en').isVisible()), 'English troubleshooting guide should be hidden in Korean');
  assert((await page.locator('#guide-encoding-ko h3').innerText()) === 'Excel CSV 한글 깨짐 해결', 'Korean encoding guide heading missing');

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

  const encodingCta = page.locator('#kit-cta-encoding');
  assert(await encodingCta.isVisible(), 'Encoding diagnosis CTA should be visible');
  const encodingFreeLink = encodingCta.locator('a.kit-cta-free');
  const encodingKitLink = encodingCta.locator('a.kit-cta-btn');
  assert(await encodingFreeLink.getAttribute('href') === 'https://jinkim6.gumroad.com/l/workflowkr-na-cheatsheet-free?utm_source=sheetfix-local&utm_medium=result_cta&utm_campaign=encoding_free&utm_content=kr', 'Korean encoding free starter CTA missing');
  assert(await encodingKitLink.getAttribute('href') === 'https://jinkim6.gumroad.com/l/workflowkr-sheets-automation-pack?utm_source=sheetfix-local&utm_medium=result_cta&utm_campaign=encoding_paid&utm_content=kr', 'Korean encoding CTA should point at the WorkFlowKR Gumroad pack');
  assert(await encodingFreeLink.getAttribute('target') === '_blank', 'Encoding CTA should open in a new tab');
  assert(await encodingFreeLink.getAttribute('rel') === 'noopener noreferrer', 'Encoding CTA should set noopener noreferrer');
  assert((await encodingCta.locator('h3').innerText()) === '무료 스타터 팩 ($0+)', 'Korean encoding starter title missing');
  assert((await encodingCta.locator('[data-i18n="encodingCtaBody"]').innerText()) === '복구된 파일을 받았습니다. 다음에 CSV를 열 때 또 깨지지 않게 하려면, 무료 #N/A·오류 진단 치트시트로 가져오기 점검을 이어가세요.', 'Korean encoding CTA copy missing');
  assert((await encodingFreeLink.innerText()) === '무료 스타터 팩 받기 ($0+)', 'Korean free starter button missing');
  assert((await encodingKitLink.innerText()) === '오류해결 팩 ($9.90)', 'Korean encoding paid kit link missing');
  assert(await encodingCta.locator('a.pack3-cta-btn').count() === 0, 'Encoding result CTA should not show Pack #3');
  assert(await encodingCta.locator('a.bundle-cta-btn').getAttribute('href') === 'https://jinkim6.gumroad.com/l/workflowkr-all-in-one-bundle?utm_source=sheetfix-local&utm_medium=result_cta&utm_campaign=encoding_bundle&utm_content=kr', 'Korean encoding bundle CTA missing');
  assert(await encodingCta.locator('a.kit-cta-primary').count() === 1, 'Encoding result CTA should have one primary button');
  const toolBox = await page.locator('#tool').boundingBox();
  const storeBox = await page.locator('#store-banner').boundingBox();
  assert(toolBox && storeBox && storeBox.y > toolBox.y, 'Store banner should sit below the tool workspace');
  assert(await page.locator('#store-banner').isVisible(), 'Store banner should be visible');
  assert((await page.locator('#store-banner a.bundle-cta-btn').innerText()) === '올인원 번들 받기 ($24.90)', 'Korean store bundle button missing');
  assert(await page.locator('#store-banner a.bundle-cta-btn').getAttribute('href') === 'https://jinkim6.gumroad.com/l/workflowkr-all-in-one-bundle?utm_source=sheetfix-local&utm_medium=store_banner&utm_campaign=store_bundle&utm_content=kr', 'Korean store banner bundle UTM missing');
  assert(await page.locator('a.footer-sister[href^="https://jinkimshcn.github.io/devclean-local/"]').count() === 1, 'Footer DevClean Local link missing');
  assert(await page.locator('a.footer-sister[href^="https://jinkimshcn.github.io/imgclean-local/"]').count() === 1, 'Footer ImgClean Local link missing');
  assert(await page.locator('a.footer-sister[href^="https://jinkimshcn.github.io/pdf-local/"]').count() === 1, 'Footer PDF Local link missing');
  assert(await page.locator('a.footer-sister[href^="https://jinkimshcn.github.io/qr-local/"]').count() === 1, 'Footer QRLocal link missing');
  assert(await page.locator('a.footer-sister[href^="https://jinkimshcn.github.io/kbeauty-local/"]').count() === 1, 'Footer K-Beauty Local link missing');
  assert(await page.locator('a.footer-store[href*="utm_medium=footer_cta"]').count() === 1, 'Footer Gumroad store CTA missing');
  assert(await page.locator('#seo-guides-ko').isVisible(), 'Korean SEO guides index should be visible');
  assert(!(await page.locator('#seo-guides-en').isVisible()), 'English SEO guides index should be hidden in Korean');
  await page.locator('#seo-guides-ko summary').click();
  assert(await page.locator('#seo-guides-ko a[href="./guides/kr-sheets-na-error/"]').isVisible(), 'Korean NA guide link missing');
  assert(await page.locator('#seo-guides-ko a[href="./guides/google-sheets-ref-error-fix-kr/"]').isVisible(), 'Korean REF guide link missing');
  assert((await page.locator('#seo-guides-ko a[href^="./guides/"]').count()) === 12, 'Korean SEO guides index should list 12 pages');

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
  assert(await page.locator('#kit-cta-cleaner').isVisible(), 'Cleaner result CTA should be visible');
  assert(await page.locator('#kit-cta-cleaner a.kit-cta-free').getAttribute('href') === 'https://jinkim6.gumroad.com/l/workflowkr-na-cheatsheet-free?utm_source=sheetfix-local&utm_medium=result_cta&utm_campaign=cleaner_free&utm_content=kr', 'Korean cleaner free starter CTA missing');
  assert((await page.locator('#kit-cta-cleaner [data-i18n="cleanerCtaBody"]').innerText()) === '중복·빈 줄 정리가 끝났습니다. 정리한 시트에서 자주 나는 #N/A·수식 오류는 무료 치트시트로 바로 확인할 수 있습니다.', 'Korean cleaner CTA copy missing');
  assert(!(await page.locator('#kit-cta-encoding').isVisible()), 'Encoding CTA should hide with the encoding panel');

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
  assert(await page.locator('#kit-cta-converter').isVisible(), 'Converter result CTA should be visible');
  assert(await page.locator('#kit-cta-converter a.kit-cta-free').getAttribute('href') === 'https://jinkim6.gumroad.com/l/workflowkr-na-cheatsheet-free?utm_source=sheetfix-local&utm_medium=result_cta&utm_campaign=convert_free&utm_content=kr', 'Korean converter free starter CTA missing');
  assert((await page.locator('#kit-cta-converter [data-i18n="convertCtaBody"]').innerText()) === '변환이 끝났습니다. 변환한 데이터를 시트에 붙인 뒤 생기는 오류는 무료 #N/A 진단 치트시트로 점검해 보세요.', 'Korean converter CTA copy missing');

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
  assert(await page.locator('#kit-cta-formula').isVisible(), 'Formula result CTA should be visible');
  assert(await page.locator('#kit-cta-formula a.kit-cta-free').getAttribute('href') === 'https://jinkim6.gumroad.com/l/workflowkr-na-cheatsheet-free?utm_source=sheetfix-local&utm_medium=result_cta&utm_campaign=formula_free&utm_content=kr', 'Korean formula free starter CTA missing');
  assert(await page.locator('#kit-cta-formula a.kit-cta-btn').getAttribute('href') === 'https://jinkim6.gumroad.com/l/workflowkr-sheets-automation-pack?utm_source=sheetfix-local&utm_medium=result_cta&utm_campaign=formula_paid&utm_content=kr', 'Korean formula CTA should point at the WorkFlowKR Gumroad pack');
  assert((await page.locator('#kit-cta-formula [data-i18n="formulaCtaBody"]').innerText()) === '오류 원인을 확인했습니다. 같은 유형의 오류를 다시 만나면 무료 치트시트로 원인을 빠르게 찾고, 자주 반복되면 6탭 오류해결 팩($9.90)을 참고하세요.', 'Korean formula CTA copy missing');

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
  const appsScriptCta = page.locator('#kit-cta-apps-script');
  assert(await appsScriptCta.isVisible(), 'Korean Apps Script CTA should be visible');
  assert((await appsScriptCta.locator('h3').innerText()) === '무료 스타터 팩 ($0+)', 'Korean Apps Script starter title missing');
  assert((await appsScriptCta.locator('a.kit-cta-primary').innerText()) === '무료 스타터 팩 받기 ($0+)', 'Korean Apps Script primary CTA should be the free starter');
  assert((await appsScriptCta.locator('a.script-cta-btn').innerText()) === '완성 코드 10종 받기 ($11.90)', 'Korean Apps Script kit button missing');
  assert(await appsScriptCta.locator('a.script-cta-btn').getAttribute('href') === 'https://jinkim6.gumroad.com/l/workflowkr-apps-script-automation-pack?utm_source=sheetfix-local&utm_medium=result_cta&utm_campaign=script_paid&utm_content=kr', 'Korean Apps Script CTA should point at the WorkFlowKR Apps Script pack');
  assert(await appsScriptCta.locator('a.kit-cta-free').getAttribute('href') === 'https://jinkim6.gumroad.com/l/workflowkr-na-cheatsheet-free?utm_source=sheetfix-local&utm_medium=result_cta&utm_campaign=script_free&utm_content=kr', 'Korean Apps Script free starter CTA missing');
  assert((await appsScriptCta.locator('[data-i18n="scriptCtaBody"]').innerText()) === '코드가 준비됐습니다. 먼저 무료 스타터 팩($0+)을 받은 뒤, 필요하면 완성 코드 10종 팩을 확인하세요.', 'Korean Apps Script CTA copy missing');
  assert(await appsScriptCta.locator('a.pack3-cta-btn').count() === 0, 'Apps Script result CTA should not show Pack #3');
  assert(await appsScriptCta.locator('a.script-cta-btn').getAttribute('target') === '_blank', 'Apps Script CTA should open in a new tab');
  assert(await appsScriptCta.locator('a.script-cta-btn').getAttribute('rel') === 'noopener noreferrer', 'Apps Script CTA should set noopener noreferrer');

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
  assert(await page.locator('#kit-cta-settlement').isVisible(), 'Korean settlement CTA should be visible');
  assert(await page.locator('#kit-cta-settlement a.pack3-cta-btn').getAttribute('href') === 'https://jinkim6.gumroad.com/l/workflowkr-ops-settlement-dashboard-pack?utm_source=sheetfix-local&utm_medium=result_cta&utm_campaign=settlement_paid&utm_content=kr', 'Korean settlement Pack #3 CTA missing');
  assert(await page.locator('#kit-cta-settlement a.kit-cta-free').getAttribute('href') === 'https://jinkim6.gumroad.com/l/workflowkr-na-cheatsheet-free?utm_source=sheetfix-local&utm_medium=result_cta&utm_campaign=settlement_free&utm_content=kr', 'Korean settlement free starter CTA missing');
  assert(await page.locator('#kit-cta-settlement a.bundle-cta-btn').getAttribute('href') === 'https://jinkim6.gumroad.com/l/workflowkr-all-in-one-bundle?utm_source=sheetfix-local&utm_medium=result_cta&utm_campaign=settlement_bundle&utm_content=kr', 'Korean settlement bundle CTA missing');
  assert((await page.locator('#kit-cta-settlement h3').innerText()) === '무료 스타터 팩 ($0+)', 'Korean settlement starter title missing');
  assert((await page.locator('#kit-cta-settlement a.kit-cta-primary').innerText()) === '무료 스타터 팩 받기 ($0+)', 'Korean settlement primary CTA should be the free starter');
  assert((await page.locator('#kit-cta-settlement [data-i18n="settlementCtaBody"]').innerText()) === '정산 수식이 만들어졌습니다. 먼저 무료 스타터 팩($0+)으로 점검 항목을 받아 보세요. 시즌 옵션으로 2027 무료 연간 캘린더도 받을 수 있습니다.', 'Korean settlement CTA copy missing');

  await page.locator('#guide-settlement-ko .jump-btn').click();
  await page.waitForFunction(() => document.getElementById('tab-settlement').getAttribute('aria-selected') === 'true');
  assert(await page.locator('#panel-settlement').isVisible(), 'Korean settlement jump button should open the settlement tab');
  await page.click('#tab-converter');

  await page.click('#lang-toggle');
  const enBadge = await page.locator('#privacy-badge').innerText();
  assert(enBadge.includes('100% Browser Local'), `English privacy badge missing: ${enBadge}`);
  assert((await page.locator('#tab-encoding').innerText()) === 'Fix Garbled CSV', 'English tab label missing');
  assert((await page.locator('#tab-formula').innerText()) === 'Formula & QUERY Fixer', 'English formula tab label missing');
  assert((await page.locator('#tab-apps-script').innerText()) === 'Apps Script Generator', 'English Apps Script tab label missing');
  assert((await page.locator('#tab-settlement').innerText()) === 'Settlement & Budget Formula Generator', 'English settlement tab label missing');
  assert(await page.locator('#faq-en').isVisible(), 'English FAQ should be visible');
  assert(!(await page.locator('#faq-ko').isVisible()), 'Korean FAQ should be hidden in English');
  assert(await page.locator('#guide-en').isVisible(), 'English troubleshooting guide should be visible');
  assert(!(await page.locator('#guide-ko').isVisible()), 'Korean troubleshooting guide should be hidden in English');
  assert((await page.locator('#guide-encoding-en h3').innerText()) === 'Fix garbled Excel CSV characters', 'English encoding guide heading missing');
  assert((await page.locator('#kit-cta-converter h3').innerText()) === 'Free starter pack ($0+)', 'English converter starter title missing');
  assert((await page.locator('#kit-cta-converter a.kit-cta-btn').innerText()) === 'Error Fix Kit ($12)', 'English kit link missing');
  assert(await page.locator('#kit-cta-converter a.kit-cta-btn').getAttribute('href') === 'https://jinkim6.gumroad.com/l/sheets-error-query-fix-kit?utm_source=sheetfix-local&utm_medium=result_cta&utm_campaign=convert_paid&utm_content=en', 'English CTA should point at the English Gumroad kit');
  assert((await page.locator('#kit-cta-converter [data-i18n="convertCtaBody"]').innerText()) === 'Conversion finished. After pasting the result into a sheet, the free #N/A starter helps you check for formula errors.', 'English converter CTA copy missing');
  assert(await page.locator('#kit-cta-converter a.kit-cta-free').getAttribute('href') === 'https://jinkim6.gumroad.com/l/sheets-na-query-cheatsheet-free?utm_source=sheetfix-local&utm_medium=result_cta&utm_campaign=convert_free&utm_content=en', 'English free starter CTA missing');
  assert(await page.locator('#kit-cta-converter a.bundle-cta-btn').getAttribute('href') === 'https://jinkim6.gumroad.com/l/sheets-all-in-one-bundle?utm_source=sheetfix-local&utm_medium=result_cta&utm_campaign=convert_bundle&utm_content=en', 'English converter bundle CTA missing');
  assert((await page.locator('#store-banner a.bundle-cta-btn').innerText()) === 'Get the All-in-One Bundle ($29)', 'English store bundle button missing');
  assert(await page.locator('#store-banner a.bundle-cta-btn').getAttribute('href') === 'https://jinkim6.gumroad.com/l/sheets-all-in-one-bundle?utm_source=sheetfix-local&utm_medium=store_banner&utm_campaign=store_bundle&utm_content=en', 'English store banner bundle UTM missing');
  assert((await page.locator('#kit-cta-converter a.kit-cta-free').innerText()) === 'Get the free starter pack ($0+)', 'English free starter button missing');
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
  assert((await page.locator('#kit-cta-formula h3').innerText()) === 'Free starter pack ($0+)', 'English formula starter title missing');
  assert(await page.locator('#kit-cta-formula a.kit-cta-free').getAttribute('href') === 'https://jinkim6.gumroad.com/l/sheets-na-query-cheatsheet-free?utm_source=sheetfix-local&utm_medium=result_cta&utm_campaign=formula_free&utm_content=en', 'English formula free starter CTA missing');
  assert(await page.locator('#kit-cta-formula a.kit-cta-btn').getAttribute('href') === 'https://jinkim6.gumroad.com/l/sheets-error-query-fix-kit?utm_source=sheetfix-local&utm_medium=result_cta&utm_campaign=formula_paid&utm_content=en', 'English formula CTA should point at the English Gumroad kit');
  assert((await page.locator('#kit-cta-formula [data-i18n="formulaCtaBody"]').innerText()) === 'Cause identified. Keep the free #N/A & QUERY starter handy for next time, or get the full Fix Kit ($12) if these errors keep coming back.', 'English formula CTA copy missing');
  assert(await page.locator('#kit-cta-formula a.kit-cta-btn').getAttribute('target') === '_blank', 'Formula CTA should open in a new tab');
  assert(await page.locator('#kit-cta-formula a.kit-cta-btn').getAttribute('rel') === 'noopener noreferrer', 'Formula CTA should set noopener noreferrer');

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
  assert((await page.locator('#kit-cta-apps-script h3').innerText()) === 'Free starter pack ($0+)', 'English Apps Script starter title missing');
  assert((await page.locator('#kit-cta-apps-script a.kit-cta-primary').innerText()) === 'Get the free starter pack ($0+)', 'English Apps Script primary CTA should be the free starter');
  assert((await page.locator('#kit-cta-apps-script a.script-cta-btn').innerText()) === 'Get All 10 Scripts ($14)', 'English Apps Script kit button missing');
  assert(await page.locator('#kit-cta-apps-script a.script-cta-btn').getAttribute('href') === 'https://jinkim6.gumroad.com/l/apps-script-zero-cost-automation-pack?utm_source=sheetfix-local&utm_medium=result_cta&utm_campaign=script_paid&utm_content=en', 'English Apps Script CTA should point at the English Apps Script pack');
  assert((await page.locator('#kit-cta-apps-script [data-i18n="scriptCtaBody"]').innerText()) === 'Your script is ready. Start with the free starter pack ($0+), then open the 10-script pack if you want finished automations.', 'English Apps Script CTA copy missing');
  assert(await page.locator('#kit-cta-apps-script a.script-cta-btn').getAttribute('target') === '_blank', 'English Apps Script CTA should open in a new tab');
  assert(await page.locator('#kit-cta-apps-script a.script-cta-btn').getAttribute('rel') === 'noopener noreferrer', 'English Apps Script CTA should set noopener noreferrer');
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
  assert((await page.locator('#kit-cta-settlement a.pack3-cta-btn').innerText()) === 'Get Pack #3 ($15)', 'English Pack #3 button missing');
  assert(await page.locator('#kit-cta-settlement a.pack3-cta-btn').getAttribute('href') === 'https://jinkim6.gumroad.com/l/sheets-ops-settlement-dashboard-pack?utm_source=sheetfix-local&utm_medium=result_cta&utm_campaign=settlement_paid&utm_content=en', 'English settlement Pack #3 CTA missing');
  assert(await page.locator('#kit-cta-settlement a.bundle-cta-btn').getAttribute('href') === 'https://jinkim6.gumroad.com/l/sheets-all-in-one-bundle?utm_source=sheetfix-local&utm_medium=result_cta&utm_campaign=settlement_bundle&utm_content=en', 'English settlement bundle CTA missing');
  assert((await page.locator('#kit-cta-settlement h3').innerText()) === 'Free starter pack ($0+)', 'English settlement starter title missing');
  assert((await page.locator('#kit-cta-settlement a.kit-cta-primary').innerText()) === 'Get the free starter pack ($0+)', 'English settlement primary CTA should be the free starter');
  assert((await page.locator('#kit-cta-settlement [data-i18n="settlementCtaBody"]').innerText()) === 'Formula generated. Start with the free starter pack ($0+). The 2027 free annual calendar is also available as a seasonal option.', 'English settlement CTA copy missing');

  await page.setViewportSize({ width: 390, height: 844 });
  await page.click('#tab-encoding');
  assert(await page.locator('#load-sample-encoding').isVisible(), 'Mobile encoding sample button missing');
  assert(await page.locator('#guide-en').isVisible(), 'Mobile English guide should stay visible');
  assert(await page.locator('#guide-delimiter-en .jump-btn').isVisible(), 'Mobile jump button missing');
  assert(await page.locator('#kit-cta-encoding').isVisible(), 'Mobile encoding CTA should stay visible');
  assert(await page.locator('#kit-cta-encoding a.kit-cta-free').isVisible(), 'Mobile encoding starter button missing');
  assert(await page.locator('#kit-cta-encoding a.kit-cta-btn').isVisible(), 'Mobile encoding kit link missing');
  await page.click('#tab-formula');
  assert(await page.locator('#formula-input').isVisible(), 'Mobile formula input missing');
  assert(await page.locator('[data-preset-id="query-unquoted"]').isVisible(), 'Mobile QUERY preset missing');
  assert(await page.locator('#kit-cta-formula').isVisible(), 'Mobile formula CTA should stay visible');
  assert(await page.locator('#kit-cta-formula a.kit-cta-free').isVisible(), 'Mobile formula starter button missing');
  assert(await page.locator('#kit-cta-formula a.kit-cta-btn').isVisible(), 'Mobile kit link missing');
  assert(await page.locator('#kit-cta-formula a.kit-cta-btn').getAttribute('href') === 'https://jinkim6.gumroad.com/l/sheets-error-query-fix-kit?utm_source=sheetfix-local&utm_medium=result_cta&utm_campaign=formula_paid&utm_content=en', 'Mobile English CTA should keep the English Gumroad kit URL');
  await page.click('#tab-apps-script');
  assert(await page.locator('#apps-script-code').isVisible(), 'Mobile Apps Script code preview missing');
  assert(await page.locator('[data-script-template="weekly-backup"]').isVisible(), 'Mobile Apps Script template missing');
  assert(await page.locator('#apps-script-copy').isVisible(), 'Mobile Copy Code button missing');
  assert(await page.locator('#kit-cta-apps-script').isVisible(), 'Mobile Apps Script CTA should stay visible');
  assert(await page.locator('#kit-cta-apps-script a.script-cta-btn').isVisible(), 'Mobile Apps Script kit button missing');
  assert(await page.locator('#kit-cta-apps-script a.script-cta-btn').getAttribute('href') === 'https://jinkim6.gumroad.com/l/apps-script-zero-cost-automation-pack?utm_source=sheetfix-local&utm_medium=result_cta&utm_campaign=script_paid&utm_content=en', 'Mobile English Apps Script CTA should keep the English pack URL');
  assert(await page.locator('#kit-cta-apps-script a.kit-cta-free').isVisible(), 'Mobile free starter CTA should stay visible');
  await page.click('#tab-settlement');
  assert(await page.locator('#settlement-formulas').isVisible(), 'Mobile settlement formula preview missing');
  assert(await page.locator('#kit-cta-settlement a.bundle-cta-btn').isVisible(), 'Mobile settlement bundle CTA should stay visible');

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
    assert(await page.locator('#guide-offer a[target="_blank"]').count() === 4, `Guide offer should have 4 Gumroad links: ${slug}`);
    assert(await page.locator('#guide-offer a.bundle-cta-btn').getAttribute('href').then((href) => href.includes('utm_medium=guide_cta') && href.includes('utm_campaign=all_in_one_bundle') && href.includes('utm_content=')), `Guide bundle UTM missing: ${slug}`);
    assert(await page.locator('#guide-offer a.pack3-cta-btn').getAttribute('href').then((href) => href.includes('utm_medium=guide_cta') && href.includes('utm_campaign=pack3_settlement') && href.includes('utm_content=')), `Guide Pack #3 UTM missing: ${slug}`);
    assert(await page.locator('#guide-offer a.kit-cta-free').getAttribute('href').then((href) => href.includes(`utm_campaign=${slug}`) && href.includes('utm_medium=guide_cta')), `Guide free starter UTM missing: ${slug}`);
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
