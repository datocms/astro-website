import { describe, expect, it } from 'vitest';
import { drawText } from './html';

// The pass itself runs on HTMLRewriter, which Node does not have:
// /dev/emoji-pass checks it. These tests cover the text of one text node.

describe('drawText', () => {
  it('gives the same text when there is no emoji', () => {
    expect(drawText('Tom &amp; Jerry', 'emoji inline')).toBe('Tom &amp; Jerry');
  });

  it('draws an emoji and keeps its character, hidden', () => {
    const out = drawText('Dropping &amp; next week 👀', 'emoji inline');
    expect(out.startsWith('Dropping &amp; next week <span class="emoji inline" data-trim')).toBe(
      true,
    );
    expect(out).toContain('aria-hidden="true"><svg viewBox="');
    expect(out.endsWith('</svg></span><span class="visuallyHidden">👀</span>')).toBe(true);
  });

  it('keeps an emoji without a drawing as a character', () => {
    expect(drawText('Made in 🇮🇹', 'emoji inline')).toBe('Made in 🇮🇹');
  });

  it('trims the drawing to the columns of its art', () => {
    const [, x, , width] = /viewBox="(\d+) (\d+) (\d+) 9"/.exec(drawText('❗', 'e')) ?? [];
    expect(Number(x)).toBeGreaterThan(0);
    expect(Number(width)).toBeLessThan(9);
  });
});
