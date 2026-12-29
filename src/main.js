import { STRINGS, detectInitialLang } from './i18n.js';
import { ENCODINGS, countReplacement, decodeBytes, detectEncoding, bytesToCsvBlob } from './lib/encoding.js';
import { parseCsv, serializeCsv, serializeTsv, detectDelimiter } from './lib/csv.js';
import { cleanText } from './lib/cleaner.js';
import { convertText, detectFormat } from './lib/converter.js';
import { analyzeFormula, getFormulaPreset, getFormulaPresets } from './lib/formula.js';
import {
  APPS_SCRIPT_FIELD_IDS,
  generateAppsScript,
  getAppsScriptDefaults,
  getAppsScriptTemplate,
  getAppsScriptTemplates
} from './lib/apps-script.js';
import {
  SETTLEMENT_FIELD_IDS,
  generateSettlementFormulas,
  getSettlementDefaults,
  getSettlementTask,
  getSettlementTasks
} from './lib/settlement.js';
import { storeHref } from './lib/store.js';
import { getCleanerSample, getConverterSample, getEncodingSample } from './lib/samples.js';

const MAX_BYTES = 20 * 1024 * 1024;
const PREVIEW_ROWS = 80;

const state = {
  lang: 'ko',
  encoding: {
    bytes: null,
    fileName: 'sheetfix.csv',
    encodingId: 'utf-8',
    detected: null,
    text: '',
    rows: []
  },
  cleaner: {
    text: '',
    result: null
  },
  converter: {
    text: '',
    result: null
  },
  formula: {
    presetId: null,
    result: null
  },
  appsScript: {
    templateId: 'form-email',
    result: null
  },
  settlement: {
    taskId: 'rollup',
    result: null
  }
};

const $ = (id) => document.getElementById(id);

function t(key) {
  return STRINGS[state.lang][key] || key;
}

function syncTabOverflow() {
  const tabs = document.querySelector('.tabs');
  if (!tabs) return;
  const overflowing = tabs.scrollWidth > tabs.clientWidth + 1;
  const atEnd = tabs.scrollLeft + tabs.clientWidth >= tabs.scrollWidth - 2;
  tabs.classList.toggle('is-overflowing', overflowing && !atEnd);
}

function applyI18n() {
  const dict = STRINGS[state.lang];
  document.documentElement.lang = dict.htmlLang;
  document.title = dict.title;
  setMeta('description', dict.description);
  setMeta('og:title', dict.title, 'property');
  setMeta('og:description', dict.description, 'property');

  document.querySelectorAll('[data-i18n]').forEach((node) => {
    const key = node.getAttribute('data-i18n');
    if (dict[key]) node.textContent = dict[key];
  });
  document.querySelectorAll('[data-i18n-placeholder]').forEach((node) => {
    const key = node.getAttribute('data-i18n-placeholder');
    if (dict[key]) node.setAttribute('placeholder', dict[key]);
  });
  document.querySelectorAll('[data-gumroad]').forEach((node) => {
    const productId = node.getAttribute('data-gumroad');
    const medium = node.getAttribute('data-utm-medium');
    const campaign = node.getAttribute('data-utm-campaign');
    node.setAttribute('href', storeHref(productId, state.lang, medium, campaign));
  });

  $('lang-toggle').setAttribute('aria-label', dict.langSwitchAria);
  const skip = document.querySelector('.skip');
  if (skip && dict.skipToTool) skip.textContent = dict.skipToTool;
  $('guide-ko').classList.toggle('hidden', state.lang !== 'ko');
  $('guide-en').classList.toggle('hidden', state.lang !== 'en');
  $('faq-ko').classList.toggle('hidden', state.lang !== 'ko');
  $('faq-en').classList.toggle('hidden', state.lang !== 'en');
  $('seo-guides-ko').classList.toggle('hidden', state.lang !== 'ko');
  $('seo-guides-en').classList.toggle('hidden', state.lang !== 'en');
  const editorialKo = $('editorial-ko');
  const editorialEn = $('editorial-en');
  if (editorialKo) editorialKo.classList.toggle('hidden', state.lang !== 'ko');
  if (editorialEn) editorialEn.classList.toggle('hidden', state.lang !== 'en');
  const sitemapKo = $('sitemap-index-ko');
  const sitemapEn = $('sitemap-index-en');
  if (sitemapKo) {
    sitemapKo.classList.toggle('hidden', state.lang !== 'ko');
    sitemapKo.hidden = state.lang !== 'ko';
  }
  if (sitemapEn) {
    sitemapEn.classList.toggle('hidden', state.lang !== 'en');
    sitemapEn.hidden = state.lang !== 'en';
  }
  syncResultCta();

  fillEncodingSelect();
  fillFormulaPresets();
  fillAppsScriptTemplates();
  fillSettlementTasks();
  refreshEncodingView();
  refreshCleanerView();
  refreshConverterView();
  refreshFormulaView();
  refreshAppsScriptView();
  refreshSettlementView();
  syncTabOverflow();
}

