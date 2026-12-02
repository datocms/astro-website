// @ts-check
// Writes src/components/PixelEmoji/drawings.json, the pixel emojis of
// PixelTwemoji 9x9 (AmberWat/PixelTwemojiMC-9) as SVG paths, and the licence
// of the set next to it.
// Usage: npm run generate-pixel-emoji
//
// To use a newer version of the set, change COMMIT and run the script again.
// The run replaces drawings.json: do not edit that file by hand.
// A change of the set must also change the credits of the emojis in
// src/pages/legal/credits.astro: the licence of the set requires them.
//
// The set is a resource pack of a Minecraft font. One PNG holds all the
// drawings in cells of 9 by 9 pixels. The font file gives the character of
// each cell, row by row. Minecraft cannot show a sequence of characters, thus
// the pack puts each sequence (a ZWJ sequence, a skin tone, a keycap) on a
// private character, and a remapping file gives the sequence of each one.
// The flags are in a different PNG, at two times the resolution: the script
// does not use them.

import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const COMMIT = '7814e6b086f04ca6ced218b194521f3d5a6077d4';
const RAW = `https://raw.githubusercontent.com/AmberWat/PixelTwemojiMC-9/${COMMIT}`;
const ATLAS = 'twemoji:font/emoji.png';
const OUT_DIR = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  '../src/components/PixelEmoji',
);

/** The side of the drawing, in cells. The component uses the same value. */
const GRID = 9;

/** @param {string} file */
async function fetchOrThrow(file) {
  const url = `${RAW}/${file}`;
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${response.status} for ${url}`);
  return response;
}

/**
 * Gets the key of an emoji: its code points in hex, without the variation
 * selector. 🧙‍♂️ gives 1f9d9-200d-2642. drawing.ts makes the same key.
 * @param {string} emoji
 */
function keyOf(emoji) {
  return [...emoji]
    .map((char) => (char.codePointAt(0) ?? 0).toString(16))
    .filter((codePoint) => codePoint !== 'fe0f')
    .join('-');
}

/**
 * Tells if a character is private. After the remapping, a private character
 * is a symbol of the pack, not an emoji.
 * @param {string} char
 */
function isPrivate(char) {
  const codePoint = char.codePointAt(0) ?? 0;
  return (codePoint >= 0xe000 && codePoint <= 0xf8ff) || codePoint >= 0xf0000;
}

const font = /** @type {{ providers: { file?: string; chars?: string[] }[] }} */ (
  await (await fetchOrThrow('assets/minecraft/font/default.json')).json()
);
const remappings = /** @type {Record<string, string>} */ (
  await (await fetchOrThrow('assets/emoji_remappings/lang/en_us.json')).json()
);
/** The sequence of each private character. */
const sequenceOf = new Map(Object.entries(remappings).map(([sequence, char]) => [char, sequence]));

const provider = font.providers.find((entry) => entry.file === ATLAS);
if (!provider?.chars) throw new Error(`The font has no provider for ${ATLAS}`);

const png = Buffer.from(
  await (await fetchOrThrow('assets/twemoji/textures/font/emoji.png')).arrayBuffer(),
);
const { data, info } = await sharp(png).ensureAlpha().raw().toBuffer({ resolveWithObject: true });

/**
 * Makes the SVG content of one cell of the atlas: one path for each colour.
 * An empty cell gives null.
 * @param {number} column
 * @param {number} row
 */
function drawingOf(column, row) {
  /** @param {number} x @param {number} y */
  const colourAt = (x, y) => {
    const offset = ((row * GRID + y) * info.width + column * GRID + x) * 4;
    if ((data[offset + 3] ?? 0) < 128) return null;
    return (
      '#' +
      [0, 1, 2]
        .map((channel) => (data[offset + channel] ?? 0).toString(16).padStart(2, '0'))
        .join('')
    );
  };

  /** @type {Map<string, string>} */
  const paths = new Map();
  for (let y = 0; y < GRID; y++) {
    for (let x = 0; x < GRID;) {
      const colour = colourAt(x, y);
      if (!colour) {
        x++;
        continue;
      }
      let run = 1;
      while (x + run < GRID && colourAt(x + run, y) === colour) run++;
      const cells = `M${x} ${y}h${run}v1h-${run}z`;
      paths.set(colour, (paths.get(colour) ?? '') + cells);
      x += run;
    }
  }
  if (paths.size === 0) return null;

  return [...paths].map(([colour, d]) => `<path fill="${colour}" d="${d}"/>`).join('');
}

/** @type {[string, string][]} */
const entries = [];
provider.chars.forEach((chars, row) => {
  // The spread divides the row into characters, not into UTF-16 units.
  [...chars].forEach((char, column) => {
    const emoji = sequenceOf.get(char) ?? char;
    if (char === '\u0000' || isPrivate(emoji)) return;
    const drawing = drawingOf(column, row);
    if (drawing) entries.push([keyOf(emoji), drawing]);
  });
});

// The sort keeps the diff of a new version small.
entries.sort(([a], [b]) => a.localeCompare(b));

mkdirSync(OUT_DIR, { recursive: true });
writeFileSync(
  path.join(OUT_DIR, 'drawings.json'),
  `{\n${entries.map(([key, body]) => `${JSON.stringify(key)}:${JSON.stringify(body)}`).join(',\n')}\n}\n`,
);
const licence = await fetchOrThrow('LICENSE');
writeFileSync(path.join(OUT_DIR, 'LICENSE'), await licence.text());

console.log(`${entries.length} drawings written from ${COMMIT.slice(0, 7)}`);
