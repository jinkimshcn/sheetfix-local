import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  decodeBytes,
  detectEncoding,
  encodeUtf8,
  hasUtf8Bom
} from '../src/lib/encoding.js';
import {
  GARBLED_KOREAN_CSV_CP949,
  GARBLED_KOREAN_CSV_TEXT,
  GARBLED_WESTERN_CSV_TEXT,
  GARBLED_WESTERN_CSV_WIN1252,
  getEncodingSample
} from '../src/lib/samples.js';

const SHIFT_JIS_BYTES = Uint8Array.from([
  150, 188, 145, 79, 44, 149, 148, 143, 144, 10, 142, 82, 147, 99, 44, 137, 99, 139, 198, 10, 141, 178, 147, 161, 44, 138, 74, 148, 173, 10
]);
const GB18030_BYTES = Uint8Array.from([
  208, 213, 195, 251, 44, 178, 191, 195, 197, 10, 213, 197, 206, 176, 44, 207, 250, 202, 219, 10, 192, 238, 196, 200, 44, 209, 208, 183, 162, 10
]);
const WIN1252_BYTES = Uint8Array.from([99, 97, 102, 233, 44, 110, 97, 239, 118, 101, 44, 114, 233, 115, 117, 109, 233, 10]);

describe('encoding detection and decoding', () => {
  it('recovers the CP949 Korean sample and prefers EUC-KR / CP949', () => {
    const detected = detectEncoding(GARBLED_KOREAN_CSV_CP949);
    assert.equal(detected.encoding, 'euc-kr');
    assert.equal(detected.validUtf8, false);
    assert.equal(decodeBytes(GARBLED_KOREAN_CSV_CP949, 'euc-kr'), GARBLED_KOREAN_CSV_TEXT);
    assert.notEqual(decodeBytes(GARBLED_KOREAN_CSV_CP949, 'utf-8'), GARBLED_KOREAN_CSV_TEXT);
  });

  it('detects UTF-8 Korean without a BOM', () => {
    const bytes = new TextEncoder().encode(GARBLED_KOREAN_CSV_TEXT);
    const detected = detectEncoding(bytes);
    assert.equal(detected.encoding, 'utf-8');
    assert.equal(detected.validUtf8, true);
    assert.equal(detected.text, GARBLED_KOREAN_CSV_TEXT);
  });

  it('detects UTF-8 BOM and strips it when decoding', () => {
    const body = new TextEncoder().encode('이름,부서\n김하늘,영업\n');
    const bytes = new Uint8Array(3 + body.length);
    bytes.set([0xef, 0xbb, 0xbf], 0);
    bytes.set(body, 3);
    assert.equal(hasUtf8Bom(bytes), true);
    const detected = detectEncoding(bytes);
    assert.equal(detected.encoding, 'utf-8-bom');
    assert.equal(detected.text.startsWith('이름'), true);
    assert.equal(detected.text.includes('\uFEFF'), false);
  });

  it('recovers the English Windows-1252 sample without Hangul', () => {
    const sample = getEncodingSample('en');
    const detected = detectEncoding(sample.bytes);
    assert.equal(sample.fileName.includes('windows-1252'), true);
    assert.equal(detected.encoding, 'windows-1252');
    assert.equal(decodeBytes(GARBLED_WESTERN_CSV_WIN1252, 'windows-1252'), GARBLED_WESTERN_CSV_TEXT);
    assert.equal(/[\uAC00-\uD7A3\u3131-\u318E]/.test(detected.text), false);
    assert.equal(detected.text.includes('José'), true);
  });

  it('detects Shift-JIS, GB18030, and Windows-1252 samples', () => {
    assert.equal(detectEncoding(SHIFT_JIS_BYTES).encoding, 'shift-jis');
    assert.match(decodeBytes(SHIFT_JIS_BYTES, 'shift-jis'), /名前/);
    assert.equal(detectEncoding(GB18030_BYTES).encoding, 'gb18030');
    assert.match(decodeBytes(GB18030_BYTES, 'gb18030'), /姓名/);
    assert.equal(detectEncoding(WIN1252_BYTES).encoding, 'windows-1252');
    assert.equal(decodeBytes(WIN1252_BYTES, 'windows-1252'), 'café,naïve,résumé\n');
  });

  it('writes Excel-safe UTF-8 with a BOM', () => {
    const bytes = encodeUtf8('이름,부서\n', { bom: true, newline: '\r\n' });
    assert.deepEqual(Array.from(bytes.slice(0, 3)), [0xef, 0xbb, 0xbf]);
    const decoded = new TextDecoder('utf-8').decode(bytes.subarray(3));
    assert.equal(decoded, '이름,부서\r\n');
  });
});
