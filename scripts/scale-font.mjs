// Makes a font draw larger at the same font size, by lowering its units per em.
//
//   node scripts/scale-font.mjs <in.ttf> <out.ttf> <factor>
//
// Used for Arcade's Handjet, which is small for its size: scaled by 1.2 it fits the text
// sizes the other themes use. See assets/fonts/handjet.

import { readFileSync, writeFileSync } from "node:fs";

const [, , input, output, factor] = process.argv;
const font = Buffer.from(readFileSync(input));

const tables = Array.from({ length: font.readUInt16BE(4) }, (_, i) => {
  const entry = 12 + i * 16;
  return {
    entry,
    tag: font.toString("latin1", entry, entry + 4),
    offset: font.readUInt32BE(entry + 8),
    length: font.readUInt32BE(entry + 12),
  };
});

/** The sum of a range's 32-bit words, short ends padded with zeros. */
function checksum(start, length) {
  let sum = 0;
  for (let i = 0; i < length; i += 4) {
    const word = Buffer.alloc(4);
    font.copy(word, 0, start + i, Math.min(start + i + 4, start + length));
    sum = (sum + word.readUInt32BE(0)) >>> 0;
  }
  return sum;
}

const head = tables.find((table) => table.tag === "head");
const unitsPerEm = head.offset + 18;
font.writeUInt16BE(Math.round(font.readUInt16BE(unitsPerEm) / Number(factor)), unitsPerEm);

const adjustment = head.offset + 8;
font.writeUInt32BE(0, adjustment);
font.writeUInt32BE(checksum(head.offset, head.length), head.entry + 4);
font.writeUInt32BE((0xb1b0afba - checksum(0, font.length)) >>> 0, adjustment);

writeFileSync(output, font);
