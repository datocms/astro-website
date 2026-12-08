import drawings from './drawings.json';

/**
 * Gets the pixel drawing of an emoji, as the paths of an SVG with 9 by 9
 * cells. An emoji without a drawing gives undefined.
 */
export function pixelEmojiDrawing(emoji: string): string | undefined {
  // The key has the code points of the emoji, without the variation selector.
  const key = [...emoji]
    .map((char) => char.codePointAt(0)?.toString(16))
    .filter((codePoint) => codePoint !== 'fe0f')
    .join('-');
  return (drawings as Record<string, string>)[key];
}

/**
 * Gets the viewBox of a drawing: all the 9 by 9 cells, or, with `trim`, only
 * the columns that have art.
 */
export function pixelEmojiViewBox(drawing: string, trim: boolean): string {
  if (!trim) return '0 0 9 9';
  const runs = [...drawing.matchAll(/M(\d+) \d+h(\d+)/g)];
  const left = Math.min(...runs.map(([, x]) => Number(x)));
  const right = Math.max(...runs.map(([, x, w]) => Number(x) + Number(w)));
  return `${left} 0 ${right - left} 9`;
}
