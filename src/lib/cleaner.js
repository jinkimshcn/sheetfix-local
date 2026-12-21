import { parseCsv, serializeCsv, serializeTsv, detectDelimiter } from './csv.js';

const DATE_PATTERNS = [
  /^(\d{4})[./-](\d{1,2})[./-](\d{1,2})$/,
  /^(\d{4})\s*년\s*(\d{1,2})\s*월\s*(\d{1,2})\s*일$/
];

export const DEFAULT_CLEAN_OPTIONS = {
  trim: true,
  removeBlankRows: true,
  dedupe: true,
  normalizeDates: true,
  stripCurrency: false
};

export function replaceNbsp(value) {
  return String(value ?? '').replace(/\u00A0/g, ' ');
}

export function trimCell(value) {
  return replaceNbsp(value).replace(/^[ \t\f\v]+|[ \t\f\v]+$/g, '');
}

export function normalizeDate(value) {
  const text = String(value ?? '').trim();
  for (const pattern of DATE_PATTERNS) {
    const match = text.match(pattern);
    if (!match) continue;
    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    if (!isValidDate(year, month, day)) return null;
    return `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  }
  return null;
}

export function stripCurrencyValue(value) {
  const original = String(value ?? '');
  const text = original.trim();
  if (!text) return null;

  const hasCurrency = /[₩$€£¥]/.test(text);
  const thousands = /^-?[₩$€£¥]?\s*\d{1,3}(,\d{3})+(\.\d+)?$/.test(text.replace(/\s/g, ''));
  if (!hasCurrency && !thousands) return null;

  const stripped = text
    .replace(/[₩$€£¥]/g, '')
    .replace(/,/g, '')
    .replace(/\s/g, '');

  if (!/^-?\d+(\.\d+)?$/.test(stripped)) return null;
  return stripped;
}

export function cleanTable(rows, options = {}) {
  const opts = { ...DEFAULT_CLEAN_OPTIONS, ...options };
  const stats = {
    inputRows: rows.length,
    outputRows: 0,
    cellsFixed: 0,
    blankRowsRemoved: 0,
    duplicateRowsRemoved: 0,
    datesNormalized: 0,
    currencyStripped: 0,
    trimmedCells: 0
  };

  const working = rows.map((row) => row.map((cell) => String(cell ?? '')));

  for (let r = 0; r < working.length; r += 1) {
    for (let c = 0; c < working[r].length; c += 1) {
      const original = working[r][c];
      let next = original;

      if (opts.trim) {
        const trimmed = trimCell(next);
        if (trimmed !== next) {
          stats.trimmedCells += 1;
          stats.cellsFixed += 1;
        }
        next = trimmed;
      }

      if (opts.normalizeDates) {
        const iso = normalizeDate(next);
        if (iso && iso !== next) {
          stats.datesNormalized += 1;
          stats.cellsFixed += 1;
          next = iso;
        }
      }

      if (opts.stripCurrency) {
        const numeric = stripCurrencyValue(next);
        if (numeric && numeric !== next) {
          stats.currencyStripped += 1;
          stats.cellsFixed += 1;
          next = numeric;
        }
      }

      working[r][c] = next;
    }
  }

  let filtered = working;

  if (opts.removeBlankRows) {
    const kept = [];
    for (const row of filtered) {
      const blank = row.every((cell) => trimCell(cell) === '');
      if (blank) stats.blankRowsRemoved += 1;
      else kept.push(row);
    }
    filtered = kept;
  }

  if (opts.dedupe) {
    const seen = new Set();
    const kept = [];
    for (const row of filtered) {
      const key = JSON.stringify(row);
      if (seen.has(key)) stats.duplicateRowsRemoved += 1;
      else {
        seen.add(key);
        kept.push(row);
      }
    }
    filtered = kept;
  }

  stats.outputRows = filtered.length;
  stats.rowsRemoved = stats.inputRows - stats.outputRows;

  return { rows: filtered, stats };
}

export function cleanText(text, options = {}) {
  const delimiter = options.delimiter && options.delimiter !== 'auto'
    ? options.delimiter
    : detectDelimiter(text);
  const rows = parseCsv(text, delimiter);
  const result = cleanTable(rows, options);
  return {
    ...result,
    delimiter,
    csv: serializeCsv(result.rows, delimiter === '\t' ? ',' : delimiter, { newline: '\r\n' }),
    tsv: serializeTsv(result.rows)
  };
}

function isValidDate(year, month, day) {
  if (year < 1000 || year > 9999) return false;
  if (month < 1 || month > 12) return false;
  if (day < 1 || day > 31) return false;
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}
