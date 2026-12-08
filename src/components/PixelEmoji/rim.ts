// The rim of a pixel drawing: one more cell around its silhouette, in a tone
// of the cell of the art next to it. The rim keeps a drawing visible on a
// ground of almost the same colour (white eyes on a light page, a black cat
// on a dark page). The styles show each cell of the rim only on such a ground
// (see style.module.css).

type Lab = [number, number, number];

/** The four cells next to a cell. */
const NEAR = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
] as const;

/** The side of a drawing, in cells. */
const GRID = 9;

function toLinear(value: number): number {
  const v = value / 255;
  return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
}

/** Converts a hex colour (#rrggbb) to OKLab. */
export function hexToOklab(hex: string): Lab {
  const n = Number.parseInt(hex.slice(1), 16);
  const r = toLinear((n >> 16) & 255);
  const g = toLinear((n >> 8) & 255);
  const b = toLinear(n & 255);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

/**
 * Gets the tone of the rim for a colour of the art. A dark cell gets a
 * lighter rim: a darker tone of black is not visible. Each other cell gets a
 * darker rim with a little more colour.
 */
export function rimTone([l, a, b]: Lab): Lab {
  return l < 0.42 ? [l + 0.26, a, b] : [l - (0.13 + 0.1 * l), a * 1.2, b * 1.2];
}

const key = (x: number, y: number) => `${x},${y}`;

/** Gets the colour of each cell of a drawing. */
function cellsOf(drawing: string): Map<string, string> {
  const cells = new Map<string, string>();
  // Both groups always match, thus the defaults are only for the types.
  for (const [, fill = '', d = ''] of drawing.matchAll(/<path fill="([^"]+)" d="([^"]+)"\/>/g)) {
    for (const [, x0, y, w] of d.matchAll(/M(\d+) (\d+)h(\d+)/g)) {
      for (let x = Number(x0); x < Number(x0) + Number(w); x++) cells.set(key(x, Number(y)), fill);
    }
  }
  return cells;
}

/**
 * Gets the empty cells that the outside of the drawing reaches, in the grid
 * with one more cell on each side. A hole of the drawing (the inside of a
 * ring) is not in the result: it gets no rim.
 */
function outsideOf(cells: Map<string, string>): Set<string> {
  const outside = new Set([key(-1, -1)]);
  const queue: [number, number][] = [[-1, -1]];
  for (let cell = queue.pop(); cell; cell = queue.pop()) {
    for (const [dx, dy] of NEAR) {
      const x = cell[0] + dx;
      const y = cell[1] + dy;
      const k = key(x, y);
      if (x < -1 || x > GRID || y < -1 || y > GRID || outside.has(k) || cells.has(k)) continue;
      outside.add(k);
      queue.push([x, y]);
    }
  }
  return outside;
}

const round = (value: number, digits: number) => Number(value.toFixed(digits));

const rims = new Map<string, string>();

/**
 * Gets the rim of a drawing, as SVG paths for the viewBox of the drawing.
 * The cells of the rim are outside the 9 by 9 cells: the SVG must show its
 * overflow. Each path is one tone. Its custom properties give the tone in
 * OKLab (--l, --a, --b) and the colour of the art next to it (--al, --aa,
 * --ab): the styles make the colour from them.
 */
export function pixelEmojiRim(drawing: string): string {
  const cached = rims.get(drawing);
  if (cached !== undefined) return cached;

  const cells = cellsOf(drawing);
  const outside = outsideOf(cells);

  // The colours of the art next to each cell of the rim.
  const near = new Map<string, Lab[]>();
  for (const [cell, fill] of cells) {
    const [x = 0, y = 0] = cell.split(',').map(Number);
    for (const [dx, dy] of NEAR) {
      const k = key(x + dx, y + dy);
      if (!outside.has(k)) continue;
      near.set(k, [...(near.get(k) ?? []), hexToOklab(fill)]);
    }
  }

  // One path for each tone.
  const paths = new Map<string, string>();
  for (const [cell, colours] of near) {
    const art = [0, 1, 2].map(
      (i) => colours.reduce((sum, colour) => sum + (colour[i] ?? 0), 0) / colours.length,
    ) as Lab;
    const [l, a, b] = rimTone(art);
    const style =
      `--l:${round(l, 2)};--a:${round(a, 2)};--b:${round(b, 2)};` +
      `--al:${round(art[0], 2)};--aa:${round(art[1], 2)};--ab:${round(art[2], 2)}`;
    const [x, y] = cell.split(',');
    paths.set(style, `${paths.get(style) ?? ''}M${x} ${y}h1v1h-1z`);
  }

  const rim = [...paths].map(([style, d]) => `<path data-rim style="${style}" d="${d}"/>`).join('');
  rims.set(drawing, rim);
  return rim;
}
