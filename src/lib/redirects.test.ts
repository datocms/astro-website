import { describe, expect, it } from 'vitest';
import { markdownRedirect, redirectTarget } from './redirects.ts';

describe('redirectTarget()', () => {
  it('gives the target of an exact path', () => {
    expect(redirectTarget('/customers')).toBe('/case-studies');
  });

  it('keeps the rest of the path for a [...rest] pattern', () => {
    expect(redirectTarget('/changelog/abc')).toBe('/product-updates/abc');
    expect(redirectTarget('/marketplace/plugins/i/foo')).toBe('/plugins/i/foo');
  });

  it('gives undefined for a path with no redirect', () => {
    expect(redirectTarget('/pricing')).toBeUndefined();
  });
});

describe('markdownRedirect()', () => {
  it('gives the Markdown URL of the target, with no fragment', () => {
    expect(markdownRedirect('/customers')).toBe('/case-studies.md');
    expect(markdownRedirect('/features/visual-editing')).toBe('/editor-experience.md');
  });

  it('gives undefined for a path with no redirect', () => {
    expect(markdownRedirect('/pricing')).toBeUndefined();
  });
});
