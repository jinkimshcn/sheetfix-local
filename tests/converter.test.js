import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { convertText, csvToObjects, detectFormat } from '../src/lib/converter.js';

describe('CSV JSON TSV converter', () => {
  it('detects JSON, TSV, and CSV', () => {
    assert.equal(detectFormat('[{"a":1}]'), 'json');
    assert.equal(detectFormat('a\tb\n1\t2\n'), 'tsv');
    assert.equal(detectFormat('a,b\n1,2\n'), 'csv');
  });

  it('converts CSV to pretty JSON objects and back', () => {
    const csv = 'name,team\nAlice,Sales\nBob,Engineering\n';
    const toJson = convertText(csv, {
      inputFormat: 'csv',
      outputFormat: 'json',
      header: true,
      pretty: true
    });
    assert.equal(toJson.ok, true);
    assert.deepEqual(JSON.parse(toJson.output), [
      { name: 'Alice', team: 'Sales' },
      { name: 'Bob', team: 'Engineering' }
    ]);

    const back = convertText(toJson.output, {
      inputFormat: 'json',
      outputFormat: 'csv',
      header: true
    });
    assert.equal(back.ok, true);
    assert.equal(back.output, 'name,team\nAlice,Sales\nBob,Engineering');
  });

  it('supports minified JSON, TSV output, and headerless CSV', () => {
    const csv = 'Alice,Sales\nBob,Engineering\n';
    const json = convertText(csv, {
      inputFormat: 'csv',
      outputFormat: 'json',
      header: false,
      pretty: false
    });
    assert.equal(json.output.includes('\n'), false);
    assert.deepEqual(JSON.parse(json.output), [
      { column1: 'Alice', column2: 'Sales' },
      { column1: 'Bob', column2: 'Engineering' }
    ]);

    const tsv = convertText('name,team\nAlice,Sales\n', {
      inputFormat: 'csv',
      outputFormat: 'tsv',
      header: true
    });
    assert.equal(tsv.output, 'name\tteam\nAlice\tSales');
  });

  it('auto-detects semicolon delimiters', () => {
    const parsed = csvToObjects('name;team\nAlice;Sales\n', { delimiter: 'auto', header: true });
    assert.equal(parsed.delimiter, ';');
    assert.deepEqual(parsed.data, [{ name: 'Alice', team: 'Sales' }]);
  });

  it('reports JSON and CSV validation errors with locations', () => {
    const badJson = convertText('{"name": }', { inputFormat: 'json', outputFormat: 'csv' });
    assert.equal(badJson.ok, false);
    assert.equal(badJson.error.code, 'INVALID_JSON');

    const badCsv = convertText('name,note\n"oops,Sales\n', { inputFormat: 'csv', outputFormat: 'json' });
    assert.equal(badCsv.ok, false);
    assert.equal(badCsv.error.code, 'UNCLOSED_QUOTE');
    assert.equal(badCsv.error.line, 2);
  });
});
