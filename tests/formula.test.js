import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { analyzeFormula, getFormulaPreset, getFormulaPresets } from '../src/lib/formula.js';

describe('formula and QUERY fixer', () => {
  it('returns an empty result for blank input', () => {
    const result = analyzeFormula('   ', { lang: 'en' });
    assert.equal(result.empty, true);
    assert.equal(result.fixes.length, 0);
  });

  it('fixes VLOOKUP #N/A caused by spaces and CHAR(160)', () => {
    const result = analyzeFormula(getFormulaPreset('en', 'vlookup-nbsp'), {
      errorType: '#N/A',
      lang: 'en'
    });
    assert.equal(result.detectedType, '#N/A');
    assert.equal(result.causes.some((item) => item.id === 'na-space'), true);
    assert.match(result.fixes[0].formula, /TRIM\(SUBSTITUTE\(/);
    assert.match(result.fixes[0].formula, /CHAR\(160\)/);
    assert.match(result.fixes[0].formula, /IFERROR\(/);
    assert.match(result.fixes[0].formula, /Not Found/);
    assert.equal(result.checklist.length, 3);
  });

  it('explains case mismatch and missing lookup keys', () => {
    const mismatch = analyzeFormula(getFormulaPreset('en', 'vlookup-case'), { errorType: '#N/A', lang: 'en' });
    assert.equal(mismatch.causes.some((item) => item.id === 'na-case'), true);

    const missing = analyzeFormula(getFormulaPreset('ko', 'vlookup-missing'), { errorType: '#N/A', lang: 'ko' });
    assert.equal(missing.causes.some((item) => item.id === 'na-missing'), true);
    assert.match(missing.causes.find((item) => item.id === 'na-missing').text, /원본 표/);
    assert.match(missing.fixes[0].formula, /없음/);
  });

  it('rewrites currency text arithmetic that returns #VALUE!', () => {
    const result = analyzeFormula(getFormulaPreset('en', 'value-currency'), {
      errorType: '#VALUE!',
      lang: 'en'
    });
    assert.equal(result.detectedType, '#VALUE!');
    assert.equal(result.causes.some((item) => item.id === 'value-text'), true);
    assert.match(result.fixes[0].formula, /VALUE\(SUBSTITUTE/);
    assert.match(result.fixes[0].formula, /\$/);
    assert.match(result.fixes[0].formula, /IFERROR/);
  });

  it('guards #DIV/0! and repairs #NAME? typos', () => {
    const div = analyzeFormula(getFormulaPreset('en', 'div-zero'), { errorType: '#DIV/0!', lang: 'en' });
    assert.equal(div.detectedType, '#DIV/0!');
    assert.match(div.fixes[0].formula, /E2=0/);

    const name = analyzeFormula(getFormulaPreset('en', 'name-typo'), { errorType: '#NAME?', lang: 'en' });
    assert.equal(name.causes.some((item) => item.id === 'name-typo'), true);
    assert.equal(name.fixes[0].formula, '=VLOOKUP(A2, B:C, 2, FALSE)');
  });

  it('repairs a deleted #REF! lookup range', () => {
    const result = analyzeFormula(getFormulaPreset('en', 'ref-deleted'), { errorType: '#REF!', lang: 'en' });
    assert.equal(result.detectedType, '#REF!');
    assert.equal(result.causes.some((item) => item.id === 'ref-deleted'), true);
    assert.equal(result.fixes[0].formula.includes('#REF!'), false);
    assert.match(result.fixes[0].formula, /VLOOKUP/);
  });

  it('rewrites QUERY Col1 references to sheet column letters', () => {
    const result = analyzeFormula(getFormulaPreset('en', 'query-col1'), { errorType: 'QUERY', lang: 'en' });
    assert.equal(result.detectedType, 'QUERY');
    assert.equal(result.causes.some((item) => item.id === 'query-col'), true);
    assert.equal(result.fixes[0].formula, `=QUERY(A1:D20, "SELECT * WHERE A = 'Sales'")`);
  });

  it('quotes QUERY string literals and repairs DATE syntax', () => {
    const unquoted = analyzeFormula(getFormulaPreset('en', 'query-unquoted'), { errorType: 'QUERY', lang: 'en' });
    assert.equal(unquoted.fixes[0].formula, `=QUERY(A1:D20, "SELECT * WHERE B = 'Sales'")`);

    const dated = analyzeFormula(getFormulaPreset('ko', 'query-date'), { errorType: 'QUERY', lang: 'ko' });
    assert.equal(dated.fixes[0].formula, `=QUERY(A1:D20, "SELECT * WHERE C = date '2026-01-05'")`);
    assert.equal(dated.causes.some((item) => item.id === 'query-date'), true);
    assert.match(dated.causes.find((item) => item.id === 'query-date').text, /YYYY-MM-DD/);
  });

  it('adds GROUP BY when QUERY mixes a column with SUM', () => {
    const result = analyzeFormula(getFormulaPreset('en', 'query-groupby'), { errorType: 'auto', lang: 'en' });
    assert.equal(result.detectedType, 'QUERY');
    assert.equal(result.fixes[0].formula, `=QUERY(A1:C20, "SELECT A, SUM(C) group by A")`);
    assert.equal(result.causes.some((item) => item.id === 'query-group'), true);
  });

  it('auto-detects QUERY and VLOOKUP errors from the pasted text', () => {
    const query = analyzeFormula(`=QUERY(A1:D20, "SELECT * WHERE Col1 = Sales")`, { lang: 'en' });
    assert.equal(query.detectedType, 'QUERY');
    assert.match(query.fixes[0].formula, /WHERE A = 'Sales'/);

    const lookup = analyzeFormula('=VLOOKUP(A2, B:C, 2, FALSE)\n#N/A', { lang: 'en' });
    assert.equal(lookup.detectedType, '#N/A');
  });

  it('exposes bilingual preset labels without trailing periods', () => {
    for (const lang of ['ko', 'en']) {
      for (const preset of getFormulaPresets(lang)) {
        assert.equal(preset.label.endsWith('.'), false, preset.label);
        assert.ok(preset.formula.startsWith('='));
      }
    }
    assert.equal(getFormulaPresets('ko').length, getFormulaPresets('en').length);
  });
});