function setMeta(name, content, attr = 'name') {
  const node = document.querySelector(`meta[${attr}="${name}"]`);
  if (node) node.setAttribute('content', content);
}

function fillEncodingSelect() {
  const select = $('encoding-select');
  const current = state.encoding.encodingId;
  select.replaceChildren();
  for (const encoding of ENCODINGS) {
    const option = document.createElement('option');
    option.value = encoding.id;
    option.textContent = encoding.label;
    select.append(option);
  }
  select.value = current;
}

const TOOL_TABS = ['encoding', 'cleaner', 'converter', 'formula', 'apps-script', 'settlement'];

function detectInitialTab() {
  const tab = new URLSearchParams(window.location.search).get('tab');
  return TOOL_TABS.includes(tab) ? tab : null;
}

function currentTab() {
  return TOOL_TABS.find((tab) => $(`tab-${tab}`).getAttribute('aria-selected') === 'true') || 'encoding';
}

function hasToolResult(tab = currentTab()) {
  if (tab === 'encoding') return Boolean(state.encoding.bytes);
  if (tab === 'cleaner') return Boolean(state.cleaner.result);
  if (tab === 'converter') return Boolean($('converter-input').value.trim() && state.converter.result && state.converter.result.ok);
  if (tab === 'formula') return Boolean(state.formula.result && !state.formula.result.empty);
  if (tab === 'apps-script') return Boolean(state.appsScript.result);
  if (tab === 'settlement') return Boolean(state.settlement.result);
  return false;
}

const RESULT_CTA_ANCHORS = {
  encoding: 'encoding-output',
  cleaner: 'cleaner-output',
  converter: 'converter-output-panel',
  formula: 'formula-result',
  'apps-script': 'apps-script-actions',
  settlement: 'settlement-actions'
};

function placeResultCta() {
  const cta = $('result-cta');
  const guides = $('guides');
  if (!cta || !guides) return;
  const mobile = window.matchMedia('(max-width: 860px)').matches;
  const anchorId = RESULT_CTA_ANCHORS[currentTab()];
  const anchor = anchorId ? $(anchorId) : null;
  if (mobile && hasToolResult() && anchor && anchor.parentNode) {
    anchor.parentNode.insertBefore(cta, anchor.nextSibling);
    return;
  }
  guides.parentNode.insertBefore(cta, guides);
}

function syncResultCta() {
  const cta = $('result-cta');
  if (!cta) return;
  const show = hasToolResult();
  cta.classList.toggle('hidden', !show);
  cta.hidden = !show;
  placeResultCta();
}

function setTab(name) {
  for (const tab of TOOL_TABS) {
    const selected = tab === name;
    $(`tab-${tab}`).setAttribute('aria-selected', selected ? 'true' : 'false');
    $(`panel-${tab}`).classList.toggle('active', selected);
  }
  syncResultCta();
}

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function announce(message, { assertive = false } = {}) {
  const node = assertive ? $('error-live') : $('status-live');
  if (!node || !message) return;
  node.textContent = '';
  window.requestAnimationFrame(() => {
    node.textContent = message;
  });
}

function jumpToTool(tab) {
  if (!TOOL_TABS.includes(tab)) return;
  setTab(tab);
  const tool = $('tool');
  if (tool) tool.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
  const tabButton = $(`tab-${tab}`);
  if (tabButton) {
    tabButton.scrollIntoView({ inline: 'nearest', block: 'nearest' });
    tabButton.focus({ preventScroll: true });
  }
}

function renderTable(container, rows) {
  container.replaceChildren();
  if (!rows.length) return;
  const table = document.createElement('table');
  const preview = rows.slice(0, PREVIEW_ROWS);
  preview.forEach((row, rowIndex) => {
    const tr = document.createElement('tr');
    row.forEach((cell) => {
      const el = document.createElement(rowIndex === 0 ? 'th' : 'td');
      el.textContent = cell;
      el.title = cell;
      tr.append(el);
    });
    table.append(tr);
  });
  container.append(table);
}

function formatBytes(size) {
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}

async function readFileBytes(file) {
  if (file.size > MAX_BYTES) {
    const error = new Error(t('fileTooLarge'));
    error.code = 'TOO_LARGE';
    throw error;
  }
  const buffer = await file.arrayBuffer();
  return new Uint8Array(buffer);
}

