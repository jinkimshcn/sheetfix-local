export const SETTLEMENT_TASK_IDS = ['rollup', 'settlement', 'budget', 'mom'];

export const SETTLEMENT_FIELD_IDS = [
  'sheetName',
  'dateColumn',
  'categoryColumn',
  'amountColumn',
  'monthCell',
  'categoryCell',
  'grossCell',
  'feePercent',
  'vatPercent',
  'withholdingPercent',
  'budgetCell',
  'actualCell',
  'watchPercent',
  'dashboardSheet',
  'dashboardMonthColumn',
  'dashboardValueColumn',
  'currentMonthCell',
  'roundDigits'
];

const TASKS = [
  {
    id: 'rollup',
    fields: ['sheetName', 'dateColumn', 'categoryColumn', 'amountColumn', 'monthCell', 'categoryCell'],
    ko: { label: '월별 매출·비용 합계' },
    en: { label: 'Monthly Revenue / Cost Rollup' }
  },
  {
    id: 'settlement',
    fields: ['grossCell', 'feePercent', 'vatPercent', 'withholdingPercent', 'roundDigits'],
    ko: { label: '플랫폼 수수료·실지급 정산' },
    en: { label: 'Platform Fee & Net Settlement' }
  },
  {
    id: 'budget',
    fields: ['budgetCell', 'actualCell', 'watchPercent'],
    ko: { label: '예산 대비 실적·상태 표시' },
    en: { label: 'Budget vs Actual Variance' }
  },
  {
    id: 'mom',
    fields: ['dashboardSheet', 'dashboardMonthColumn', 'dashboardValueColumn', 'currentMonthCell'],
    ko: { label: '전월 대비 증감률' },
    en: { label: 'Month-over-Month Growth %' }
  }
];

const DEFAULTS = {
  ko: {
    sheetName: '원장',
    dateColumn: 'A:A',
    categoryColumn: 'B:B',
    amountColumn: 'E:E',
    monthCell: '$B$1',
    categoryCell: '$C$1',
    grossCell: 'B2',
    feePercent: '3.5',
    vatPercent: '10',
    withholdingPercent: '3.3',
    budgetCell: 'B2',
    actualCell: 'C2',
    watchPercent: '90',
    dashboardSheet: '대시보드',
    dashboardMonthColumn: 'A:A',
    dashboardValueColumn: 'B:B',
    currentMonthCell: '$A2',
    roundDigits: '0',
    vatEnabled: true,
    withholdingEnabled: true
  },
  en: {
    sheetName: 'Ledger',
    dateColumn: 'A:A',
    categoryColumn: 'B:B',
    amountColumn: 'E:E',
    monthCell: '$B$1',
    categoryCell: '$C$1',
    grossCell: 'B2',
    feePercent: '3.5',
    vatPercent: '10',
    withholdingPercent: '3.3',
    budgetCell: 'B2',
    actualCell: 'C2',
    watchPercent: '90',
    dashboardSheet: 'Dashboard',
    dashboardMonthColumn: 'A:A',
    dashboardValueColumn: 'B:B',
    currentMonthCell: '$A2',
    roundDigits: '2',
    vatEnabled: true,
    withholdingEnabled: false
  }
};

function copy(lang, ko, en) {
  return lang === 'ko' ? ko : en;
}

function defaultsFor(lang) {
  return { ...(DEFAULTS[lang] || DEFAULTS.en) };
}

export function getSettlementDefaults(lang = 'en') {
  return defaultsFor(lang);
}

export function getSettlementTasks(lang = 'en') {
  return TASKS.map((task) => ({
    id: task.id,
    fields: [...task.fields],
    label: (task[lang] || task.en).label
  }));
}

export function getSettlementTask(id) {
  return TASKS.find((task) => task.id === id) || TASKS[0];
}

export function quoteSheetName(name, fallback = 'Ledger') {
  const trimmed = String(name ?? '').trim() || fallback;
  if (/^[A-Za-z0-9_]+$/.test(trimmed) && !/^\d/.test(trimmed)) return trimmed;
  return `'${trimmed.replace(/'/g, "''")}'`;
}

