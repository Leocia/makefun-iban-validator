import * as fs from 'node:fs';
const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const entries = fs.readdirSync(inDir);
const name = entries.find((n) => n.endsWith('.in')) || entries[0];
const buf = fs.readFileSync(inDir + '/' + name);
let lines = 0;
for (let i = 0; i < buf.length; i++) if (buf[i] === 10) lines++;
if (buf.length && buf[buf.length - 1] !== 10) lines++;
const out = Buffer.alloc(lines * 11);
let o = 0;
let pos = 0; // non-space chars in current line
let c0 = 0, c1 = 0; // upper-case codes if ASCII letters else 0
let ok = true;
let rem = 0;
const first = [0, 0, 0, 0]; // encoded values of first 4 chars: digit 0-9, letter 10-35, -1 invalid
function endLine() {
  let valid = ok && pos >= 15 && pos <= 34 && c0 && c1;
  if (valid) {
    let r = rem;
    for (let i = 0; i < 4; i++) {
      const v = first[i];
      r = v < 10 ? (r * 10 + v) % 97 : (r * 100 + v) % 97;
    }
    valid = r === 1;
  }
  out[o++] = c0 && c1 ? c0 : 88;
  out[o++] = c0 && c1 ? c1 : 88;
  out[o++] = 32;
  // Write the verdict as raw bytes: avoids a Buffer.write call per line.
  if (valid) { out[o++] = 86; out[o++] = 65; out[o++] = 76; out[o++] = 73; out[o++] = 68; out[o++] = 10; }
  else { out[o++] = 73; out[o++] = 78; out[o++] = 86; out[o++] = 65; out[o++] = 76; out[o++] = 73; out[o++] = 68; out[o++] = 10; }
  pos = 0; c0 = 0; c1 = 0; ok = true; rem = 0;
}
for (let i = 0; i < buf.length; i++) {
  const b = buf[i];
  if (b === 10) { endLine(); continue; }
  if (b === 32) continue;
  if (b >= 128) {
    if ((b & 0xc0) !== 0x80) { // UTF-8 leading byte = one character
      if (pos < 4) first[pos] = -1;
      pos++; ok = false;
    }
    continue;
  }
  let v = -1; // encoded value
  let letter = 0;
  if (b >= 48 && b <= 57) v = b - 48;
  else if (b >= 65 && b <= 90) { letter = b; v = b - 55; }
  else if (b >= 97 && b <= 122) { letter = b - 32; v = b - 87; }
  if (pos === 0) { c0 = letter; if (!letter) ok = false; }
  else if (pos === 1) { c1 = letter; if (!letter) ok = false; }
  else if (pos === 2 || pos === 3) { if (v < 0 || v > 9) ok = false; }
  else if (v < 0) ok = false;
  if (pos < 4) first[pos] = v;
  else if (ok) rem = v < 10 ? (rem * 10 + v) % 97 : (rem * 100 + v) % 97;
  pos++;
}
if (buf.length && buf[buf.length - 1] !== 10) endLine();
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(outDir + '/' + name.replace(/\.in$/, '.out'), out.subarray(0, o));
