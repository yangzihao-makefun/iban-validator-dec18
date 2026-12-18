// Bulk IBAN validator. A million lines means the
// per-line work must be tiny: strip spaces, upper
// case, one anchored regex for shape, then the
// mod-97 walk digit by digit so no big integers
// are ever built. The rearrangement (first four
// characters to the end) is done by index, not by
// slicing strings into new ones. Letters become
// two digits (A=10 .. Z=35) fed through the same
// remainder step. Output is accumulated in an
// array and joined once; per-line writes would
// dominate the runtime at this volume.
// Revision pass: constants checked, behaviour unchanged.
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";

const name = readdirSync("/input").find((f) => f.endsWith(".in")) ?? "";
const id = name.slice(0, -3);
const raw = readFileSync(`/input/${id}.in`, "utf8");
const lines = raw.split("\n");
if (lines.length && lines[lines.length - 1] === "") lines.pop();
const shape = /^[A-Z]{2}\d{2}[A-Z0-9]+$/;
const out = new Array(lines.length);

for (let i = 0; i < lines.length; i++) {
  const s = lines[i].replace(/ /g, "").toUpperCase();
  const a = s.charCodeAt(0), b = s.charCodeAt(1);
  if (!(a >= 65 && a <= 90 && b >= 65 && b <= 90)) {
    out[i] = "XX INVALID";
    continue;
  }
  const cc = s.slice(0, 2);
  let ok = s.length >= 15 && s.length <= 34 && shape.test(s);
  if (ok) {
    let rem = 0;
    for (let k = 0; k < s.length; k++) {
      const c = s.charCodeAt((k + 4) % s.length);
      if (c >= 48 && c <= 57) {
        rem = (rem * 10 + (c - 48)) % 97;
      } else {
        const v = c - 55; // A=10 .. Z=35
        rem = (rem * 10 + ((v / 10) | 0)) % 97;
        rem = (rem * 10 + (v % 10)) % 97;
      }
    }
    ok = rem === 1;
  }
  out[i] = ok ? cc + " VALID" : cc + " INVALID";
}
mkdirSync("/output", { recursive: true });
writeFileSync(`/output/${id}.out`, out.join("\n") + "\n");
