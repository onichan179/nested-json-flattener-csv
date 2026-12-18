// Fastest Nested JSON Flattener to Dotted CSV (Node 22, standard library).
// Reads the single /input/<id>.in file (a JSON array of objects), flattens
// nested plain objects into dotted columns, keeps arrays as compact JSON,
// sorts every column lexicographically (UTF-16 code units), and writes the
// CSV table to /output/<id>.out with LF line ends and minimal quoting.
//
// Speed notes: one JSON.parse, one walk per row into a null-prototype map,
// a single column registry, and the whole output assembled as one string.

import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const inputDir = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const inputName = readdirSync(inputDir).find((name) => name.endsWith('.in'));
if (!inputName) throw new Error('no .in file in ' + inputDir);
const rows = JSON.parse(readFileSync(join(inputDir, inputName), 'utf8'));

// Flatten one value into `cells` under `prefix`. Plain objects recurse with
// dotted keys; arrays stay compact JSON text; null/missing become ''.
function flatten(value, prefix, cells, columns) {
  if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
    const keys = Object.keys(value);
    for (let i = 0; i < keys.length; i++) {
      const key = keys[i];
      flatten(value[key], prefix === '' ? key : prefix + '.' + key, cells, columns);
    }
    return;
  }
  let text;
  if (value === null || value === undefined) text = '';
  else if (Array.isArray(value)) text = JSON.stringify(value);
  else if (typeof value === 'string') text = value;
  else text = String(value); // numbers keep JS form (1e+21, 1e-7), booleans true/false
  cells[prefix] = text;
  if (columns[prefix] === undefined) columns[prefix] = true;
}

const columns = Object.create(null);
const flatRows = new Array(rows.length);
for (let r = 0; r < rows.length; r++) {
  const cells = Object.create(null);
  flatten(rows[r], '', cells, columns);
  flatRows[r] = cells;
}

// Lexicographic by UTF-16 code unit — exactly what default sort() does.
const header = Object.keys(columns).sort();

// Quote exactly when a field holds a comma, quote, LF or CR; double quotes.
const NEEDS_QUOTE = /[",\n\r]/;
function field(text) {
  if (!NEEDS_QUOTE.test(text)) return text;
  return '"' + (text.includes('"') ? text.replaceAll('"', '""') : text) + '"';
}

const lines = new Array(flatRows.length + 1);
lines[0] = header.map(field).join(',');
for (let r = 0; r < flatRows.length; r++) {
  const cells = flatRows[r];
  const parts = new Array(header.length);
  for (let c = 0; c < header.length; c++) {
    const value = cells[header[c]];
    parts[c] = value === undefined ? '' : field(value);
  }
  lines[r + 1] = parts.join(',');
}

mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, inputName.slice(0, -3) + '.out'), lines.join('\n') + '\n');
