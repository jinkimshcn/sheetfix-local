const ERROR_TOKENS = ['#N/A', '#VALUE!', '#REF!', '#DIV/0!', '#NAME?', '#NULL!', '#NUM!'];

const FUNCTION_NAMES = [
  'VLOOKUP', 'HLOOKUP', 'XLOOKUP', 'INDEX', 'MATCH', 'IFERROR', 'IFNA', 'IF', 'IFS',
  'SUM', 'SUMIF', 'SUMIFS', 'COUNT', 'COUNTIF', 'COUNTIFS', 'AVERAGE', 'AVERAGEIF',
  'MIN', 'MAX', 'ROUND', 'VALUE', 'TRIM', 'SUBSTITUTE', 'TEXT', 'LEFT', 'RIGHT',
  'MID', 'LEN', 'CONCAT', 'CONCATENATE', 'TEXTJOIN', 'FILTER', 'UNIQUE', 'QUERY',
  'ARRAYFORMULA', 'IMPORTRANGE', 'REGEXREPLACE', 'AND', 'OR', 'NOT', 'DATE',
  'TODAY', 'NOW', 'TRUE', 'FALSE'
];

const FUNCTION_TYPOS = {
  VLOKUP: 'VLOOKUP',
  VLOOOKUP: 'VLOOKUP',
  VLOOKUPP: 'VLOOKUP',
  VLOOUP: 'VLOOKUP',
  VLLOKUP: 'VLOOKUP',
  HLOKUP: 'HLOOKUP',
  XLOKUP: 'XLOOKUP',
  XLOOOKUP: 'XLOOKUP',
  XLOOKUPP: 'XLOOKUP',
  IFEROR: 'IFERROR',
  IFERRROR: 'IFERROR',
  IFERORR: 'IFERROR',
  IFERRO: 'IFERROR',
  SUMM: 'SUM',
  SUMIIF: 'SUMIF',
  SUMIFSS: 'SUMIFS',
  CONTIF: 'COUNTIF',
  COUNTIIF: 'COUNTIF',
  AVERGE: 'AVERAGE',
  AVARAGE: 'AVERAGE',
  CONCATE: 'CONCATENATE',
  CONCATENATEE: 'CONCATENATE',
  QUREY: 'QUERY',
  QUERRY: 'QUERY',
  QEURY: 'QUERY',
  QUERYY: 'QUERY',
  QUER: 'QUERY',
  TRIMMM: 'TRIM',
  SUBSTITUE: 'SUBSTITUTE',
  SUBSTITUT: 'SUBSTITUTE'
};

const QUERY_KEYWORDS = new Set([
  'true', 'false', 'null', 'date', 'datetime', 'timeofday', 'and', 'or', 'not',
  'select', 'where', 'group', 'by', 'order', 'pivot', 'limit', 'offset', 'label',
  'format', 'options', 'contains', 'starts', 'ends', 'matches', 'like', 'is'
]);

export const ERROR_TYPE_OPTIONS = ['auto', '#N/A', '#VALUE!', '#REF!', '#DIV/0!', '#NAME?', 'QUERY'];