function loadEncodingBytes(bytes, fileName) {
  const detected = detectEncoding(bytes);
  state.encoding.bytes = bytes;
  state.encoding.fileName = fileName || 'sheetfix.csv';
  state.encoding.detected = detected;
  state.encoding.encodingId = detected.encoding;
  refreshEncodingView();
}

function refreshEncodingView() {
  const { bytes, detected, encodingId } = state.encoding;
  $('encoding-select').value = encodingId;
  $('encoding-scores').replaceChildren();

  if (!bytes || !detected) {
    $('encoding-meta').classList.add('is-empty');
    $('encoding-detected').textContent = '—';
    $('encoding-size').textContent = '0 B';
    $('encoding-dims').textContent = '0 × 0';
    $('encoding-table').replaceChildren();
    $('encoding-raw').textContent = '';
    $('encoding-empty').classList.remove('hidden');
    $('encoding-ready').classList.add('hidden');
    $('encoding-warn').classList.add('hidden');
    syncResultCta();
    return;
  }

  const text = decodeBytes(bytes, encodingId);
  let rows = [];
  try {
    rows = parseCsv(text, detectDelimiter(text));
  } catch {
    rows = text.split(/\r?\n/).map((line) => [line]);
  }
  state.encoding.text = text;
  state.encoding.rows = rows;

  const detectedMeta = ENCODINGS.find((item) => item.id === detected.encoding);
  $('encoding-meta').classList.remove('is-empty');
  $('encoding-detected').textContent = `${t('detected')}: ${detectedMeta ? detectedMeta.label : detected.encoding}`;
  $('encoding-size').textContent = formatBytes(bytes.length);
  $('encoding-dims').textContent = `${rows.length} ${t('rows')} × ${rows[0] ? rows[0].length : 0} ${t('cols')}`;

  for (const score of detected.scores) {
    const chip = document.createElement('span');
    chip.className = `score-chip${score.id === detected.encoding ? ' best' : ''}`;
    chip.textContent = `${score.label} · ${t('score')} ${score.score}`;
    $('encoding-scores').append(chip);
  }

  renderTable($('encoding-table'), rows);
  $('encoding-raw').textContent = text;
  $('encoding-empty').classList.toggle('hidden', rows.length > 0);
  $('encoding-ready').classList.toggle('hidden', rows.length === 0);
  $('encoding-warn').classList.toggle('hidden', countReplacement(text) === 0);
  syncResultCta();
}

function revealResult(node) {
  if (!node) return;
  node.scrollIntoView({
    behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    block: 'start'
  });
}

function runEncodingExample() {
  const sample = getEncodingSample(state.lang);
  setTab('encoding');
  loadEncodingBytes(sample.bytes, sample.fileName);
  revealResult($('encoding-output') || $('encoding-table'));
  announce(t('encodingReady'));
}

function runCleanerExample() {
  setTab('cleaner');
  $('cleaner-input').value = getCleanerSample(state.lang);
  refreshCleanerView();
  revealResult($('cleaner-output'));
}

function runConverterExample() {
  setTab('converter');
  $('converter-input').value = getConverterSample(state.lang);
  $('converter-input-format').value = 'csv';
  $('converter-output-format').value = 'json';
  refreshConverterView();
  revealResult($('converter-output-panel'));
}

function runCurrentExample() {
  const tab = currentTab();
  if (tab === 'cleaner') {
    runCleanerExample();
    return;
  }
  if (tab === 'converter') {
    runConverterExample();
    return;
  }
  if (tab === 'formula') {
    const first = getFormulaPresets(state.lang)[0];
    if (first) loadFormulaPreset(first.id);
    return;
  }
  if (tab === 'apps-script') {
    revealResult($('apps-script-code'));
    return;
  }
  if (tab === 'settlement') {
    revealResult($('settlement-formulas'));
    return;
  }
  runEncodingExample();
}

function cleanerOptions() {
  return {
    trim: $('toggle-trim').checked,
    removeBlankRows: $('toggle-blank').checked,
    dedupe: $('toggle-dedupe').checked,
    normalizeDates: $('toggle-dates').checked,
    stripCurrency: $('toggle-currency').checked
  };
}

