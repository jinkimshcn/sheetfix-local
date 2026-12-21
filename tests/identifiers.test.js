import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { parseCsv, serializeCsv } from '../src/lib/csv.js';
import { convertText } from '../src/lib/converter.js';
import { cleanText } from '../src/lib/cleaner.js';

describe('identifier text preservation', () => {
  it('keeps leading zeros, phone numbers, and long IDs as text', () => {
    const csv = 'phone,zip,sku,tracking\n010-1234,01234,SKU-00123,123456789012\n';
    const rows = parseCsv(csv, ',');
    assert.deepEqual(rows[1], ['010-1234', '01234', 'SKU-00123', '123456789012']);
    assert.equal(serializeCsv(rows, ',').includes('010-1234'), true);

    const json = convertText(csv, { inputFormat: 'csv', outputFormat: 'json', header: true, pretty: false });
    assert.equal(json.ok, true);
    assert.deepEqual(JSON.parse(json.output), [
      { phone: '010-1234', zip: '01234', sku: 'SKU-00123', tracking: '123456789012' }
    ]);

    const cleaned = cleanText(csv, { normalizeDates: false, stripCurrency: false });
    assert.deepEqual(cleaned.rows[1], ['010-1234', '01234', 'SKU-00123', '123456789012']);
  });
});
