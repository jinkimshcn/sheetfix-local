export const ENCODINGS = [
  { id: 'utf-8', label: 'UTF-8', decoder: 'utf-8' },
  { id: 'utf-8-bom', label: 'UTF-8 BOM', decoder: 'utf-8' },
  { id: 'euc-kr', label: 'EUC-KR / CP949', decoder: 'euc-kr' },
  { id: 'shift-jis', label: 'Shift-JIS', decoder: 'shift_jis' },
  { id: 'gb18030', label: 'GBK / GB18030', decoder: 'gb18030' },
  { id: 'windows-1252', label: 'Windows-1252', decoder: 'windows-1252' }
];

const ENCODING_MAP = Object.fromEntries(ENCODINGS.map((item) => [item.id, item]));

export function hasUtf8Bom(bytes) {
  return bytes.length >= 3 && bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf;
}

export function getEncoding(id) {
  return ENCODING_MAP[id] || ENCODING_MAP['utf-8'];
}

export function decodeBytes(bytes, encodingId) {
  const encoding = getEncoding(encodingId);
  let payload = bytes;
  if ((encodingId === 'utf-8' || encodingId === 'utf-8-bom') && hasUtf8Bom(bytes)) {
    payload = bytes.subarray(3);
  }
  const decoder = new TextDecoder(encoding.decoder, { fatal: false });
  return decoder.decode(payload);
}

export function tryDecodeFatal(bytes, decoderLabel) {
  try {
    return new TextDecoder(decoderLabel, { fatal: true }).decode(bytes);
  } catch {
    return null;
  }
}

const COMMON_HANZI = new Set(
  '的一是不了人我在有他这中大来上国个到说们为子和你地出道也时年得就那要下以生会自着去之过家学对可她里后小么心多天而能好都然没日于起还发成事只作当想看文无开手十用主行方又如前所本见经头面公同三已老从动两长知民样现姓名部门备注销售研发季度代码评审张伟李娜第一'.split('')
);

const COMMON_KANJI = new Set(
  '日一国人年大十二本中長出三時行見月分後前生五間上東四今金九入学高円子外八六下来気小七山話女北午百書先名川千水半男西電口校語土木聞食車何南万毎白天母火右読友左休父雨部署営業開発佐藤山田東京大阪京都北海道福岡名古屋四半期'.split('')
);