export const FORMULA_PRESETS = [
  {
    id: 'vlookup-nbsp',
    errorType: '#N/A',
    ko: {
      label: 'VLOOKUP #N/A · 공백/NBSP',
      formula: `=VLOOKUP(A2, '직원 목록'!A:C, 2, FALSE)\nError: #N/A\nNote: A2 값 끝에 공백과 CHAR(160) NBSP가 붙어 있습니다`
    },
    en: {
      label: 'VLOOKUP #N/A · spaces/NBSP',
      formula: `=VLOOKUP(A2, Employees!A:C, 2, FALSE)\nError: #N/A\nNote: A2 has a trailing space and a CHAR(160) NBSP copied from the web`
    }
  },
  {
    id: 'vlookup-case',
    errorType: '#N/A',
    ko: {
      label: 'VLOOKUP #N/A · 대소문자',
      formula: `=VLOOKUP(A2, Products!A:C, 2, FALSE)\nError: #N/A\nNote: A2는 sku-1042이고 조회 열은 SKU-1042입니다. 대소문자가 다릅니다`
    },
    en: {
      label: 'VLOOKUP #N/A · case mismatch',
      formula: `=VLOOKUP(A2, Products!A:C, 2, FALSE)\nError: #N/A\nNote: A2 is sku-1042 while the lookup column stores SKU-1042, so the letter case does not match`
    }
  },
  {
    id: 'vlookup-missing',
    errorType: '#N/A',
    ko: {
      label: 'VLOOKUP #N/A · 없는 키',
      formula: `=VLOOKUP(A2, '재고'!A:D, 3, FALSE)\nError: #N/A\nNote: A2의 SKU-9081이 재고 시트에 없습니다`
    },
    en: {
      label: 'VLOOKUP #N/A · missing key',
      formula: `=VLOOKUP(A2, Inventory!A:D, 3, FALSE)\nError: #N/A\nNote: A2 holds SKU-9081, which is missing from the Inventory sheet`
    }
  },
  {
    id: 'value-currency',
    errorType: '#VALUE!',
    ko: {
      label: '#VALUE! · 통화 텍스트',
      formula: `=B2+C2\nError: #VALUE!\nNote: B2는 ₩3,200,000 텍스트이고 C2는 ₩450,000 텍스트입니다`
    },
    en: {
      label: '#VALUE! · currency text',
      formula: `=B2+C2\nError: #VALUE!\nNote: B2 is the text "$3,200" and C2 is the text "$450"`
    }
  },
  {
    id: 'div-zero',
    errorType: '#DIV/0!',
    ko: {
      label: '#DIV/0! · 0으로 나눔',
      formula: `=D2/E2\nError: #DIV/0!\nNote: E2 분모가 0이거나 비어 있습니다`
    },
    en: {
      label: '#DIV/0! · divide by zero',
      formula: `=D2/E2\nError: #DIV/0!\nNote: denominator E2 is 0 or blank`
    }
  },
  {
    id: 'name-typo',
    errorType: '#NAME?',
    ko: {
      label: '#NAME? · 함수 오타',
      formula: `=VLOKUP(A2, B:C, 2, FALSE)\nError: #NAME?`
    },
    en: {
      label: '#NAME? · function typo',
      formula: `=VLOKUP(A2, B:C, 2, FALSE)\nError: #NAME?`
    }
  },
  {
    id: 'ref-deleted',
    errorType: '#REF!',
    ko: {
      label: '#REF! · 삭제된 범위',
      formula: `=VLOOKUP(A2, #REF!, 2, FALSE)\nError: #REF!\nNote: 조회 범위가 있던 열이 삭제되었습니다`
    },
    en: {
      label: '#REF! · deleted range',
      formula: `=VLOOKUP(A2, #REF!, 2, FALSE)\nError: #REF!\nNote: the lookup range column was deleted`
    }
  },
  {
    id: 'query-col1',
    errorType: 'QUERY',
    ko: {
      label: 'QUERY · Col1 열 참조',
      formula: `=QUERY(A1:D20, "SELECT * WHERE Col1 = '영업'")\nError: QUERY syntax`
    },
    en: {
      label: 'QUERY · Col1 column reference',
      formula: `=QUERY(A1:D20, "SELECT * WHERE Col1 = 'Sales'")\nError: QUERY syntax`
    }
  },
  {
    id: 'query-unquoted',
    errorType: 'QUERY',
    ko: {
      label: 'QUERY · 따옴표 없는 문자열',
      formula: `=QUERY(A1:D20, "SELECT * WHERE B = 영업")\nError: QUERY syntax`
    },
    en: {
      label: 'QUERY · unquoted string',
      formula: `=QUERY(A1:D20, "SELECT * WHERE B = Sales")\nError: QUERY syntax`
    }
  },
  {
    id: 'query-date',
    errorType: 'QUERY',
    ko: {
      label: 'QUERY · DATE 문법',
      formula: `=QUERY(A1:D20, "SELECT * WHERE C = DATE(2026-01-05)")\nError: QUERY syntax`
    },
    en: {
      label: 'QUERY · DATE syntax',
      formula: `=QUERY(A1:D20, "SELECT * WHERE C = DATE(2026-01-05)")\nError: QUERY syntax`
    }
  },
  {
    id: 'query-groupby',
    errorType: 'QUERY',
    ko: {
      label: 'QUERY · GROUP BY 누락',
      formula: `=QUERY(A1:C20, "SELECT A, SUM(C)")\nError: QUERY syntax`
    },
    en: {
      label: 'QUERY · missing GROUP BY',
      formula: `=QUERY(A1:C20, "SELECT A, SUM(C)")\nError: QUERY syntax`
    }
  }
];

export function getFormulaPreset(lang, id) {
  const preset = FORMULA_PRESETS.find((item) => item.id === id);
  if (!preset) return '';
  return (preset[lang] || preset.en).formula;
}

export function getFormulaPresets(lang) {
  return FORMULA_PRESETS.map((preset) => ({
    id: preset.id,
    errorType: preset.errorType,
    label: (preset[lang] || preset.en).label,
    formula: (preset[lang] || preset.en).formula
  }));
}

function copy(lang, ko, en) {
  return lang === 'ko' ? ko : en;
}

function colIndexToLetter(index) {
  let n = Number(index);
  let letters = '';
  while (n > 0) {
    const rem = (n - 1) % 26;
    letters = String.fromCharCode(65 + rem) + letters;
    n = Math.floor((n - 1) / 26);
  }
  return letters || 'A';
}