function refreshCleanerView() {
  const text = $('cleaner-input').value;
  state.cleaner.text = text;
  $('cleaner-error').classList.add('hidden');

  if (!text.trim()) {
    state.cleaner.result = null;
    $('stat-before').textContent = '0';
    $('stat-after').textContent = '0';
    $('stat-rows').textContent = '0';
    $('stat-cells').textContent = '0';
    $('stat-blank').textContent = `${t('blankRemoved')} 0`;
    $('stat-dup').textContent = `${t('dupRemoved')} 0`;
    $('stat-dates').textContent = `${t('datesFixed')} 0`;
    $('stat-currency').textContent = `${t('currencyFixed')} 0`;
    $('cleaner-table').replaceChildren();
    syncResultCta();
    return;
  }

  try {
    const result = cleanText(text, cleanerOptions());
    state.cleaner.result = result;
    $('stat-before').textContent = String(result.stats.inputRows);
    $('stat-after').textContent = String(result.stats.outputRows);
    $('stat-rows').textContent = String(result.stats.rowsRemoved);
    $('stat-cells').textContent = String(result.stats.cellsFixed);
    $('stat-blank').textContent = `${t('blankRemoved')} ${result.stats.blankRowsRemoved}`;
    $('stat-dup').textContent = `${t('dupRemoved')} ${result.stats.duplicateRowsRemoved}`;
    $('stat-dates').textContent = `${t('datesFixed')} ${result.stats.datesNormalized}`;
    $('stat-currency').textContent = `${t('currencyFixed')} ${result.stats.currencyStripped}`;
    renderTable($('cleaner-table'), result.rows);
  } catch (error) {
    state.cleaner.result = null;
    $('cleaner-error').textContent = error.message;
    $('cleaner-error').classList.remove('hidden');
    announce(error.message, { assertive: true });
  }
  syncResultCta();
}

function converterDelimiter() {
  const value = $('converter-delimiter').value;
  if (value === 'tab') return '\t';
  return value;
}

function refreshConverterView() {
  const text = $('converter-input').value;
  state.converter.text = text;
  const result = convertText(text, {
    inputFormat: $('converter-input-format').value,
    outputFormat: $('converter-output-format').value,
    delimiter: converterDelimiter(),
    header: $('converter-header').checked,
    pretty: $('converter-pretty').checked
  });
  state.converter.result = result;

  const detected = text.trim() ? detectFormat(text) : 'csv';
  $('converter-detected').textContent = detected.toUpperCase();
  $('converter-output').value = result.output;
  $('converter-input').classList.toggle('invalid', !result.ok);
  $('converter-output').classList.toggle('invalid', !result.ok);

  if (!result.ok) {
    const loc = [
      result.error.line ? `${t('line')} ${result.error.line}` : '',
      result.error.column ? `${t('column')} ${result.error.column}` : ''
    ].filter(Boolean).join(', ');
    $('converter-error').textContent = `${t('convertError')}: ${result.error.message}${loc ? ` (${loc})` : ''}`;
    $('converter-error').classList.remove('hidden');
    $('converter-table').replaceChildren();
    announce($('converter-error').textContent, { assertive: true });
    syncResultCta();
    return;
  }

  $('converter-error').classList.add('hidden');
  renderTable($('converter-table'), result.table);
  syncResultCta();
}

function fillFormulaPresets() {
  const container = $('formula-presets');
  if (!container) return;
  container.replaceChildren();
  for (const preset of getFormulaPresets(state.lang)) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'preset-btn';
    button.dataset.presetId = preset.id;
    button.textContent = preset.label;
    button.setAttribute('aria-pressed', state.formula.presetId === preset.id ? 'true' : 'false');
    button.addEventListener('click', () => loadFormulaPreset(preset.id));
    container.append(button);
  }
}

function loadFormulaPreset(id) {
  const preset = getFormulaPresets(state.lang).find((item) => item.id === id);
  if (!preset) return;
  state.formula.presetId = id;
  $('formula-input').value = preset.formula;
  $('formula-error-type').value = preset.errorType;
  fillFormulaPresets();
  refreshFormulaView();
  revealResult($('formula-result'));
}

function refreshFormulaView() {
  const input = $('formula-input');
  if (!input) return;
  const result = analyzeFormula(input.value, {
    errorType: $('formula-error-type').value,
    lang: state.lang
  });
  state.formula.result = result;
  $('formula-detected').textContent = result.empty ? '—' : result.detectedType;
  $('formula-empty').classList.toggle('hidden', !result.empty);
  $('formula-result').classList.toggle('hidden', result.empty);

  if (result.empty) {
    $('formula-causes').replaceChildren();
    $('formula-fixes').replaceChildren();
    $('formula-checklist').replaceChildren();
    syncResultCta();
    return;
  }

  $('formula-causes').replaceChildren();
  for (const cause of result.causes) {
    const item = document.createElement('li');
    item.textContent = cause.text;
    $('formula-causes').append(item);
  }

  $('formula-fixes').replaceChildren();
  for (const fix of result.fixes) {
    const card = document.createElement('div');
    card.className = 'fix-card';
    const label = document.createElement('span');
    label.className = 'stat-label';
    label.textContent = fix.label;
    const pre = document.createElement('pre');
    pre.textContent = fix.formula;
    card.append(label, pre);
    $('formula-fixes').append(card);
  }

  $('formula-checklist').replaceChildren();
  for (const step of result.checklist) {
    const item = document.createElement('li');
    item.textContent = step;
    $('formula-checklist').append(item);
  }
  syncResultCta();
}

