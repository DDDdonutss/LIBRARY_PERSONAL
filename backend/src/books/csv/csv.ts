export const BYTE_ORDER_MARK = '\uFEFF';

const QUOTE = '"';
const FIELD_NEEDING_QUOTES = /[",\r\n]/;
const FORMULA_TRIGGER = /^[=+\-@\t\r]/;
const FORMULA_GUARD = "'";

export class CsvSyntaxError extends Error {}

export function toCsvRow(fields: string[]): string {
  return fields.map(quoteIfNeeded).join(',');
}

export function parseCsv(text: string): string[][] {
  const content = text.startsWith(BYTE_ORDER_MARK) ? text.slice(1) : text;
  const delimiter = detectDelimiter(content);
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let quoted = false;

  for (let index = 0; index < content.length; index++) {
    const char = content[index];

    if (quoted) {
      if (char !== QUOTE) {
        field += char;
      } else if (content[index + 1] === QUOTE) {
        field += QUOTE;
        index++;
      } else {
        quoted = false;
      }
    } else if (char === QUOTE && field === '') {
      quoted = true;
    } else if (char === delimiter) {
      row.push(field);
      field = '';
    } else if (char === '\r' || char === '\n') {
      if (char === '\r' && content[index + 1] === '\n') index++;
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += char;
    }
  }

  if (quoted) {
    throw new CsvSyntaxError('Tanda kutip tidak ditutup');
  }
  if (field !== '' || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

export function protectFormula(value: string): string {
  return FORMULA_TRIGGER.test(value) ? `${FORMULA_GUARD}${value}` : value;
}

export function unprotectFormula(value: string): string {
  const guarded =
    value.startsWith(FORMULA_GUARD) && FORMULA_TRIGGER.test(value.slice(1));
  return guarded ? value.slice(1) : value;
}

function quoteIfNeeded(field: string): string {
  return FIELD_NEEDING_QUOTES.test(field)
    ? `${QUOTE}${field.replaceAll(QUOTE, QUOTE + QUOTE)}${QUOTE}`
    : field;
}

function detectDelimiter(content: string): string {
  let commas = 0;
  let semicolons = 0;
  let quoted = false;

  for (const char of content) {
    if (char === QUOTE) {
      quoted = !quoted;
    } else if (!quoted && (char === '\n' || char === '\r')) {
      break;
    } else if (!quoted && char === ',') {
      commas++;
    } else if (!quoted && char === ';') {
      semicolons++;
    }
  }

  return semicolons > commas ? ';' : ',';
}
