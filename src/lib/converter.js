import { detectDelimiter, parseCsv, serializeCsv, serializeTsv, stripBom } from './csv.js';

export function detectFormat(text) {
  const source = stripBom(String(text ?? '')).trim();
  if (!source) return 'csv';
  if (source.startsWith('{') || source.startsWith('[')) return 'json';
  const delimiter = detectDelimiter(source);
  if (delimiter === '\t') return 'tsv';
  return 'csv';
}

export function csvToObjects(text, { delimiter = 'auto', header = true } = {}) {
  const resolved = delimiter === 'auto' ? detectDelimiter(text) : delimiter;
  const rows = parseCsv(text, resolved);
  if (!rows.length) return { data: [], delimiter: resolved, headers: [] };

  if (!header) {
    const width = Math.max(...rows.map((row) => row.length));
    const headers = Array.from({ length: width }, (_, index) => `column${index + 1}`);
    const data = rows.map((row) => rowToObject(headers, row));
    return { data, delimiter: resolved, headers };
  }

  const headers = uniqueHeaders(rows[0]);
  const data = rows.slice(1).map((row) => rowToObject(headers, row));
  return { data, delimiter: resolved, headers };
}

export function jsonToTable(text, { header = true } = {}) {
  const parsed = parseJson(text);
  const table = valueToTable(parsed, header);
  return { ...table, parsed };
}

export function convertText(text, options = {}) {
  const {
    inputFormat = 'auto',
    outputFormat = 'json',
    delimiter = 'auto',
    header = true,
    pretty = true
  } = options;

  const source = String(text ?? '');
  if (!source.trim()) {
    return {
      ok: true,
      inputFormat: inputFormat === 'auto' ? 'csv' : inputFormat,
      outputFormat,
      output: '',
      table: [],
      error: null
    };
  }

  try {
    const resolvedInput = inputFormat === 'auto' ? detectFormat(source) : inputFormat;
    let table;
    let headers = [];

    if (resolvedInput === 'json') {
      const converted = jsonToTable(source, { header });
      table = converted.rows;
      headers = converted.headers;
    } else {
      const resolvedDelimiter = resolvedInput === 'tsv'
        ? '\t'
        : delimiter === 'auto'
          ? detectDelimiter(source)
          : delimiter;
      const parsed = csvToObjects(source, { delimiter: resolvedDelimiter, header });
      headers = parsed.headers;
      table = header
        ? [headers, ...parsed.data.map((row) => headers.map((key) => stringifyCell(row[key])))]
        : parsed.data.map((row) => headers.map((key) => stringifyCell(row[key])));
    }

    let output = '';
    if (outputFormat === 'json') {
      const objects = tableToObjects(table, header);
      output = pretty ? JSON.stringify(objects, null, 2) : JSON.stringify(objects);
    } else if (outputFormat === 'tsv') {
      output = serializeTsv(table);
    } else {
      output = serializeCsv(table, ',', { newline: '\n' });
    }

    return {
      ok: true,
      inputFormat: resolvedInput,
      outputFormat,
      output,
      table,
      headers,
      error: null
    };
  } catch (error) {
    return {
      ok: false,
      inputFormat: inputFormat === 'auto' ? detectFormat(source) : inputFormat,
      outputFormat,
      output: '',
      table: [],
      headers: [],
      error: {
        message: error.message || String(error),
        line: error.line || null,
        column: error.column || null,
        code: error.code || 'CONVERT_ERROR'
      }
    };
  }
}

export function parseJson(text) {
  try {
    return JSON.parse(stripBom(String(text ?? '')));
  } catch (error) {
    const located = locateJsonError(text, error);
    const wrapped = new Error(located.message);
    wrapped.line = located.line;
    wrapped.column = located.column;
    wrapped.code = 'INVALID_JSON';
    throw wrapped;
  }
}

function tableToObjects(table, header) {
  if (!table.length) return [];
  if (!header) {
    const width = Math.max(...table.map((row) => row.length));
    const headers = Array.from({ length: width }, (_, index) => `column${index + 1}`);
    return table.map((row) => rowToObject(headers, row));
  }
  const headers = uniqueHeaders(table[0]);
  return table.slice(1).map((row) => rowToObject(headers, row));
}

function valueToTable(value, header) {
  if (Array.isArray(value)) {
    if (!value.length) return { rows: header ? [] : [], headers: [] };
    if (value.every((item) => Array.isArray(item))) {
      const rows = value.map((row) => row.map((cell) => stringifyCell(cell)));
      return { rows, headers: header ? rows[0] || [] : [] };
    }
    if (value.every((item) => item && typeof item === 'object' && !Array.isArray(item))) {
      const headers = uniqueHeaders(collectKeys(value));
      const body = value.map((item) => headers.map((key) => stringifyCell(item[key])));
      return { rows: header ? [headers, ...body] : body, headers };
    }
    const headers = ['value'];
    const body = value.map((item) => [stringifyCell(item)]);
    return { rows: header ? [headers, ...body] : body, headers };
  }

  if (value && typeof value === 'object') {
    const headers = ['key', 'value'];
    const body = Object.entries(value).map(([key, item]) => [key, stringifyCell(item)]);
    return { rows: header ? [headers, ...body] : body, headers };
  }

  const headers = ['value'];
  const body = [[stringifyCell(value)]];
  return { rows: header ? [headers, ...body] : body, headers };
}

function collectKeys(objects) {
  const keys = [];
  const seen = new Set();
  for (const object of objects) {
    for (const key of Object.keys(object)) {
      if (!seen.has(key)) {
        seen.add(key);
        keys.push(key);
      }
    }
  }
  return keys;
}

function uniqueHeaders(headers) {
  const seen = new Map();
  return headers.map((header, index) => {
    const base = String(header ?? '').trim() || `column${index + 1}`;
    const count = seen.get(base) || 0;
    seen.set(base, count + 1);
    return count === 0 ? base : `${base}_${count + 1}`;
  });
}

function rowToObject(headers, row) {
  const object = {};
  headers.forEach((header, index) => {
    object[header] = row[index] ?? '';
  });
  return object;
}

function stringifyCell(value) {
  if (value == null) return '';
  if (typeof value === 'object') return JSON.stringify(value);
  return String(value);
}

function locateJsonError(text, error) {
  const message = error.message || 'Invalid JSON';
  const match = message.match(/position\s+(\d+)/i);
  if (!match) return { message, line: null, column: null };
  const position = Number(match[1]);
  const sliced = String(text ?? '').slice(0, position);
  const lines = sliced.split(/\n/);
  return {
    message,
    line: lines.length,
    column: lines[lines.length - 1].length + 1
  };
}