export function normalizeColumnRange(value, fallback = 'A:A') {
  const raw = String(value ?? '').trim().toUpperCase().replace(/\$/g, '');
  if (/^[A-Z]{1,3}:[A-Z]{1,3}$/.test(raw)) return raw;
  if (/^[A-Z]{1,3}$/.test(raw)) return `${raw}:${raw}`;
  return fallback;
}

export function normalizeCellRef(value, fallback = 'B2') {
  const raw = String(value ?? '').trim().toUpperCase().replace(/\s+/g, '');
  if (/^\$?[A-Z]{1,3}\$?[1-9][0-9]{0,6}$/.test(raw)) return raw;
  return fallback;
}

export function parsePercent(value, fallback) {
  const numeric = Number(String(value ?? '').replace('%', '').trim());
  if (!Number.isFinite(numeric)) return fallback;
  return numeric;
}

export function percentLiteral(percent) {
  const ratio = Number(percent) / 100;
  if (!Number.isFinite(ratio)) return '0';
  return String(Number(ratio.toFixed(6)));
}

export function parseRoundDigits(value, fallback = 2) {
  const numeric = Number(String(value ?? '').trim());
  if (!Number.isInteger(numeric) || numeric < 0 || numeric > 6) return fallback;
  return numeric;
}

function sheetColumn(sheetName, column, fallbackSheet) {
  return `${quoteSheetName(sheetName, fallbackSheet)}!${column}`;
}

function truthyFlag(value, fallback) {
  if (value === true || value === false) return value;
  if (value === 'true' || value === 'on' || value === '1') return true;
  if (value === 'false' || value === 'off' || value === '0') return false;
  return fallback;
}

export function resolveSettlementInputs(inputs = {}, lang = 'en') {
  const defaults = defaultsFor(lang);
  const resolved = { ...defaults };
  for (const field of SETTLEMENT_FIELD_IDS) {
    if (inputs[field] !== undefined && String(inputs[field]).trim() !== '') {
      resolved[field] = String(inputs[field]).trim();
    }
  }
  resolved.vatEnabled = truthyFlag(inputs.vatEnabled, defaults.vatEnabled);
  resolved.withholdingEnabled = truthyFlag(inputs.withholdingEnabled, defaults.withholdingEnabled);
  resolved.dateColumn = normalizeColumnRange(resolved.dateColumn, defaults.dateColumn);
  resolved.categoryColumn = normalizeColumnRange(resolved.categoryColumn, defaults.categoryColumn);
  resolved.amountColumn = normalizeColumnRange(resolved.amountColumn, defaults.amountColumn);
  resolved.dashboardMonthColumn = normalizeColumnRange(resolved.dashboardMonthColumn, defaults.dashboardMonthColumn);
  resolved.dashboardValueColumn = normalizeColumnRange(resolved.dashboardValueColumn, defaults.dashboardValueColumn);
  resolved.monthCell = normalizeCellRef(resolved.monthCell, defaults.monthCell);
  resolved.categoryCell = normalizeCellRef(resolved.categoryCell, defaults.categoryCell);
  resolved.grossCell = normalizeCellRef(resolved.grossCell, defaults.grossCell);
  resolved.budgetCell = normalizeCellRef(resolved.budgetCell, defaults.budgetCell);
  resolved.actualCell = normalizeCellRef(resolved.actualCell, defaults.actualCell);
  resolved.currentMonthCell = normalizeCellRef(resolved.currentMonthCell, defaults.currentMonthCell);
  resolved.feePercent = parsePercent(resolved.feePercent, parsePercent(defaults.feePercent, 3.5));
  resolved.vatPercent = parsePercent(resolved.vatPercent, parsePercent(defaults.vatPercent, 10));
  resolved.withholdingPercent = parsePercent(resolved.withholdingPercent, parsePercent(defaults.withholdingPercent, 3.3));
  resolved.watchPercent = parsePercent(resolved.watchPercent, parsePercent(defaults.watchPercent, 90));
  resolved.roundDigits = parseRoundDigits(resolved.roundDigits, parseRoundDigits(defaults.roundDigits, lang === 'ko' ? 0 : 2));
  return resolved;
}

