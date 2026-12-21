const DELIMITERS = [',', ';', '\t'];

export function stripBom(text) {
  return text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
}

export function detectDelimiter(text) {
  const source = stripBom(String(text ?? ''));
  if (!source.trim()) return ',';

  let best = ',';
  let bestScore = -1;

  for (const delimiter of DELIMITERS) {
    let rows;
    try {
      rows = parseCsv(source, delimiter, { maxRows: 40, tolerateUnclosedQuote: true });
    } catch {
      continue;
    }
    if (!rows.length) continue;

    const widths = rows.map((row) => row.length);
    const counts = new Map();
    for (const width of widths) counts.set(width, (counts.get(width) || 0) + 1);

    let modeWidth = 1;
    let modeCount = 0;
    for (const [width, count] of counts) {
      if (count > modeCount || (count === modeCount && width > modeWidth)) {
        modeWidth = width;
        modeCount = count;
      }
    }

    if (modeWidth < 2) continue;
    const consistency = modeCount / rows.length;
    const score = consistency * 100 + modeWidth + (delimiter === '\t' ? 0.2 : 0);
    if (score > bestScore) {
      bestScore = score;
      best = delimiter;
    }
  }

  return best;
}

export function parseCsv(text, delimiter = ',', options = {}) {
  const source = stripBom(String(text ?? ''));
  const maxRows = options.maxRows ?? Infinity;
  const tolerateUnclosedQuote = Boolean(options.tolerateUnclosedQuote);
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;
  let i = 0;
  let line = 1;
  let column = 1;
  let fieldStartLine = 1;

  const pushField = () => {
    row.push(field);
    field = '';
    fieldStartLine = line;
  };

  const pushRow = () => {
    pushField();
    rows.push(row);
    row = [];
  };

  while (i < source.length) {
    const char = source[i];

    if (inQuotes) {
      if (char === '"') {
        if (source[i + 1] === '"') {
          field += '"';
          i += 2;
          column += 2;
          continue;
        }
        inQuotes = false;
        i += 1;
        column += 1;
        continue;
      }
      if (char === '\n') {
        field += '\n';
        i += 1;
        line += 1;
        column = 1;
        continue;
      }
      if (char === '\r') {
        i += 1;
        continue;
      }
      field += char;
      i += 1;
      column += 1;
      continue;
    }

    if (char === '"') {
      if (field === '') fieldStartLine = line;
      inQuotes = true;
      i += 1;
      column += 1;
      continue;
    }

    if (char === delimiter) {
      pushField();
      i += 1;
      column += 1;
      continue;
    }

    if (char === '\n') {
      pushRow();
      i += 1;
      line += 1;
      column = 1;
      if (rows.length >= maxRows) return rows;
      continue;
    }

    if (char === '\r') {
      i += 1;
      continue;
    }

    field += char;
    i += 1;
    column += 1;
  }

  if (inQuotes && !tolerateUnclosedQuote) {
    const error = new Error(`Unclosed quoted field starting at line ${fieldStartLine}`);
    error.line = fieldStartLine;
    error.column = column;
    error.code = 'UNCLOSED_QUOTE';
    throw error;
  }

  if (field.length > 0 || row.length > 0 || inQuotes) {
    pushRow();
  }

  return rows;
}

export function serializeCsv(rows, delimiter = ',', { newline = '\n' } = {}) {
  return rows
    .map((row) => row.map((cell) => quoteField(String(cell ?? ''), delimiter)).join(delimiter))
    .join(newline);
}

export function serializeTsv(rows) {
  return rows
    .map((row) =>
      row
        .map((cell) => {
          const value = String(cell ?? '');
          if (/[\t\n\r"]/.test(value)) return `"${value.replace(/"/g, '""')}"`;
          return value;
        })
        .join('\t')
    )
    .join('\n');
}

function quoteField(value, delimiter) {
  if (value.includes('"') || value.includes(delimiter) || value.includes('\n') || value.includes('\r')) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export function tableFromText(text, delimiter) {
  const resolved = delimiter && delimiter !== 'auto' ? delimiter : detectDelimiter(text);
  const rows = parseCsv(text, resolved);
  return { rows, delimiter: resolved };
}

export function delimiterLabel(delimiter) {
  if (delimiter === '\t') return 'TAB';
  if (delimiter === ';') return 'SEMICOLON';
  return 'COMMA';
}
