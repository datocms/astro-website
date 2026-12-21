import css from 'style-object-to-css-string';
import symbolSvg from '~/assets/logo/symbol.svg?raw';
import wordmarkSvg from '~/assets/logo/wordmark.svg?raw';

/**
 * A text in the markup. The escape stops a `<` of the text from opening a
 * tag. satori-html does not decode the entities, thus `decode` in the card
 * gives the characters back after the parse.
 */
export function escape(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/** The ratio of the view box of the wordmark: width / height. */
const [, , viewWidth, viewHeight] = wordmarkSvg
  .match(/viewBox="([^"]+)"/)![1]!
  .split(/\s+/)
  .map(Number);
const ratio = viewWidth! / viewHeight!;

/**
 * The DatoCMS wordmark in one colour, at a width or a height. satori reads
 * the size of an image from its style, not from its attributes.
 */
export function wordmark(color: string, size: { width: number } | { height: number }): string {
  const width = 'width' in size ? size.width : Math.round(size.height * ratio);
  const height = 'height' in size ? size.height : Math.round(size.width / ratio);
  const svg = wordmarkSvg.replace(/currentColor/g, color);
  return `<img src="data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}" style="${css({ width: `${width}px`, height: `${height}px` })}" />`;
}

/** The DatoCMS symbol (the D) in one colour, at a height. */
export function symbol(color: string, height: number): string {
  const [, , w, h] = symbolSvg
    .match(/viewBox="([^"]+)"/)![1]!
    .split(/\s+/)
    .map(Number);
  const svg = symbolSvg.replace(/currentColor/g, color);
  return `<img src="data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}" style="${css({ width: `${Math.round((height * w!) / h!)}px`, height: `${height}px` })}" />`;
}

/** The size of a chip: the text and the height of the pill. */
export const CHIP = { size: 30, height: 58 };

/** A chip: a text in a pill with an outline of the colour of the border of its ground. */
export function chip(text: string, border: string): string {
  return `<div style="${css({
    display: 'flex',
    alignItems: 'center',
    height: `${CHIP.height}px`,
    padding: '0 22px',
    borderRadius: '9999px',
    border: `2px solid ${border}`,
    fontSize: `${CHIP.size}px`,
    lineHeight: 1,
    letterSpacing: '-0.01em',
    whiteSpace: 'nowrap',
  })}">${escape(text)}</div>`;
}

/** The mean advance of a character of ABC Oracle Medium with the tracking of the title, in em. */
export const ADVANCE = 0.5;

/** The tracking of the title, in em. Each character gets it. */
const TRACKING = -0.04;

/**
 * The advance of each character of ABC Oracle Medium, in em, with no
 * tracking: the values of the font file (`advanceWidth / unitsPerEm`).
 * Read them again from the file if the font changes.
 */
// prettier-ignore
const ADVANCES: Record<string, number> = {
  "0": 0.642,
  "1": 0.395,
  "2": 0.602,
  "3": 0.597,
  "4": 0.632,
  "5": 0.592,
  "6": 0.617,
  "7": 0.499,
  "8": 0.622,
  "9": 0.618,
  " ": 0.225,
  "!": 0.28,
  "\"": 0.406,
  "#": 0.658,
  "$": 0.62,
  "%": 0.924,
  "&": 0.703,
  "'": 0.227,
  "(": 0.332,
  ")": 0.332,
  "*": 0.52,
  "+": 0.565,
  ",": 0.257,
  "-": 0.376,
  ".": 0.255,
  "/": 0.456,
  ":": 0.257,
  ";": 0.276,
  "<": 0.579,
  "=": 0.583,
  ">": 0.58,
  "?": 0.535,
  "@": 0.878,
  "A": 0.665,
  "B": 0.624,
  "C": 0.736,
  "D": 0.724,
  "E": 0.623,
  "F": 0.559,
  "G": 0.788,
  "H": 0.723,
  "I": 0.291,
  "J": 0.547,
  "K": 0.688,
  "L": 0.52,
  "M": 0.897,
  "N": 0.754,
  "O": 0.804,
  "P": 0.609,
  "Q": 0.804,
  "R": 0.66,
  "S": 0.668,
  "T": 0.543,
  "U": 0.693,
  "V": 0.655,
  "W": 0.935,
  "X": 0.645,
  "Y": 0.622,
  "Z": 0.607,
  "[": 0.333,
  "\\": 0.456,
  "]": 0.333,
  "^": 0.518,
  "_": 0.59,
  "`": 0.6,
  "a": 0.561,
  "b": 0.614,
  "c": 0.558,
  "d": 0.614,
  "e": 0.585,
  "f": 0.379,
  "g": 0.608,
  "h": 0.577,
  "i": 0.262,
  "j": 0.262,
  "k": 0.562,
  "l": 0.263,
  "m": 0.864,
  "n": 0.577,
  "o": 0.597,
  "p": 0.614,
  "q": 0.614,
  "r": 0.39,
  "s": 0.528,
  "t": 0.363,
  "u": 0.569,
  "v": 0.522,
  "w": 0.794,
  "x": 0.524,
  "y": 0.528,
  "z": 0.483,
  "{": 0.354,
  "|": 0.289,
  "}": 0.354,
  "~": 0.502,
  "’": 0.244,
  "‘": 0.249,
  "“": 0.439,
  "”": 0.434,
  "—": 0.886,
  "–": 0.611,
  "…": 0.765,
  "é": 0.585,
  "è": 0.585,
  "à": 0.561,
  "ò": 0.597,
  "ù": 0.569,
  "ü": 0.569,
  "ö": 0.597,
  "ä": 0.561,
  "ß": 0.6,
  "ç": 0.558,
};

/** The advance of a character that is not in `ADVANCES`, in em. */
const OTHER = 0.6;

/**
 * The width of a text in mean characters (`ADVANCE`), with the advances of
 * the font and the tracking of the title. The result is near the width that
 * satori gives: the lines of the title then wrap where the card puts them.
 */
export function units(text: string): number {
  let em = 0;
  for (const char of text) em += (ADVANCES[char] ?? OTHER) + TRACKING;
  return em / ADVANCE;
}
