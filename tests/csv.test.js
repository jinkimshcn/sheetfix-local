import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { detectDelimiter, parseCsv, serializeCsv, serializeTsv } from '../src/lib/csv.js';

describe('CSV parsing', () => {
  it('parses quoted commas, escaped quotes, and embedded newlines', () => {
    const text = 'name,note\n"Kim, Haneul","said ""hello"""\n"Lee","line1\nline2"\n';
    const rows = parseCsv(text, ',');
    assert.deepEqual(rows, [
      ['name', 'note'],
      ['Kim, Haneul', 'said "hello"'],
      ['Lee', 'line1\nline2']
    ]);
  });

  it('detects comma, semicolon, and tab delimiters', () => {
    assert.equal(detectDelimiter('a,b,c\n1,2,3\n'), ',');
    assert.equal(detectDelimiter('a;b;c\n1;2;3\n'), ';');
    assert.equal(detectDelimiter('a\tb\tc\n1\t2\t3\n'), '\t');
  });

  it('round-trips serialization for CSV and TSV', () => {
    const rows = [
      ['name', 'note'],
      ['Kim, Haneul', 'said "hello"']
    ];
    const csv = serializeCsv(rows, ',');
    assert.deepEqual(parseCsv(csv, ','), rows);
    const tsv = serializeTsv(rows);
    assert.equal(tsv.includes('\t'), true);
    assert.equal(tsv.includes('Kim, Haneul'), true);
  });

  it('throws on an unclosed quoted field', () => {
    assert.throws(() => parseCsv('a,b\n"oops,2\n', ','), /Unclosed quoted field/);
  });
});
