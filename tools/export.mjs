// Makes PNG (1500 px wide) and SVG files of Nobodies, for the copy in Google Drive.
//   npm install --no-save @resvg/resvg-js
//   node tools/export.mjs <first> <last> <outdir>
// Numbers 1-8999 are regular Nobodies, 9001 and up are Christmas ones (X-mas 001 = 9001).
// Prints one JSON line per Nobody: {no, label, name, traits, paper, file}, ready for the sheet.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Resvg } from '@resvg/resvg-js';
import { nobody, traitsOf, pad, setXmasMax, XMAS_FROM } from '../assets/nobody.js';

const [first, last, out] = [Number(process.argv[2]), Number(process.argv[3]), process.argv[4]];
if (!first || !last || !out) { console.error('usage: node tools/export.mjs <first> <last> <outdir>'); process.exit(1); }
if (last >= XMAS_FROM) setXmasMax(last);
mkdirSync(join(out, 'png'), { recursive: true }); mkdirSync(join(out, 'svg'), { recursive: true });
for (let n = first; n <= last; n++) {
  const b = nobody(n);
  const base = b.xmas ? 'X-mas-' + pad(n - XMAS_FROM + 1) + ' ' + b.name : b.num + ' ' + b.name;
  writeFileSync(join(out, 'svg', base + '.svg'), b.svg);
  const png = new Resvg(b.svg, { fitTo: { mode: 'width', value: 1500 }, background: b.paper }).render().asPng();
  writeFileSync(join(out, 'png', base + '.png'), png);
  console.log(JSON.stringify({ no: n, label: b.label, name: b.name, traits: traitsOf(n).map(t => t.label).join(', '), paper: b.paper, file: base + '.png' }));
}