const APPS_SCRIPT_FIELD_INPUTS = {
  sheetName: 'apps-script-sheet-name',
  recipientEmail: 'apps-script-recipient-email',
  statusColumn: 'apps-script-status-column',
  triggerValue: 'apps-script-trigger-value',
  webhookPropertyKey: 'apps-script-webhook-key',
  dueDateColumn: 'apps-script-due-date-column',
  assigneeEmailColumn: 'apps-script-assignee-email-column',
  doneValue: 'apps-script-done-value',
  metricColumn: 'apps-script-metric-column',
  valueColumn: 'apps-script-value-column',
  backupPrefix: 'apps-script-backup-prefix'
};

function fillAppsScriptTemplates() {
  const container = $('apps-script-templates');
  if (!container) return;
  container.replaceChildren();
  for (const template of getAppsScriptTemplates(state.lang)) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'preset-btn';
    button.dataset.scriptTemplate = template.id;
    button.textContent = template.label;
    button.setAttribute('aria-pressed', state.appsScript.templateId === template.id ? 'true' : 'false');
    button.addEventListener('click', () => selectAppsScriptTemplate(template.id));
    container.append(button);
  }
}

function selectAppsScriptTemplate(id) {
  state.appsScript.templateId = getAppsScriptTemplate(id).id;
  fillAppsScriptTemplates();
  refreshAppsScriptView();
  revealResult($('apps-script-code'));
}

function readAppsScriptInputs() {
  const inputs = {};
  for (const field of APPS_SCRIPT_FIELD_IDS) {
    const node = $(APPS_SCRIPT_FIELD_INPUTS[field]);
    inputs[field] = node ? node.value : '';
  }
  return inputs;
}

function applyAppsScriptDefaults(lang, { overwrite = false, previousLang = null } = {}) {
  const nextDefaults = getAppsScriptDefaults(lang);
  const previousDefaults = previousLang ? getAppsScriptDefaults(previousLang) : null;
  for (const field of APPS_SCRIPT_FIELD_IDS) {
    const node = $(APPS_SCRIPT_FIELD_INPUTS[field]);
    if (!node) continue;
    if (overwrite || !node.value.trim()) {
      node.value = nextDefaults[field];
      continue;
    }
    if (previousDefaults && node.value === previousDefaults[field]) {
      node.value = nextDefaults[field];
    }
  }
}

function refreshAppsScriptView() {
  if (!$('apps-script-code')) return;
  const template = getAppsScriptTemplate(state.appsScript.templateId);
  for (const field of APPS_SCRIPT_FIELD_IDS) {
    const wrap = $(`apps-script-field-${field}`);
    if (wrap) wrap.classList.toggle('hidden', !template.fields.includes(field));
  }
  const result = generateAppsScript(template.id, readAppsScriptInputs(), state.lang);
  state.appsScript.result = result;
  $('apps-script-code').textContent = result.code;
  $('apps-script-checklist').replaceChildren();
  for (const step of result.checklist) {
    const item = document.createElement('li');
    item.textContent = step;
    $('apps-script-checklist').append(item);
  }
  syncResultCta();
}

const SETTLEMENT_FIELD_INPUTS = {
  sheetName: 'settlement-sheet-name',
  dateColumn: 'settlement-date-column',
  categoryColumn: 'settlement-category-column',
  amountColumn: 'settlement-amount-column',
  monthCell: 'settlement-month-cell',
  categoryCell: 'settlement-category-cell',
  grossCell: 'settlement-gross-cell',
  feePercent: 'settlement-fee-percent',
  vatPercent: 'settlement-vat-percent',
  withholdingPercent: 'settlement-withholding-percent',
  budgetCell: 'settlement-budget-cell',
  actualCell: 'settlement-actual-cell',
  watchPercent: 'settlement-watch-percent',
  dashboardSheet: 'settlement-dashboard-sheet',
  dashboardMonthColumn: 'settlement-dashboard-month-column',
  dashboardValueColumn: 'settlement-dashboard-value-column',
  currentMonthCell: 'settlement-current-month-cell',
  roundDigits: 'settlement-round-digits'
};

