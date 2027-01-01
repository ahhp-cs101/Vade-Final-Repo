// Run on Vite output before packaging. Track the browser's initial module
// requests separately from optional PDF, OCR and formula rendering assets.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';

const read = file => readFileSync(`dist/${file}`);
const html = read('index.html').toString();
const sw = read('sw.js').toString();
const scripts = new Set(Array.from(html.matchAll(/(?:src|href)="\/(assets\/[^"]+\.js)"/g), m => m[1]));
assert.ok([...scripts].some(file => file.startsWith('assets/index-')), 'Missing entry module');
let raw = 0;
let gzip = 0;
for (const file of scripts) {
  const bytes = read(file);
  raw += bytes.length;
  gzip += gzipSync(bytes).length;
  assert.doesNotMatch(file, /\/(scannedPageOcr|pdfReflowEngine|mathjaxRenderer|pdfjs-vendor|pdf-lib-vendor)-/);
}
console.log(`Initial JavaScript: ${scripts.size} modules, ${raw} bytes (${gzip} gzip)`);
assert.ok(raw <= 900_000 && gzip <= 290_000, 'Initial JS exceeds the reviewed startup budget');

for (const file of [...scripts, 'index.html', 'pdf.worker.min.mjs', 'ocr/worker.min.js',
  'ocr/core.wasm.js', 'ocr/eng.traineddata']) {
  assert.ok(read(file).length, `Empty ${file}`);
  assert.ok(sw.includes(`"${file}"`), `Missing offline asset: ${file}`);
}
for (const file of ['mupdf-wasm.wasm', 'sql-wasm.wasm']) {
  assert.equal(read(file).toString('hex', 0, 4), '0061736d', `Invalid ${file}`);
}
console.log('Startup, PDF worker, OCR and WASM checks passed.');