function letterToColIndex(letters) {
  return String(letters || '')
    .toUpperCase()
    .split('')
    .reduce((sum, char) => sum * 26 + (char.charCodeAt(0) - 64), 0);
}

function extractErrorToken(text) {
  const match = String(text).toUpperCase().match(/#(N\/A|VALUE!|REF!|DIV\/0!|NAME\?|NULL!|NUM!)/);
  return match ? `#${match[1]}` : null;
}

function firstFormulaLine(text) {
  const lines = String(text || '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  const formulaLine = lines.find((line) => line.startsWith('=') || /\b(QUERY|VLOOKUP|XLOOKUP|INDEX|MATCH|SUM|IF)\s*\(/i.test(line));
  return formulaLine || lines[0] || '';
}

function stripErrorAndNotes(text) {
  return String(text || '')
    .split(/\r?\n/)
    .filter((line) => !/^\s*(error|note|오류|메모)\s*:/i.test(line))
    .join('\n')
    .trim();
}

function looksLikeQuery(text) {
  return /\bQUERY\s*\(/i.test(text) || /\bSELECT\b[\s\S]*\b(WHERE|GROUP BY|ORDER BY)\b/i.test(text);
}

function extractFunctions(formula) {
  return [...String(formula).matchAll(/\b([A-Za-z][A-Za-z0-9.]*)\s*\(/g)].map((match) => match[1].toUpperCase());
}

function splitArgs(source) {
  const args = [];
  let current = '';
  let depth = 0;
  let quote = null;
  for (let i = 0; i < source.length; i += 1) {
    const char = source[i];
    if (quote) {
      current += char;
      if (char === quote && source[i - 1] !== '\\') quote = null;
      continue;
    }
    if (char === '"' || char === "'") {
      quote = char;
      current += char;
      continue;
    }
    if (char === '(') depth += 1;
    if (char === ')') depth -= 1;
    if ((char === ',' || char === ';') && depth === 0) {
      args.push(current.trim());
      current = '';
      continue;
    }
    current += char;
  }
  if (current.trim()) args.push(current.trim());
  return args;
}

function extractCall(formula, name) {
  const pattern = new RegExp(`\\b${name}\\s*\\(`, 'i');
  const match = pattern.exec(formula);
  if (!match) return null;
  const start = match.index + match[0].length;
  let depth = 1;
  let quote = null;
  for (let i = start; i < formula.length; i += 1) {
    const char = formula[i];
    if (quote) {
      if (char === quote && formula[i - 1] !== '\\') quote = null;
      continue;
    }
    if (char === '"' || char === "'") {
      quote = char;
      continue;
    }
    if (char === '(') depth += 1;
    if (char === ')') {
      depth -= 1;
      if (depth === 0) {
        return { args: splitArgs(formula.slice(start, i)), raw: formula.slice(match.index, i + 1) };
      }
    }
  }
  return { args: splitArgs(formula.slice(start)), raw: formula.slice(match.index) };
}

function unwrapQuotes(value) {
  const text = String(value || '').trim();
  if ((text.startsWith('"') && text.endsWith('"')) || (text.startsWith("'") && text.endsWith("'"))) {
    return text.slice(1, -1);
  }
  return text;
}

function rangeColumns(rangeText) {
  const cleaned = String(rangeText || '').replace(/\$/g, '');
  const match = cleaned.match(/([A-Za-z]+)\s*:\s*([A-Za-z]+)/) || cleaned.match(/([A-Za-z]+)\d+\s*:\s*([A-Za-z]+)\d+/);
  if (!match) return null;
  return {
    start: match[1].toUpperCase(),
    end: match[2].toUpperCase(),
    width: letterToColIndex(match[2]) - letterToColIndex(match[1]) + 1
  };
}

function columnFromRange(rangeText, offset) {
  const cols = rangeColumns(rangeText);
  if (!cols) return null;
  const index = letterToColIndex(cols.start) + offset;
  if (index > letterToColIndex(cols.end)) return null;
  return colIndexToLetter(index);
}

function trimKeyExpr(expr) {
  const value = String(expr || 'A2').trim() || 'A2';
  if (/TRIM\s*\(\s*SUBSTITUTE/i.test(value)) return value;
  return `TRIM(SUBSTITUTE(${value}, CHAR(160), ""))`;
}

function lookupFix(formula, lang) {
  const vlookup = extractCall(formula, 'VLOOKUP') || extractCall(formula, 'HLOOKUP');
  const xlookup = extractCall(formula, 'XLOOKUP');
  const indexMatch = extractCall(formula, 'INDEX');
  const notFound = copy(lang, '없음', 'Not Found');

  if (vlookup && vlookup.args.length >= 3) {
    const key = vlookup.args[0];
    const range = vlookup.args[1];
    const index = Number(String(vlookup.args[2]).replace(/[^\d]/g, '')) || 2;
    const keyCol = columnFromRange(range, 0);
    const returnCol = columnFromRange(range, index - 1);
    const sheetPrefix = String(range).includes('!') ? `${String(range).split('!')[0]}!` : '';
    if (keyCol && returnCol) {
      return `=IFERROR(INDEX(${sheetPrefix}${returnCol}:${returnCol}, MATCH(${trimKeyExpr(key)}, ${trimKeyExpr(`${sheetPrefix}${keyCol}:${keyCol}`)}, 0)), "${notFound}")`;
    }
    return `=IFERROR(VLOOKUP(${trimKeyExpr(key)}, ${range}, ${index}, FALSE), "${notFound}")`;
  }

  if (xlookup && xlookup.args.length >= 3) {
    return `=IFERROR(XLOOKUP(${trimKeyExpr(xlookup.args[0])}, ${trimKeyExpr(xlookup.args[1])}, ${xlookup.args[2]}, "${notFound}"), "${notFound}")`;
  }

  if (indexMatch) {
    const matchCall = extractCall(formula, 'MATCH');
    if (matchCall && matchCall.args.length >= 2) {
      return `=IFERROR(INDEX(${indexMatch.args[0]}, MATCH(${trimKeyExpr(matchCall.args[0])}, ${trimKeyExpr(matchCall.args[1])}, 0)), "${notFound}")`;
    }
  }

  return `=IFERROR(INDEX(C:C, MATCH(${trimKeyExpr('A2')}, ${trimKeyExpr('B:B')}, 0)), "${notFound}")`;
}

function valueFix(formula) {
  const refs = [...String(formula).matchAll(/\b(\$?[A-Z]{1,3}\$?\d+)\b/g)].map((match) => match[1]);
  const unique = [...new Set(refs)];
  const clean = (ref) =>
    `VALUE(SUBSTITUTE(SUBSTITUTE(SUBSTITUTE(SUBSTITUTE(${ref}, "₩", ""), "$", ""), ",", ""), " ", ""))`;
  if (unique.length >= 2 && /[+\-*/]/.test(formula)) {
    const operator = (formula.match(/[+\-*/]/) || ['+'])[0];
    return `=IFERROR(${clean(unique[0])}${operator}${clean(unique[1])}, 0)`;
  }
  if (unique.length === 1) return `=IFERROR(${clean(unique[0])}, 0)`;
  return `=IFERROR(VALUE(SUBSTITUTE(SUBSTITUTE(SUBSTITUTE(B2, "₩", ""), "$", ""), ",", "")), 0)`;
}

function divFix(formula) {
  const body = formula.replace(/^=/, '').trim() || 'D2/E2';
  const parts = body.split('/');
  if (parts.length === 2) {
    return `=IF(${parts[1].trim()}=0, 0, ${body})`;
  }
  return `=IFERROR(${body}, 0)`;
}

function nameFix(formula) {
  let next = formula.startsWith('=') ? formula : `=${formula}`;
  for (const [typo, correct] of Object.entries(FUNCTION_TYPOS)) {
    next = next.replace(new RegExp(`\\b${typo}\\b`, 'gi'), correct);
  }
  return next;
}

function detectTypos(formula) {
  const found = [];
  for (const name of extractFunctions(formula)) {
    if (FUNCTION_TYPOS[name]) found.push({ typo: name, correct: FUNCTION_TYPOS[name] });
    else if (!FUNCTION_NAMES.includes(name) && name.length > 2) {
      const close = FUNCTION_NAMES.find((known) => levenshtein(name, known) === 1);
      if (close) found.push({ typo: name, correct: close });
    }
  }
  return found;
}

function levenshtein(a, b) {
  const rows = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j += 1) rows[0][j] = j;
  for (let i = 1; i <= a.length; i += 1) {
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      rows[i][j] = Math.min(rows[i - 1][j] + 1, rows[i][j - 1] + 1, rows[i - 1][j - 1] + cost);
    }
  }
  return rows[a.length][b.length];
}

function isSheetRange(source) {
  const text = String(source || '').trim();
  if (!text || text.startsWith('{')) return false;
  return /!/.test(text) || /\$?[A-Za-z]+\$?\d+/.test(text) || /\$?[A-Za-z]+:\$?[A-Za-z]+/.test(text);
}

function normalizeDateLiteral(value) {
  const iso = String(value).match(/(\d{4})[./-](\d{1,2})[./-](\d{1,2})/);
  if (!iso) return null;
  return `${iso[1]}-${String(iso[2]).padStart(2, '0')}-${String(iso[3]).padStart(2, '0')}`;
}

function fixQueryString(query, { useLetters }) {
  let next = String(query || '').trim();
  const issues = [];

  if (useLetters) {
    next = next.replace(/\bCol(\d+)\b/gi, (_, num) => {
      issues.push('col-letter');
      return colIndexToLetter(num);
    });
  } else {
    next = next.replace(/\b([A-Z]{1,3})\b/g, (letter, _g, offset, full) => {
      const before = full.slice(Math.max(0, offset - 8), offset).toUpperCase();
      if (/\b(SELECT|WHERE|AND|OR|BY|,)\s*$/.test(before) || offset === 0) {
        issues.push('col-id');
        return `Col${letterToColIndex(letter)}`;
      }
      return letter;
    });
  }

  next = next.replace(/\bDATE\s*\(\s*['"]?(\d{4}[./-]\d{1,2}[./-]\d{1,2})['"]?\s*\)/gi, (_, value) => {
    issues.push('date');
    return `date '${normalizeDateLiteral(value)}'`;
  });
  next = next.replace(/\bDATE\s+['"]?(\d{4}[./-]\d{1,2}[./-]\d{1,2})['"]?/gi, (_, value) => {
    issues.push('date');
    return `date '${normalizeDateLiteral(value)}'`;
  });
  next = next.replace(/\bdate\s+'(\d{4}[./-]\d{1,2}[./-]\d{1,2})'/gi, (_, value) => {
    const normalized = normalizeDateLiteral(value);
    if (normalized !== value) issues.push('date');
    return `date '${normalized}'`;
  });
  next = next.replace(/([=<>!]{1,2}|<=|>=)\s*["'](\d{4}-\d{2}-\d{2})["']/g, (full, op, value) => {
    issues.push('date');
    return `${op} date '${value}'`;
  });

  next = next.replace(/([=<>!]{1,2}|<=|>=)\s*"([^"]+)"/g, (_, op, value) => {
    issues.push('quote');
    return `${op} '${value}'`;
  });

  next = next.replace(/([=<>!]{1,2}|<=|>=)\s*([^\s'"(),]+)/g, (full, op, value) => {
    if (/^-?\d+(\.\d+)?$/.test(value)) return full;
    if (/^date$/i.test(value) || /^Col\d+$/i.test(value) || /^[A-Z]{1,3}$/.test(value)) return full;
    if (QUERY_KEYWORDS.has(value.toLowerCase())) return full;
    issues.push('unquoted');
    return `${op} '${value}'`;
  });

  const selectMatch = next.match(/\bselect\s+(.+?)(?=\s+where\b|\s+group by\b|\s+order by\b|\s+pivot\b|\s+limit\b|\s+offset\b|\s+label\b|$)/i);
  if (selectMatch && /\b(sum|count|avg|min|max)\s*\(/i.test(selectMatch[1]) && !/\bgroup by\b/i.test(next)) {
    const dims = selectMatch[1]
      .split(',')
      .map((part) => part.trim())
      .filter((part) => part && !/^(sum|count|avg|min|max)\s*\(/i.test(part) && part !== '*');
    if (dims.length) {
      issues.push('groupby');
      const groupClause = `group by ${dims.join(', ')}`;
      if (/\bwhere\b/i.test(next)) next = next.replace(/\bwhere\b/i, `${groupClause} where`);
      else next = `${next} ${groupClause}`;
    }
  }

  return { query: next.replace(/\s+/g, ' ').trim(), issues: [...new Set(issues)] };
}

function parseQueryFormula(formula) {
  const call = extractCall(formula, 'QUERY');
  if (call && call.args.length >= 2) {
    return {
      source: call.args[0],
      query: unwrapQuotes(call.args[1]),
      headers: call.args[2] || '',
      wrapped: true
    };
  }
  if (/\bSELECT\b/i.test(formula)) {
    return { source: 'A1:D20', query: unwrapQuotes(formula.replace(/^=/, '')), headers: '', wrapped: false };
  }
  return null;
}

function rebuildQuery(parsed, query) {
  const headers = parsed.headers ? `, ${parsed.headers}` : '';
  return `=QUERY(${parsed.source}, "${query}"${headers})`;
}

function inferErrorType(text, formula) {
  const token = extractErrorToken(text);
  if (looksLikeQuery(text) || looksLikeQuery(formula)) return 'QUERY';
  if (token === '#N/A' || /\b(VLOOKUP|HLOOKUP|XLOOKUP|MATCH)\s*\(/i.test(formula)) return token || '#N/A';
  if (token === '#VALUE!' || /[₩$€,]/.test(text) || /[+\-*/]/.test(formula)) return token || '#VALUE!';
  if (token === '#DIV/0!' || /\//.test(formula)) return token || '#DIV/0!';
  if (token === '#NAME?' || detectTypos(formula).length) return token || '#NAME?';
  if (token === '#REF!' || /#REF!/i.test(formula)) return '#REF!';
  return token || 'auto';
}

function checklistFor(type, lang) {
  if (type === 'QUERY') {
    return [
      copy(lang, '고친 QUERY 수식을 Google Sheets 셀에 붙여 넣습니다', 'Paste the corrected QUERY formula into a Google Sheets cell'),
      copy(lang, '결과 표의 열 머리글과 필터된 행이 기대와 같은지 확인합니다', 'Confirm the result headers and filtered rows match what you expect'),
      copy(lang, '날짜 열은 YYYY-MM-DD인지, 문자열 조건은 작은따옴표로 감쌌는지 다시 봅니다', 'Recheck that date columns use YYYY-MM-DD and string filters stay inside single quotes')
    ];
  }
  if (type === '#N/A') {
    return [
      copy(lang, '고친 수식을 원래 셀에 붙여 넣고 #N/A가 사라졌는지 확인합니다', 'Paste the fixed formula back into the original cell and confirm #N/A is gone'),
      copy(lang, '조회 키와 대상 열에서 앞뒤 공백, CHAR(160), 대소문자를 비교합니다', 'Compare the lookup key and source column for spaces, CHAR(160), and letter case'),
      copy(lang, '그래도 없으면 키가 원본 표에 실제로 있는지 필터로 확인합니다', 'If it still misses, filter the source table to confirm the key actually exists')
    ];
  }
  if (type === '#VALUE!') {
    return [
      copy(lang, '고친 수식을 붙여 넣고 숫자 결과가 나오는지 확인합니다', 'Paste the fixed formula and confirm it returns a number'),
      copy(lang, '원본 셀에서 통화 기호, 쉼표, 공백이 텍스트로 남아 있는지 봅니다', 'Check the source cells for currency marks, commas, or spaces stored as text'),
      copy(lang, '필요하면 시트 클리너로 통화 기호를 먼저 제거한 뒤 다시 계산합니다', 'If needed, strip currency marks first, then recalculate')
    ];
  }
  if (type === '#DIV/0!') {
    return [
      copy(lang, '분모 셀이 0이거나 비어 있는지 확인합니다', 'Check whether the denominator cell is 0 or blank'),
      copy(lang, '고친 수식을 붙여 넣고 0 또는 빈칸에서 오류가 숨는지 봅니다', 'Paste the fixed formula and confirm a zero or blank denominator no longer errors'),
      copy(lang, '합계 행처럼 분모가 비는 구간까지 수식을 채워 다시 확인합니다', 'Fill the formula through total rows where the denominator can be empty')
    ];
  }
  if (type === '#NAME?') {
    return [
      copy(lang, '함수 이름 철자를 고친 수식으로 바꿉니다', 'Replace the formula with the corrected function spelling'),
      copy(lang, '텍스트 값은 따옴표로 감쌌는지 확인합니다', 'Confirm text values are wrapped in quotes'),
      copy(lang, 'QUERY는 Google Sheets 함수이므로 Excel에서는 FILTER나 VLOOKUP을 씁니다', 'QUERY is a Google Sheets function, so use FILTER or VLOOKUP in Excel')
    ];
  }
  if (type === '#REF!') {
    return [
      copy(lang, '삭제된 열이나 시트를 되돌리거나 범위를 다시 지정합니다', 'Restore the deleted column or sheet, or point the formula at a valid range'),
      copy(lang, 'VLOOKUP 열 번호가 조회 범위 너비 안에 있는지 확인합니다', 'Confirm the VLOOKUP column index sits inside the lookup range width'),
      copy(lang, '고친 수식을 붙여 넣고 #REF!가 사라졌는지 봅니다', 'Paste the fixed formula and confirm #REF! is gone')
    ];
  }
  return [
    copy(lang, '오류 유형과 수식을 확인한 뒤 고친 수식을 복사합니다', 'Confirm the error type and formula, then copy the fixed formula'),
    copy(lang, 'Excel 또는 Google Sheets의 원래 셀에 붙여 넣습니다', 'Paste it into the original Excel or Google Sheets cell'),
    copy(lang, '샘플 행 몇 개에서 결과가 맞는지 확인합니다', 'Spot-check a few sample rows to confirm the result')
  ];
}

export function analyzeFormula(input, { errorType = 'auto', lang = 'en' } = {}) {
  const text = String(input || '').trim();
  if (!text) {
    return {
      ok: false,
      empty: true,
      detectedType: 'auto',
      causes: [],
      fixes: [],
      checklist: []
    };
  }

  const formula = firstFormulaLine(stripErrorAndNotes(text) || text);
  const selected = ERROR_TYPE_OPTIONS.includes(errorType) ? errorType : 'auto';
  const detectedType = selected === 'auto' ? inferErrorType(text, formula) : selected;
  const causes = [];
  const fixes = [];
  const lower = text.toLowerCase();

  const addCause = (id, ko, en) => {
    if (!causes.some((item) => item.id === id)) causes.push({ id, text: copy(lang, ko, en) });
  };
  const addFix = (id, formulaText, ko, en) => {
    if (!formulaText || fixes.some((item) => item.formula === formulaText)) return;
    fixes.push({ id, formula: formulaText, label: copy(lang, ko, en) });
  };

  const queryParsed = parseQueryFormula(formula) || (detectedType === 'QUERY' ? parseQueryFormula(text) : null);
  if (detectedType === 'QUERY' || queryParsed) {
    const parsed = queryParsed || { source: 'A1:D20', query: formula.replace(/^=/, ''), headers: '', wrapped: false };
    const useLetters = isSheetRange(parsed.source) || !String(parsed.source).trim().startsWith('{');
    const repaired = fixQueryString(parsed.query, { useLetters });
    const fixedFormula = rebuildQuery(parsed, repaired.query);

    if (/\bCol\d+\b/i.test(parsed.query) && useLetters) {
      addCause(
        'query-col',
        '시트 범위를 조회할 때 QUERY는 Col1이 아니라 A, B, C 열 문자를 씁니다',
        'When QUERY reads a sheet range, columns are A, B, C rather than Col1, Col2'
      );
    }
    if (repaired.issues.includes('unquoted') || /=\s*[A-Za-z가-힣_][^\s'"]*/.test(parsed.query) && !/=\s*'/.test(parsed.query) && !/=\s*-?\d/.test(parsed.query) && !/=\s*date\b/i.test(parsed.query)) {
      addCause(
        'query-quote',
        'WHERE 절의 문자열 값은 작은따옴표로 감싸야 합니다',
        'String values in the WHERE clause must be wrapped in single quotes'
      );
    }
    if (repaired.issues.includes('date') || /\bDATE\s*\(/i.test(parsed.query) || /DATE\s+'?\d{4}[./]/i.test(parsed.query)) {
      addCause(
        'query-date',
        "QUERY 날짜 비교는 date 'YYYY-MM-DD' 형식을 써야 합니다",
        "QUERY date comparisons need the date 'YYYY-MM-DD' literal"
      );
    }
    if (repaired.issues.includes('groupby') || (/\b(sum|count|avg|min|max)\s*\(/i.test(parsed.query) && !/\bgroup by\b/i.test(parsed.query))) {
      addCause(
        'query-group',
        '집계 함수와 일반 열을 함께 SELECT하면 GROUP BY가 필요합니다',
        'Selecting a plain column with SUM, COUNT, or AVG requires GROUP BY'
      );
    }
    if (/"[^"]*"/.test(parsed.query)) {
      addCause(
        'query-double',
        'QUERY 문자열 리터럴은 큰따옴표가 아니라 작은따옴표를 씁니다',
        'QUERY string literals use single quotes rather than double quotes'
      );
    }
    if (!causes.length) {
      addCause(
        'query-generic',
        'QUERY 문자열의 열 참조, 따옴표, 날짜, GROUP BY 문법을 점검해야 합니다',
        'Check QUERY column references, quotes, date literals, and GROUP BY syntax'
      );
    }
    addFix('query-fixed', fixedFormula, '고친 QUERY 수식', 'Corrected QUERY formula');
  }

  if (
    detectedType !== '#REF!' &&
    detectedType !== '#NAME?' &&
    detectedType !== 'QUERY' &&
    (detectedType === '#N/A' || /\b(VLOOKUP|HLOOKUP|XLOOKUP|MATCH)\s*\(/i.test(formula))
  ) {
    if (/nbsp|char\s*\(\s*160\s*\)|공백|space|trim/i.test(text) || detectedType === '#N/A') {
      addCause(
        'na-space',
        '조회 키나 대상 열에 앞뒤 공백 또는 CHAR(160) NBSP가 있으면 값이 같아 보여도 #N/A가 납니다',
        'Leading or trailing spaces and CHAR(160) NBSP make identical-looking keys return #N/A'
      );
    }
    if (/case|대소문자|uppercase|lowercase/i.test(text)) {
      addCause(
        'na-case',
        '일부 조회는 대소문자를 구분합니다. sku-1042와 SKU-1042는 다른 키로 처리될 수 있습니다',
        'Some lookups treat sku-1042 and SKU-1042 as different keys when letter case does not match'
      );
    }
    if (/missing|없|not found|없는 키/i.test(text)) {
      addCause(
        'na-missing',
        '조회 키가 원본 표에 없으면 VLOOKUP과 MATCH는 #N/A를 반환합니다',
        'VLOOKUP and MATCH return #N/A when the lookup key is missing from the source table'
      );
    }
    if (!causes.some((item) => item.id.startsWith('na-'))) {
      addCause(
        'na-generic',
        '정확 일치 조회는 키 공백, 숨은 문자, 누락된 값에서 #N/A를 반환합니다',
        'Exact-match lookups return #N/A for hidden characters, extra spaces, or missing keys'
      );
    }
    addFix('na-index', lookupFix(formula, lang), '공백과 NBSP를 정리한 조회 수식', 'Lookup formula that strips spaces and NBSP');
    addFix(
      'na-iferror',
      `=IFERROR(${formula.replace(/^=/, '') || 'VLOOKUP(A2, B:C, 2, FALSE)'}, "${copy(lang, '없음', 'Not Found')}")`,
      '오류를 숨기는 IFERROR 래핑',
      'IFERROR wrapper for a missing match'
    );
  }

  if (detectedType === '#VALUE!' || /[₩$€]/.test(text) || (/[+\-*/]/.test(formula) && /text|텍스트|currency|통화/i.test(text))) {
    addCause(
      'value-text',
      '통화 기호, 천 단위 쉼표, 일반 텍스트가 들어 있는 칸을 더하거나 곱하면 #VALUE!가 납니다',
      'Adding or multiplying cells that still contain currency marks, thousands separators, or text returns #VALUE!'
    );
    addFix('value-clean', valueFix(formula), '통화 기호를 제거한 계산 수식', 'Arithmetic formula that strips currency marks');
  }

  if (detectedType === '#DIV/0!' || /#DIV\/0!/i.test(text)) {
    addCause(
      'div-zero',
      '분모가 0이거나 빈 셀이면 나눗셈은 #DIV/0!를 반환합니다',
      'Division returns #DIV/0! when the denominator is 0 or blank'
    );
    addFix('div-guard', divFix(formula), '0 분모를 막는 수식', 'Formula that guards a zero denominator');
    addFix('div-iferror', `=IFERROR(${formula.replace(/^=/, '') || 'D2/E2'}, 0)`, '오류를 0으로 바꾸는 수식', 'Formula that returns 0 instead of the error');
  }

  const typos = detectTypos(formula);
  if (detectedType === '#NAME?' || typos.length) {
    if (typos.length) {
      const listed = typos.map((item) => `${item.typo} → ${item.correct}`).join(', ');
      addCause(
        'name-typo',
        `함수 이름 오타가 있습니다: ${listed}`,
        `A function name is misspelled: ${listed}`
      );
    } else {
      addCause(
        'name-generic',
        '알 수 없는 함수 이름, 빠진 따옴표, Excel에서 지원하지 않는 QUERY 함수가 #NAME?를 만듭니다',
        'Unknown function names, missing quotes, or QUERY used in Excel produce #NAME?'
      );
    }
    if (/\bQUERY\s*\(/i.test(formula)) {
      addCause(
        'name-query-excel',
        'QUERY는 Google Sheets 함수입니다. Excel에서는 #NAME?가 납니다',
        'QUERY is a Google Sheets function and returns #NAME? in Excel'
      );
    }
    addFix('name-fixed', nameFix(formula), '함수 이름을 고친 수식', 'Formula with the corrected function name');
  }

  if (detectedType === '#REF!' || /#REF!/i.test(formula) || /#REF!/i.test(text)) {
    addCause(
      'ref-deleted',
      '삭제된 열·행·시트를 가리키거나 조회 범위를 벗어난 열 번호를 쓰면 #REF!가 납니다',
      '#REF! appears when a formula points at a deleted column, row, or sheet, or a lookup index sits outside the range'
    );
    const vlookup = extractCall(formula, 'VLOOKUP');
    if (vlookup && vlookup.args[1] && /#REF!/i.test(vlookup.args[1])) {
      addFix(
        'ref-range',
        `=IFERROR(VLOOKUP(${vlookup.args[0]}, A:C, ${vlookup.args[2] || 2}, FALSE), "${copy(lang, '없음', 'Not Found')}")`,
        '유효한 범위로 되돌린 수식',
        'Formula restored to a valid lookup range'
      );
    } else {
      addFix(
        'ref-iferror',
        `=IFERROR(${formula.replace(/#REF!/gi, 'A:C').replace(/^=/, '') || 'VLOOKUP(A2, A:C, 2, FALSE)'}, "${copy(lang, '없음', 'Not Found')}")`,
        '깨진 참조를 바꾼 수식',
        'Formula with the broken reference replaced'
      );
    }
  }

  if (!causes.length) {
    addCause(
      'generic',
      '수식과 오류 메시지를 기준으로 흔한 원인을 점검했습니다. 오류 유형을 직접 고르면 더 구체적인 수정안이 나옵니다',
      'Checked common causes from the formula and error text. Pick an error type for a more specific fix'
    );
  }
  if (!fixes.length) {
    addFix(
      'generic-iferror',
      `=IFERROR(${formula.replace(/^=/, '') || text.replace(/^=/, '')}, 0)`,
      '오류를 감싼 기본 수식',
      'Fallback formula wrapped in IFERROR'
    );
  }

  return {
    ok: true,
    empty: false,
    detectedType: detectedType === 'auto' ? inferErrorType(text, formula) : detectedType,
    formula,
    causes,
    fixes,
    checklist: checklistFor(detectedType === 'auto' ? inferErrorType(text, formula) : detectedType, lang)
  };
}
