import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  generateSettlementFormulas,
  getSettlementDefaults,
  getSettlementTasks,
  normalizeColumnRange,
  quoteSheetName,
  resolveSettlementInputs
} from '../src/lib/settlement.js';

describe('settlement and budget formula generator', () => {
  it('exposes four bilingual tasks without trailing periods', () => {
    for (const lang of ['ko', 'en']) {
      const tasks = getSettlementTasks(lang);
      assert.equal(tasks.length, 4);
      for (const task of tasks) {
        assert.equal(task.label.endsWith('.'), false, task.label);
        assert.ok(task.fields.length > 0);
      }
    }
    assert.equal(getSettlementTasks('ko')[0].label, '월별 매출·비용 합계');
    assert.equal(getSettlementTasks('en')[0].label, 'Monthly Revenue / Cost Rollup');
    assert.equal(getSettlementTasks('ko')[3].label, '전월 대비 증감률');
    assert.equal(getSettlementTasks('en')[1].label, 'Platform Fee & Net Settlement');
  });

  it('quotes custom sheet names and normalizes column ranges', () => {
    assert.equal(quoteSheetName('Ledger'), 'Ledger');
    assert.equal(quoteSheetName('Ops Ledger'), "'Ops Ledger'");
    assert.equal(quoteSheetName("O'Brien"), "'O''Brien'");
    assert.equal(quoteSheetName('원장'), "'원장'");
    assert.equal(normalizeColumnRange('e'), 'E:E');
    assert.equal(normalizeColumnRange('B:B'), 'B:B');
    assert.equal(normalizeColumnRange('nope', 'A:A'), 'A:A');
  });

  it('builds a SUMIFS monthly rollup with custom sheet and columns', () => {
    const result = generateSettlementFormulas(
      'rollup',
      {
        sheetName: 'Ops Ledger',
        dateColumn: 'A',
        categoryColumn: 'C:C',
        amountColumn: 'E:E',
        monthCell: '$B$1',
        categoryCell: '$C$1'
      },
      'en'
    );
    assert.equal(result.formulas.length, 1);
    assert.match(result.formulas[0].formula, /^=SUMIFS\(/);
    assert.match(result.formulas[0].formula, /'Ops Ledger'!E:E/);
    assert.match(result.formulas[0].formula, /'Ops Ledger'!A:A/);
    assert.match(result.formulas[0].formula, /'Ops Ledger'!C:C/);
    assert.match(result.formulas[0].formula, /EOMONTH\(\$B\$1,0\)/);
    assert.match(result.formulas[0].formula, /\$C\$1/);
    assert.equal(result.checklist.length, 3);
  });

  it('uses Korean default sheet names in rollup mode', () => {
    const result = generateSettlementFormulas('rollup', {}, 'ko');
    assert.match(result.formulas[0].formula, /'원장'!E:E/);
    assert.match(result.formulas[0].explanation, /SUMIFS/);
  });

  it('includes VAT and Korean withholding when both toggles are on', () => {
    const result = generateSettlementFormulas(
      'settlement',
      {
        grossCell: 'B2',
        feePercent: '3.5',
        vatPercent: '10',
        withholdingPercent: '3.3',
        roundDigits: '0',
        vatEnabled: true,
        withholdingEnabled: true
      },
      'ko'
    );
    const formulas = result.formulas.map((item) => item.formula).join('\n');
    assert.match(formulas, /ROUND\(B2\*0\.035,0\)/);
    assert.match(formulas, /ROUND\(B2\*0\.1,0\)/);
    assert.match(formulas, /ROUND\(B2\*0\.033,0\)/);
    assert.match(formulas, /실지급|B2-ROUND/);
    assert.equal(result.formulas.some((item) => item.id === 'vat'), true);
    assert.equal(result.formulas.some((item) => item.id === 'withholding'), true);
    assert.equal(result.formulas.at(-1).id, 'net');
  });

  it('omits VAT and withholding formulas when the toggles are off', () => {
    const result = generateSettlementFormulas(
      'settlement',
      {
        grossCell: 'D4',
        feePercent: '2.9',
        vatPercent: '8.25',
        withholdingPercent: '3.3',
        roundDigits: '2',
        vatEnabled: false,
        withholdingEnabled: false
      },
      'en'
    );
    const ids = result.formulas.map((item) => item.id);
    assert.deepEqual(ids, ['fee', 'net']);
    assert.match(result.formulas[0].formula, /ROUND\(D4\*0\.029,2\)/);
    assert.equal(result.copyText.includes('0.0825'), false);
    assert.equal(result.copyText.includes('0.033'), false);
  });

  it('defaults Korean mode to VAT and withholding on, English withholding off', () => {
    const ko = resolveSettlementInputs({}, 'ko');
    const en = resolveSettlementInputs({}, 'en');
    assert.equal(ko.vatEnabled, true);
    assert.equal(ko.withholdingEnabled, true);
    assert.equal(ko.roundDigits, 0);
    assert.equal(en.vatEnabled, true);
    assert.equal(en.withholdingEnabled, false);
    assert.equal(en.roundDigits, 2);
    assert.equal(getSettlementDefaults('ko').sheetName, '원장');
    assert.equal(getSettlementDefaults('en').sheetName, 'Ledger');
  });

  it('builds bilingual budget status flags and IFERROR variance', () => {
    const en = generateSettlementFormulas(
      'budget',
      { budgetCell: 'B2', actualCell: 'C2', watchPercent: '90' },
      'en'
    );
    const ko = generateSettlementFormulas(
      'budget',
      { budgetCell: 'B2', actualCell: 'C2', watchPercent: '85' },
      'ko'
    );
    assert.match(en.formulas[1].formula, /IFERROR\(\(C2-B2\)\/B2,0\)/);
    assert.match(en.formulas[2].formula, /OVER BUDGET/);
    assert.match(en.formulas[2].formula, /WATCH/);
    assert.match(en.formulas[2].formula, /"OK"/);
    assert.match(ko.formulas[2].formula, /예산 초과/);
    assert.match(ko.formulas[2].formula, /주의/);
    assert.match(ko.formulas[2].formula, /정상/);
    assert.match(ko.formulas[2].formula, /0\.85/);
  });

  it('builds an IFERROR-safe month-over-month INDEX MATCH formula', () => {
    const result = generateSettlementFormulas(
      'mom',
      {
        dashboardSheet: 'KPI Board',
        dashboardMonthColumn: 'A:A',
        dashboardValueColumn: 'B:B',
        currentMonthCell: '$A2'
      },
      'en'
    );
    assert.match(result.formulas[0].formula, /^=IFERROR\(/);
    assert.match(result.formulas[0].formula, /INDEX\('KPI Board'!B:B,MATCH\(EOMONTH\(\$A2,0\),'KPI Board'!A:A,0\)\)/);
    assert.match(result.formulas[0].formula, /EOMONTH\(\$A2,-1\)/);
  });
});