function rollupFormulas(inputs, lang) {
  const fallbackSheet = lang === 'ko' ? '원장' : 'Ledger';
  const amount = sheetColumn(inputs.sheetName, inputs.amountColumn, fallbackSheet);
  const dates = sheetColumn(inputs.sheetName, inputs.dateColumn, fallbackSheet);
  const category = sheetColumn(inputs.sheetName, inputs.categoryColumn, fallbackSheet);
  const monthStart = `DATE(YEAR(${inputs.monthCell}),MONTH(${inputs.monthCell}),1)`;
  const monthEnd = `EOMONTH(${inputs.monthCell},0)`;
  const formula = `=SUMIFS(${amount},${dates},">="&${monthStart},${dates},"<="&${monthEnd},${category},${inputs.categoryCell})`;
  return [
    {
      id: 'rollup',
      label: copy(lang, '월 + 카테고리 합계', 'Month + category rollup'),
      formula,
      explanation: copy(
        lang,
        `${inputs.sheetName} 시트에서 ${inputs.monthCell}이 속한 달의 ${inputs.dateColumn} 날짜와 ${inputs.categoryCell} 카테고리가 같은 ${inputs.amountColumn} 금액을 SUMIFS로 더합니다. EOMONTH로 말일을 잡아 월 경계를 고정합니다`,
        `Adds ${inputs.amountColumn} on ${inputs.sheetName} when ${inputs.dateColumn} falls in the month of ${inputs.monthCell} and ${inputs.categoryColumn} matches ${inputs.categoryCell}. EOMONTH locks the month-end boundary`
      )
    }
  ];
}

function settlementFormulas(inputs, lang) {
  const digits = inputs.roundDigits;
  const gross = inputs.grossCell;
  const feeRate = percentLiteral(inputs.feePercent);
  const vatRate = percentLiteral(inputs.vatPercent);
  const withholdRate = percentLiteral(inputs.withholdingPercent);
  const fee = `ROUND(${gross}*${feeRate},${digits})`;
  const vat = `ROUND(${gross}*${vatRate},${digits})`;
  const withhold = `ROUND(${gross}*${withholdRate},${digits})`;
  const parts = [gross, fee];
  if (inputs.vatEnabled) parts.push(vat);
  if (inputs.withholdingEnabled) parts.push(withhold);
  const net = `=ROUND(${parts[0]}-${parts.slice(1).join('-')},${digits})`;

  const formulas = [
    {
      id: 'fee',
      label: copy(lang, '플랫폼 수수료', 'Platform fee'),
      formula: `=${fee}`,
      explanation: copy(
        lang,
        `${gross} 총액에 수수료 ${inputs.feePercent}%를 곱한 뒤 ROUND로 반올림합니다`,
        `Multiplies gross ${gross} by the ${inputs.feePercent}% platform fee, then rounds with ROUND`
      )
    }
  ];

  if (inputs.vatEnabled) {
    formulas.push({
      id: 'vat',
      label: copy(lang, '부가세·판매세', 'VAT / sales tax'),
      formula: `=${vat}`,
      explanation: copy(
        lang,
        `${gross}에 세율 ${inputs.vatPercent}%를 적용합니다. 한국 원화 시트는 보통 10%입니다`,
        `Applies the ${inputs.vatPercent}% VAT or sales-tax rate to ${gross}`
      )
    });
  }

  if (inputs.withholdingEnabled) {
    formulas.push({
      id: 'withholding',
      label: copy(lang, '원천세', 'Withholding tax'),
      formula: `=${withhold}`,
      explanation: copy(
        lang,
        `${gross}에 원천세 ${inputs.withholdingPercent}%를 적용합니다. 한국 사업소득은 보통 3.3%입니다`,
        `Applies the ${inputs.withholdingPercent}% withholding rate to ${gross}. Korean business-income withholding is typically 3.3%`
      )
    });
  }

  formulas.push({
    id: 'net',
    label: copy(lang, '실지급 정산액', 'Net settlement'),
    formula: net,
    explanation: copy(
      lang,
      `총액에서 수수료${inputs.vatEnabled ? ', 부가세' : ''}${inputs.withholdingEnabled ? ', 원천세' : ''}를 뺀 실지급액을 ROUND로 맞춥니다`,
      `Subtracts the platform fee${inputs.vatEnabled ? ', tax' : ''}${inputs.withholdingEnabled ? ', and withholding' : ''} from gross, then rounds the net payout`
    )
  });

  return formulas;
}

