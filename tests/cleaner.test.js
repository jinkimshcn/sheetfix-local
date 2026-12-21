import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { cleanTable, cleanText, normalizeDate, stripCurrencyValue, trimCell } from '../src/lib/cleaner.js';
import { getCleanerSample } from '../src/lib/samples.js';

describe('sheet cleaner', () => {
  it('trims spaces and replaces non-breaking spaces', () => {
    assert.equal(trimCell(' 김민수\u00A0 '), '김민수');
  });

  it('normalizes messy dates to ISO YYYY-MM-DD', () => {
    assert.equal(normalizeDate('2026.01.05'), '2026-01-05');
    assert.equal(normalizeDate('2026/1/5'), '2026-01-05');
    assert.equal(normalizeDate('2026년 1월 5일'), '2026-01-05');
    assert.equal(normalizeDate('2026-01-05'), '2026-01-05');
    assert.equal(normalizeDate('2026.13.40'), null);
  });

  it('strips currency symbols and thousands separators from numeric cells', () => {
    assert.equal(stripCurrencyValue('₩3,200,000'), '3200000');
    assert.equal(stripCurrencyValue('$1,234.56'), '1234.56');
    assert.equal(stripCurrencyValue('영업'), null);
  });

  it('applies toggleable fixes and reports before/after counts', () => {
    const rows = [
      ['이름', '입사일', '급여'],
      [' 김민수\u00A0 ', '2026.01.05', '₩3,200,000'],
      ['이서연', '2026/1/5', '₩4,500,000'],
      [' 김민수 ', '2026.01.05', '₩3,200,000'],
      ['', '', ''],
      ['박지훈', '2026년 3월 12일', '₩2,800,000']
    ];

    const cleaned = cleanTable(rows, {
      trim: true,
      removeBlankRows: true,
      dedupe: true,
      normalizeDates: true,
      stripCurrency: true
    });

    assert.deepEqual(cleaned.rows, [
      ['이름', '입사일', '급여'],
      ['김민수', '2026-01-05', '3200000'],
      ['이서연', '2026-01-05', '4500000'],
      ['박지훈', '2026-03-12', '2800000']
    ]);
    assert.equal(cleaned.stats.blankRowsRemoved, 1);
    assert.equal(cleaned.stats.duplicateRowsRemoved, 1);
    assert.equal(cleaned.stats.datesNormalized, 4);
    assert.equal(cleaned.stats.currencyStripped, 4);
    assert.ok(cleaned.stats.cellsFixed > 0);
    assert.equal(cleaned.stats.rowsRemoved, 2);
  });

  it('leaves currency and dates unchanged when those toggles are off', () => {
    const result = cleanText(getCleanerSample('ko'), {
      trim: true,
      removeBlankRows: true,
      dedupe: true,
      normalizeDates: false,
      stripCurrency: false
    });
    const joined = result.rows.flat().join('|');
    assert.equal(joined.includes('2026.01.05'), true);
    assert.equal(joined.includes('₩3,200,000'), true);
    assert.equal(result.stats.blankRowsRemoved, 1);
    assert.equal(result.stats.duplicateRowsRemoved, 1);
  });
});
