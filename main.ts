// Whitespace Squeezer: fastest Node 22 normalizer.
//
// Reads the single file in the input directory (/input, or
// MAKEFUN_INPUT_DIR) and writes the normalized bytes to the output
// directory (/output, or MAKEFUN_OUTPUT_DIR) under the same id with a
// .out extension.
//
// The transform works on raw bytes, never decoding UTF-8: a blank is
// exactly space (32) or tab (9) and a line ends exactly at LF (10).
// Every other byte -- including the bytes of multi-byte characters,
// VT, FF, NBSP, U+2028/U+2029 and a BOM -- is ordinary content and is
// copied unchanged, so no Unicode whitespace rule can leak in.
//
// One pass, in place in the input buffer: the output is never longer
// than the input and the write index never passes the read index (an
// owed space is written only after its blank run has been consumed),
// so no unread byte is ever overwritten and no second buffer is
// allocated. Content stretches take a fast path: any byte above 32
// is content (space is 32; tab and LF are below it), so the inner
// copy loop needs a single comparison per byte. Bytes at or below 32
// other than space/tab/LF (VT, FF, ...) are content too and are
// handled one at a time. A blank run after content owes one space,
// paid only if more content follows on the same line; at LF or EOF
// the debt is dropped, which trims both ends of every line and
// empties blank-only lines while keeping every LF.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";

const inDir = process.env.MAKEFUN_INPUT_DIR ?? "/input";
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

const name = readdirSync(inDir)[0];
const buf = readFileSync(inDir + "/" + name);
const b = new Uint8Array(buf.buffer, buf.byteOffset, buf.length);
const n = b.length;

let i = 0;
let o = 0;
let pending = false;
while (i < n) {
  let c = b[i];
  if (c > 32) {
    if (pending) {
      b[o++] = 32;
      pending = false;
    }
    do {
      b[o++] = c;
      c = b[++i];
    } while (c > 32);
  } else if (c === 32 || c === 9) {
    do {
      c = b[++i];
    } while (c === 32 || c === 9);
    if (o > 0 && b[o - 1] !== 10) pending = true;
  } else if (c === 10) {
    b[o++] = 10;
    i++;
    pending = false;
  } else {
    if (pending) {
      b[o++] = 32;
      pending = false;
    }
    b[o++] = c;
    i++;
  }
}

writeFileSync(outDir + "/" + name.replace(/\.in$/, ".out"), buf.subarray(0, o));
