import { describe, expect, it } from 'vitest';
import { pixelEmojiDrawing } from './drawing';
import { hexToOklab, pixelEmojiRim, rimTone } from './rim';

/** The cells of the paths of a rim. */
function rimCells(rim: string): string[] {
  return [...rim.matchAll(/M(-?\d+) (-?\d+)h1/g)].map(([, x, y]) => `${x},${y}`);
}

describe('hexToOklab', () => {
  it('gives the lightness of white and of black', () => {
    expect(hexToOklab('#ffffff')[0]).toBeCloseTo(1, 3);
    expect(hexToOklab('#000000')[0]).toBeCloseTo(0, 3);
  });
});

describe('rimTone', () => {
  it('gives a darker rim to a light cell', () => {
    expect(rimTone([0.97, 0, 0])[0]).toBeLessThan(0.8);
  });

  it('gives a lighter rim to a dark cell', () => {
    expect(rimTone([0.2, 0, 0])[0]).toBeGreaterThan(0.4);
  });
});

describe('pixelEmojiRim', () => {
  it('puts one cell around a cell of the art', () => {
    const rim = pixelEmojiRim('<path fill="#ffffff" d="M4 4h1v1h-1z"/>');
    expect(rimCells(rim).sort()).toEqual(['3,4', '4,3', '4,5', '5,4']);
    expect(rim).toContain('data-rim style="--l:');
    // The colour of the art next to the rim: white.
    expect(rim).toContain('--al:1;--aa:0;--ab:0"');
  });

  it('goes out of the 9 by 9 cells', () => {
    const rim = pixelEmojiRim('<path fill="#000000" d="M0 0h9v1h-9z"/>');
    expect(rimCells(rim)).toContain('-1,0');
    expect(rimCells(rim)).toContain('9,0');
    expect(rimCells(rim)).toContain('0,-1');
  });

  it('puts no rim in a hole of the drawing', () => {
    // A square of 3 by 3 cells with an empty centre.
    const ring = '<path fill="#ff0000" d="M3 3h3v1h-3zM3 4h1v1h-1zM5 4h1v1h-1zM3 5h3v1h-3z"/>';
    expect(rimCells(pixelEmojiRim(ring))).not.toContain('4,4');
    expect(rimCells(pixelEmojiRim(ring))).toHaveLength(12);
  });

  it('gives one path for each tone', () => {
    const rim = pixelEmojiRim(pixelEmojiDrawing('👀') ?? '');
    const styles = [...rim.matchAll(/style="([^"]+)"/g)].map(([, style]) => style);
    expect(styles.length).toBeGreaterThan(0);
    expect(new Set(styles).size).toBe(styles.length);
  });
});