function fillSettlementTasks() {
  const container = $('settlement-tasks');
  if (!container) return;
  container.replaceChildren();
  for (const task of getSettlementTasks(state.lang)) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'preset-btn';
    button.dataset.settlementTask = task.id;
    button.textContent = task.label;
    button.setAttribute('aria-pressed', state.settlement.taskId === task.id ? 'true' : 'false');
    button.addEventListener('click', () => selectSettlementTask(task.id));
    container.append(button);
  }
}

function hideCopyStatuses() {
  document.querySelectorAll('.ok').forEach((node) => {
    node.classList.add('hidden');
    node.textContent = '';
  });
}

function selectSettlementTask(id) {
  state.settlement.taskId = getSettlementTask(id).id;
  hideCopyStatuses();
  fillSettlementTasks();
  refreshSettlementView();
  revealResult($('settlement-formulas'));
}

function readSettlementInputs() {
  const inputs = {};
  for (const field of SETTLEMENT_FIELD_IDS) {
    const node = $(SETTLEMENT_FIELD_INPUTS[field]);
    inputs[field] = node ? node.value : '';
  }
  inputs.vatEnabled = $('settlement-vat-enabled') ? $('settlement-vat-enabled').checked : true;
  inputs.withholdingEnabled = $('settlement-withholding-enabled')
    ? $('settlement-withholding-enabled').checked
    : state.lang === 'ko';
  return inputs;
}

function applySettlementDefaults(lang, { overwrite = false, previousLang = null } = {}) {
  const nextDefaults = getSettlementDefaults(lang);
  const previousDefaults = previousLang ? getSettlementDefaults(previousLang) : null;
  for (const field of SETTLEMENT_FIELD_IDS) {
    const node = $(SETTLEMENT_FIELD_INPUTS[field]);
    if (!node) continue;
    if (overwrite || !node.value.trim()) {
      node.value = nextDefaults[field];
      continue;
    }
    if (previousDefaults && node.value === previousDefaults[field]) {
      node.value = nextDefaults[field];
    }
  }
  const vatToggle = $('settlement-vat-enabled');
  const withholdingToggle = $('settlement-withholding-enabled');
  if (vatToggle && (overwrite || (previousDefaults && vatToggle.checked === previousDefaults.vatEnabled))) {
    vatToggle.checked = nextDefaults.vatEnabled;
  }
  if (
    withholdingToggle &&
    (overwrite || (previousDefaults && withholdingToggle.checked === previousDefaults.withholdingEnabled))
  ) {
    withholdingToggle.checked = nextDefaults.withholdingEnabled;
  }
}

function refreshSettlementView() {
  if (!$('settlement-formulas')) return;
  const task = getSettlementTask(state.settlement.taskId);
  for (const field of SETTLEMENT_FIELD_IDS) {
    const wrap = $(`settlement-field-${field}`);
    if (wrap) wrap.classList.toggle('hidden', !task.fields.includes(field));
  }
  const result = generateSettlementFormulas(task.id, readSettlementInputs(), state.lang);
  state.settlement.result = result;
  $('settlement-formulas').replaceChildren();
  for (const item of result.formulas) {
    const card = document.createElement('div');
    card.className = 'fix-card';
    const label = document.createElement('span');
    label.className = 'stat-label';
    label.textContent = item.label;
    const pre = document.createElement('pre');
    pre.textContent = item.formula;
    const explanation = document.createElement('p');
    explanation.className = 'lead';
    explanation.textContent = item.explanation;
    card.append(label, pre, explanation);
    $('settlement-formulas').append(card);
  }
  $('settlement-checklist').replaceChildren();
  for (const step of result.checklist) {
    const item = document.createElement('li');
    item.textContent = step;
    $('settlement-checklist').append(item);
  }
  syncResultCta();
}

