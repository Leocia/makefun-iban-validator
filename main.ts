// Fastest bulk IBAN checksum validator: pure JS, single byte pass.
// One packed table T[byte] = val | mul<<6 | cntAdd<<15, where val/mul expand
// a character to its mod-97 contribution (digit: val, x10; letter: 10-35,
// x100; space/newline: identity), and cntAdd counts non-space characters
// (1001 for an invalid byte, which pushes the line length out of range).
// RED[x] = x % 97 for x < 9735, so each character costs a table load, a
// multiply-add and a RED load. The first four characters accumulate into
// `head`, the rest into `rem`; the rearranged IBAN value is rem*27 + head
// (27 = 10^6 mod 97). Answers are fixed-width 12-byte lines (trailing
// spaces are not judged), stored as three 32-bit words.
const fs = require('fs');
const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const entries = fs.readdirSync(inDir);
const name = entries.find(n => n.endsWith('.in')) || entries[0];
const raw = fs.readFileSync(inDir + '/' + name);
const len = raw.length;
const buf = new Uint8Array(raw.buffer, raw.byteOffset, len);

const MUL = new Uint8Array(256);
const T = new Int32Array(256);
for (let b = 0; b < 256; b++) {
  let val = 0, mul = 1, cntAdd = 0;
  if (b >= 48 && b <= 57) { val = b - 48; mul = 10; cntAdd = 1; }
  else if ((b >= 65 && b <= 90) || (b >= 97 && b <= 122)) {
    val = (b | 32) - 87; mul = 100; cntAdd = 1;
  } else if (b !== 32 && b !== 10) cntAdd = 1001;
  MUL[b] = mul === 1 ? 0 : mul;
  T[b] = val | (mul << 6) | (cntAdd << 15);
}
const RED = new Uint8Array(9735);
for (let i = 0; i < 97; i++) RED[i] = i;
for (let n = 97; n < 9735; n *= 2) RED.copyWithin(n, 0, Math.min(n, 9735 - n));

const out = Buffer.allocUnsafe(len * 12 + 16);
const out32 = new Int32Array(out.buffer, out.byteOffset, (len * 12 + 16) >> 2);
let oi = 0, cnt = 0, rem = 0, head = 0;
const hb = new Uint8Array(4);

for (let i = 0; i < len; i++) {
  const b = buf[i], t = T[b];
  if (cnt < 4) { hb[cnt] = b; head = RED[head * ((t >> 6) & 127) + (t & 63)]; }
  else rem = RED[rem * ((t >> 6) & 127) + (t & 63)];
  cnt += t >> 15;
  if (b === 10) {
    const h0 = hb[0], h1 = hb[1];
    const ccOk = MUL[h0] === 100 && MUL[h1] === 100;
    const valid = cnt >= 15 && cnt <= 34 && ccOk &&
      MUL[hb[2]] === 10 && MUL[hb[3]] === 10 && (rem * 27 + head) % 97 === 1;
    out32[oi++] = (ccOk ? h0 & ~32 : 88) | ((ccOk ? h1 & ~32 : 88) << 8) |
      (32 << 16) | ((valid ? 86 : 73) << 24);
    if (valid) {
      out32[oi++] = 65 | (76 << 8) | (73 << 16) | (68 << 24);   // ALID
      out32[oi++] = 32 | (32 << 8) | (32 << 16) | (10 << 24);   // ___LF
    } else {
      out32[oi++] = 78 | (86 << 8) | (65 << 16) | (76 << 24);   // NVAL
      out32[oi++] = 73 | (68 << 8) | (32 << 16) | (10 << 24);   // ID_LF
    }
    cnt = 0; rem = 0; head = 0;
  }
}
try { fs.mkdirSync(outDir); } catch {}
fs.writeFileSync(outDir + '/' + name.replace(/\.in$/, '.out'), out.subarray(0, oi * 4));
