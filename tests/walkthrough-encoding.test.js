import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ENCODINGS, detectEncoding } from '../src/lib/encoding.js';
import { getEncodingSample } from '../src/lib/samples.js';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const HANGUL = /[\uAC00-\uD7A3\u3131-\u318E]/;

function article(id) {
  const start = html.indexOf(`id="${id}"`);
  assert.notEqual(start, -1, `Missing ${id}`);
  const end = html.indexOf('</article>', start);
  assert.notEqual(end, -1, `Unclosed ${id}`);
  return html.slice(start, end);
}

function labelFor(encodingId) {
  const meta = ENCODINGS.find((item) => item.id === encodingId);
  assert.ok(meta, `Unknown encoding ${encodingId}`);
  return meta.label;
}

describe('encoding walkthroughs match the sample the tool detects', () => {
  it('keeps the English encoding walkthrough free of Hangul and Korean', () => {
    const en = article('walkthrough-encoding-en');
    const leadStart = html.indexOf('id="editorial-en"');
    const lead = html.slice(leadStart, html.indexOf('id="walkthrough-encoding-en"'));
    assert.equal(HANGUL.test(en), false);
    assert.equal(HANGUL.test(lead), false);
    assert.equal(/korean/i.test(en), false);
    assert.equal(/korean/i.test(lead), false);
    assert.equal(/hangul/i.test(en), false);
    assert.equal(/hangul/i.test(lead), false);
  });

  it('names the encoding the tool detects for the Korean sample', () => {
    const detected = detectEncoding(getEncodingSample('ko').bytes);
    const label = labelFor(detected.encoding);
    const ko = article('walkthrough-encoding-ko');
    assert.equal(detected.encoding, 'euc-kr');
    assert.equal(label, 'EUC-KR / CP949');
    assert.match(ko, /감지된 인코딩이 EUC-KR \/ CP949/);
    assert.equal(ko.includes(label), true);
    assert.equal(ko.includes('김하늘'), true);
  });

  it('names the encoding the tool detects for the English sample', () => {
    const detected = detectEncoding(getEncodingSample('en').bytes);
    const label = labelFor(detected.encoding);
    const en = article('walkthrough-encoding-en');
    assert.equal(detected.encoding, 'windows-1252');
    assert.equal(label, 'Windows-1252');
    assert.match(en, /detected encoding is Windows-1252/);
    assert.equal(en.includes(label), true);
    assert.equal(en.includes('José Álvarez'), true);
    assert.equal(en.includes('EUC-KR / CP949'), false);
  });
});