function budgetFormulas(inputs, lang) {
  const budget = inputs.budgetCell;
  const actual = inputs.actualCell;
  const watch = percentLiteral(inputs.watchPercent);
  const ok = copy(lang, '정상', 'OK');
  const watchLabel = copy(lang, '주의', 'WATCH');
  const over = copy(lang, '예산 초과', 'OVER BUDGET');
  return [
    {
      id: 'variance',
      label: copy(lang, '차이 금액', 'Variance amount'),
      formula: `=${actual}-${budget}`,
      explanation: copy(
        lang,
        `${actual} 실적에서 ${budget} 예산을 빼 초과면 양수, 절감이면 음수가 됩니다`,
        `Subtracts budget ${budget} from actual ${actual}. A positive result means spend ran over budget`
      )
    },
    {
      id: 'variance-pct',
      label: copy(lang, '차이율', 'Variance %'),
      formula: `=IFERROR((${actual}-${budget})/${budget},0)`,
      explanation: copy(
        lang,
        `예산이 0이거나 비어 있으면 IFERROR가 0을 돌려 #DIV/0!를 막습니다`,
        `IFERROR returns 0 when the budget is blank or zero, so the sheet never shows #DIV/0!`
      )
    },
    {
      id: 'status',
      label: copy(lang, '상태 표시', 'Status flag'),
      formula: `=IF(${actual}>${budget},"${over}",IF(${actual}>=${budget}*${watch},"${watchLabel}","${ok}"))`,
      explanation: copy(
        lang,
        `실적이 예산을 넘으면 ${over}, 예산의 ${inputs.watchPercent}% 이상이면 ${watchLabel}, 그 아래면 ${ok}입니다`,
        `Shows ${over} when actual exceeds budget, ${watchLabel} at ${inputs.watchPercent}% of budget or higher, otherwise ${ok}`
      )
    }
  ];
}

function momFormulas(inputs, lang) {
  const fallbackSheet = lang === 'ko' ? '대시보드' : 'Dashboard';
  const months = sheetColumn(inputs.dashboardSheet, inputs.dashboardMonthColumn, fallbackSheet);
  const values = sheetColumn(inputs.dashboardSheet, inputs.dashboardValueColumn, fallbackSheet);
  const thisMonth = `EOMONTH(${inputs.currentMonthCell},0)`;
  const lastMonth = `EOMONTH(${inputs.currentMonthCell},-1)`;
  const thisValue = `INDEX(${values},MATCH(${thisMonth},${months},0))`;
  const lastValue = `INDEX(${values},MATCH(${lastMonth},${months},0))`;
  return [
    {
      id: 'mom',
      label: copy(lang, '전월 대비 증감률', 'Month-over-month growth %'),
      formula: `=IFERROR((${thisValue}-${lastValue})/${lastValue},0)`,
      explanation: copy(
        lang,
        `INDEX/MATCH로 이번 달과 전월 말일 값을 찾고, 전월이 0이거나 없으면 IFERROR가 0을 돌려줍니다`,
        `INDEX/MATCH finds this month-end and the prior month-end. IFERROR returns 0 when last month is missing or zero`
      )
    }
  ];
}

export function generateSettlementFormulas(taskId, inputs = {}, lang = 'en') {
  const task = getSettlementTask(taskId);
  const resolved = resolveSettlementInputs(inputs, lang);
  let formulas = [];
  if (task.id === 'rollup') formulas = rollupFormulas(resolved, lang);
  else if (task.id === 'settlement') formulas = settlementFormulas(resolved, lang);
  else if (task.id === 'budget') formulas = budgetFormulas(resolved, lang);
  else formulas = momFormulas(resolved, lang);

  const copyText = formulas.map((item) => item.formula).join('\n');
  const checklist = [
    copy(lang, '시트 이름과 열 범위가 실제 파일과 같은지 확인합니다', 'Confirm the sheet name and column ranges match the live file'),
    copy(lang, '생성한 수식을 대상 셀에 붙여 넣고 샘플 행 하나로 결과를 검산합니다', 'Paste the formula into the target cell and check one sample row'),
    copy(
      lang,
      '전체 6탭 정산 워크북이 필요하면 Pack #3 또는 올인원 번들을 확인합니다',
      'Open Pack #3 or the All-in-One Bundle when you want the complete 6-tab settlement workbook'
    )
  ];

  return {
    taskId: task.id,
    inputs: resolved,
    formulas,
    copyText,
    checklist
  };
}