async function copyText(text, statusNode) {
  try {
    await navigator.clipboard.writeText(text);
    statusNode.textContent = t('copied');
    statusNode.classList.remove('hidden');
    announce(t('copied'));
  } catch {
    statusNode.textContent = t('copyFailed');
    statusNode.classList.remove('hidden');
    announce(t('copyFailed'), { assertive: true });
  }
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function downloadText(text, filename, type) {
  downloadBlob(new Blob([text], { type }), filename);
}

function bindDropzone(zone, onBytes) {
  zone.addEventListener('dragover', (event) => {
    event.preventDefault();
    zone.classList.add('drag');
  });
  zone.addEventListener('dragleave', () => zone.classList.remove('drag'));
  zone.addEventListener('drop', async (event) => {
    event.preventDefault();
    zone.classList.remove('drag');
    const file = event.dataTransfer.files && event.dataTransfer.files[0];
    if (file) await onBytes(file);
  });
}

function bindUi() {
  $('lang-toggle').addEventListener('click', () => {
    const previous = state.lang;
    state.lang = state.lang === 'ko' ? 'en' : 'ko';
    localStorage.setItem('sheetfix-lang', state.lang);
    const url = new URL(window.location.href);
    url.searchParams.set('lang', state.lang);
    history.replaceState({}, '', url);
    if ($('cleaner-input').value === getCleanerSample(previous)) {
      $('cleaner-input').value = getCleanerSample(state.lang);
    }
    if ($('converter-input').value === getConverterSample(previous)) {
      $('converter-input').value = getConverterSample(state.lang);
    }
    if (state.formula.presetId && $('formula-input').value === getFormulaPreset(previous, state.formula.presetId)) {
      $('formula-input').value = getFormulaPreset(state.lang, state.formula.presetId);
    }
    if (state.encoding.fileName === getEncodingSample(previous).fileName) {
      const sample = getEncodingSample(state.lang);
      loadEncodingBytes(sample.bytes, sample.fileName);
    }
    applyAppsScriptDefaults(state.lang, { previousLang: previous });
    applySettlementDefaults(state.lang, { previousLang: previous });
    hideCopyStatuses();
    applyI18n();
    announce(STRINGS[state.lang].langChanged);
  });

  $('tab-encoding').addEventListener('click', () => setTab('encoding'));
  $('tab-cleaner').addEventListener('click', () => setTab('cleaner'));
  $('tab-converter').addEventListener('click', () => setTab('converter'));
  $('tab-formula').addEventListener('click', () => setTab('formula'));
  $('tab-apps-script').addEventListener('click', () => setTab('apps-script'));
  $('tab-settlement').addEventListener('click', () => setTab('settlement'));

  document.querySelectorAll('[data-jump-tab]').forEach((button) => {
    button.addEventListener('click', () => jumpToTool(button.getAttribute('data-jump-tab')));
  });

  $('encoding-file').addEventListener('change', async (event) => {
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    try {
      $('encoding-error').classList.add('hidden');
      loadEncodingBytes(await readFileBytes(file), file.name);
    } catch (error) {
      $('encoding-error').textContent = error.message || t('readError');
      $('encoding-error').classList.remove('hidden');
      announce($('encoding-error').textContent, { assertive: true });
    }
  });

  bindDropzone($('encoding-drop'), async (file) => {
    try {
      $('encoding-error').classList.add('hidden');
      loadEncodingBytes(await readFileBytes(file), file.name);
    } catch (error) {
      $('encoding-error').textContent = error.message || t('readError');
      $('encoding-error').classList.remove('hidden');
      announce($('encoding-error').textContent, { assertive: true });
    }
  });

  $('try-example').addEventListener('click', runCurrentExample);
  $('hero-open-file').addEventListener('click', () => {
    setTab('encoding');
    $('encoding-file').click();
  });

  $('encoding-select').addEventListener('change', () => {
    state.encoding.encodingId = $('encoding-select').value;
    refreshEncodingView();
  });

  $('encoding-download-bom').addEventListener('click', () => {
    if (!state.encoding.text) return;
    downloadBlob(bytesToCsvBlob(serializeCsv(state.encoding.rows, ',', { newline: '\r\n' }), { bom: true }), withSuffix(state.encoding.fileName, '-utf8-bom.csv'));
  });

  $('encoding-download-utf8').addEventListener('click', () => {
    if (!state.encoding.text) return;
    downloadBlob(bytesToCsvBlob(serializeCsv(state.encoding.rows, ',', { newline: '\r\n' }), { bom: false }), withSuffix(state.encoding.fileName, '-utf8.csv'));
  });

  $('encoding-copy-tsv').addEventListener('click', () => {
    if (!state.encoding.rows.length) return;
    copyText(serializeTsv(state.encoding.rows), $('encoding-copy-status'));
  });

  $('cleaner-input').addEventListener('input', refreshCleanerView);
  for (const id of ['toggle-trim', 'toggle-blank', 'toggle-dedupe', 'toggle-dates', 'toggle-currency']) {
    $(id).addEventListener('change', refreshCleanerView);
  }


  $('cleaner-file').addEventListener('change', async (event) => {
    const file = event.target.files && event.target.files[0];
    if (file) await loadDecodedFileInto(file, $('cleaner-input'), refreshCleanerView, $('cleaner-error'));
  });

  bindDropzone($('cleaner-drop'), async (file) => {
    await loadDecodedFileInto(file, $('cleaner-input'), refreshCleanerView, $('cleaner-error'));
  });

  $('cleaner-copy-tsv').addEventListener('click', () => {
    if (!state.cleaner.result) return;
    copyText(state.cleaner.result.tsv, $('cleaner-copy-status'));
  });

  $('cleaner-download-bom').addEventListener('click', () => {
    if (!state.cleaner.result) return;
    downloadBlob(bytesToCsvBlob(state.cleaner.result.csv, { bom: true }), 'sheetfix-cleaned-utf8-bom.csv');
  });

  for (const id of [
    'converter-input',
    'converter-input-format',
    'converter-output-format',
    'converter-delimiter',
    'converter-header',
    'converter-pretty'
  ]) {
    $(id).addEventListener(id === 'converter-input' ? 'input' : 'change', refreshConverterView);
  }


  $('converter-copy').addEventListener('click', () => {
    if (!state.converter.result || !state.converter.result.ok) return;
    copyText(state.converter.result.output, $('converter-copy-status'));
  });

  $('formula-input').addEventListener('input', () => {
    state.formula.presetId = null;
    fillFormulaPresets();
    refreshFormulaView();
  });
  $('formula-error-type').addEventListener('change', refreshFormulaView);
  $('formula-copy').addEventListener('click', () => {
    const formula = state.formula.result && state.formula.result.fixes[0] && state.formula.result.fixes[0].formula;
    if (!formula) return;
    copyText(formula, $('formula-copy-status'));
  });

  for (const field of APPS_SCRIPT_FIELD_IDS) {
    const node = $(APPS_SCRIPT_FIELD_INPUTS[field]);
    if (node) node.addEventListener('input', refreshAppsScriptView);
  }
  $('apps-script-copy').addEventListener('click', () => {
    if (!state.appsScript.result) return;
    copyText(state.appsScript.result.code, $('apps-script-copy-status'));
  });
  $('apps-script-download').addEventListener('click', () => {
    if (!state.appsScript.result) return;
    downloadText(state.appsScript.result.code, state.appsScript.result.filename, 'text/plain;charset=utf-8');
  });

  for (const field of SETTLEMENT_FIELD_IDS) {
    const node = $(SETTLEMENT_FIELD_INPUTS[field]);
    if (node) node.addEventListener('input', refreshSettlementView);
  }
  $('settlement-vat-enabled').addEventListener('change', refreshSettlementView);
  $('settlement-withholding-enabled').addEventListener('change', refreshSettlementView);
  $('settlement-copy').addEventListener('click', () => {
    if (!state.settlement.result) return;
    copyText(state.settlement.result.copyText, $('settlement-copy-status'));
  });

  $('converter-download').addEventListener('click', () => {
    if (!state.converter.result || !state.converter.result.ok) return;
    const format = $('converter-output-format').value;
    const ext = format === 'json' ? 'json' : format === 'tsv' ? 'tsv' : 'csv';
    const type = format === 'json' ? 'application/json;charset=utf-8' : 'text/plain;charset=utf-8';
    if (format === 'csv') {
      downloadBlob(bytesToCsvBlob(state.converter.result.output, { bom: true }), `sheetfix-converted.${ext}`);
    } else {
      downloadText(state.converter.result.output, `sheetfix-converted.${ext}`, type);
    }
  });
}

async function loadDecodedFileInto(file, textarea, refresh, errorNode) {
  try {
    errorNode.classList.add('hidden');
    const bytes = await readFileBytes(file);
    const detected = detectEncoding(bytes);
    textarea.value = detected.text;
    refresh();
  } catch (error) {
    errorNode.textContent = error.message || t('readError');
    errorNode.classList.remove('hidden');
    announce(errorNode.textContent, { assertive: true });
  }
}

function withSuffix(fileName, suffix) {
  return fileName.replace(/\.(csv|txt)$/i, '') + suffix;
}

function init() {
  state.lang = detectInitialLang();
  bindUi();
  applyAppsScriptDefaults(state.lang, { overwrite: true });
  applySettlementDefaults(state.lang, { overwrite: true });
  applyI18n();
  const initialTab = detectInitialTab();
  if (initialTab) jumpToTool(initialTab);
  window.addEventListener('resize', () => {
    syncTabOverflow();
    placeResultCta();
  });
  const tabs = document.querySelector('.tabs');
  if (tabs) tabs.addEventListener('scroll', syncTabOverflow, { passive: true });
}

init();