export function scoreDecodedText(text, encodingId) {
  if (!text) return -500;

  let hangul = 0;
  let cjk = 0;
  let kana = 0;
  let halfwidthKana = 0;
  let latin = 0;
  let latinExt = 0;
  let westernAccents = 0;
  let replacement = 0;
  let controls = 0;
  let ascii = 0;
  let other = 0;
  let commonHanzi = 0;
  let commonKanji = 0;

  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    const code = char.codePointAt(0);
    if (code === 0xfffd) replacement += 1;
    else if (code === 0x09 || code === 0x0a || code === 0x0d) ascii += 1;
    else if (code < 0x20 || (code >= 0x80 && code <= 0x9f)) controls += 1;
    else if (code < 0x80) {
      ascii += 1;
      if ((code >= 0x41 && code <= 0x5a) || (code >= 0x61 && code <= 0x7a)) latin += 1;
    } else if (code >= 0xac00 && code <= 0xd7a3) hangul += 1;
    else if (code >= 0x3040 && code <= 0x30ff) kana += 1;
    else if (code >= 0xff61 && code <= 0xff9f) halfwidthKana += 1;
    else if (code >= 0x4e00 && code <= 0x9fff) {
      cjk += 1;
      if (COMMON_HANZI.has(char)) commonHanzi += 1;
      if (COMMON_KANJI.has(char)) commonKanji += 1;
    } else if (
      (code >= 0x00c0 && code <= 0x024f) ||
      (code >= 0x1e00 && code <= 0x1eff)
    ) {
      latinExt += 1;
      const prev = text.charCodeAt(i - 1);
      const next = text.charCodeAt(i + 1);
      if (isAsciiLetter(prev) || isAsciiLetter(next)) westernAccents += 1;
    } else other += 1;
  }

  const length = Math.max(text.length, 1);
  let score = 0;
  score -= replacement * 90;
  score -= controls * 50;
  score += hangul * 6;
  score += kana * 8;
  score += cjk * 2.2;
  score += commonHanzi * 2.5;
  score += commonKanji * 2.5;
  score += latin * 0.15;
  score += westernAccents * 6;
  score += ascii * 0.05;
  score -= other * 0.4;
  score -= halfwidthKana * 1.5;
  score -= Math.max(0, latinExt - westernAccents) * 4;

  const mojibakeHits = (text.match(/Ã.|Â.|ì.|ë.|í.|ê.|ã.|å.|¤.|¿.|½.|¾.|Ð.|Õ.|Ã.|û.|À.|Ì.|§.|º.|Î.|ª./g) || []).length;
  score -= mojibakeHits * 7;

  if (replacement / length > 0.01) score -= 180;
  if (controls / length > 0.01) score -= 120;

  if (encodingId === 'euc-kr') {
    score += hangul * 4;
    if (hangul >= 2) score += 40;
    if (kana > hangul && kana > 2) score -= kana * 3;
    if (cjk > hangul * 2 && hangul < 2) score -= 20;
  }

  if (encodingId === 'shift-jis') {
    score += kana * 6;
    score += commonKanji * 2;
    if (kana >= 2) score += 50;
    if (hangul > kana && hangul > 2) score -= hangul * 2;
    if (halfwidthKana > kana + cjk && halfwidthKana > 3) score -= 40;
  }

  if (encodingId === 'gb18030') {
    score += cjk * 2;
    score += commonHanzi * 3;
    if (cjk >= 2 && hangul === 0 && kana === 0) score += 25;
    if (hangul > 2) score -= hangul * 2;
    if (kana > 2) score -= kana * 4;
  }

  if (encodingId === 'windows-1252') {
    score += westernAccents * 8;
    score -= hangul * 4;
    score -= kana * 4;
    score -= cjk * 3;
    score -= Math.max(0, latinExt - westernAccents) * 6;
    if (westernAccents === 0) score -= 18;
  }

  if (encodingId === 'utf-8' || encodingId === 'utf-8-bom') {
    score += 12;
    if (replacement === 0) score += 20;
  }

  return Math.round(score * 10) / 10;
}

function isAsciiLetter(code) {
  return (code >= 0x41 && code <= 0x5a) || (code >= 0x61 && code <= 0x7a);
}

export function detectEncoding(bytes) {
  const input = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  const bom = hasUtf8Bom(input);
  const payload = bom ? input.subarray(3) : input;
  const scores = [];

  const utf8Fatal = tryDecodeFatal(payload, 'utf-8');
  const utf8Text = utf8Fatal ?? decodeBytes(input, bom ? 'utf-8-bom' : 'utf-8');

  for (const encoding of ENCODINGS) {
    const text = decodeBytes(input, encoding.id);
    let score = scoreDecodedText(text, encoding.id);
    if (encoding.id === 'utf-8-bom') score += bom ? 80 : -40;
    if ((encoding.id === 'utf-8' || encoding.id === 'utf-8-bom') && utf8Fatal !== null) {
      score += 60;
    }
    if ((encoding.id === 'utf-8' || encoding.id === 'utf-8-bom') && utf8Fatal === null) {
      score -= 80;
    }
    scores.push({
      id: encoding.id,
      label: encoding.label,
      score,
      replacementCount: countReplacement(text),
      preview: text.slice(0, 80)
    });
  }

  scores.sort((a, b) => b.score - a.score);

  let encoding = scores[0].id;
  if (bom && utf8Fatal !== null) encoding = 'utf-8-bom';
  else if (!bom && utf8Fatal !== null) encoding = 'utf-8';

  return {
    encoding,
    bom,
    validUtf8: utf8Fatal !== null,
    scores,
    text: decodeBytes(input, encoding),
    utf8Text
  };
}

export function encodeUtf8(text, { bom = false, newline = '\n' } = {}) {
  const normalized = String(text ?? '')
    .replace(/^\uFEFF/, '')
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/\n/g, newline);
  const payload = bom ? `\uFEFF${normalized}` : normalized;
  return new TextEncoder().encode(payload);
}

export function countReplacement(text) {
  let count = 0;
  for (const char of text) {
    if (char === '\uFFFD') count += 1;
  }
  return count;
}

export function bytesToCsvBlob(text, { bom = true } = {}) {
  const bytes = encodeUtf8(text, { bom, newline: '\r\n' });
  return new Blob([bytes], { type: 'text/csv;charset=utf-8' });
}
