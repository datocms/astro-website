import { describe, expect, it } from 'vitest';
import { extractSeoPreview } from './seoPreview';

const options = {
  websitePath: '/blog/a-post',
  publicOrigin: 'https://www.datocms.com',
  draftHostname: 'www-draft.datocms.com',
};

const page = (head: string) => `<!doctype html><html><head>${head}</head><body></body></html>`;

describe('extractSeoPreview()', () => {
  it('reads the share tags of the page', () => {
    const html = page(`
      <title>A post — DatoCMS Blog</title>
      <meta name="description" content="The meta description" />
      <meta property="og:title" content="A post" />
      <meta property="og:description" content="The share description" />
      <meta property="og:image" content="https://www-draft.datocms.com/og-card/index.png?v=3&amp;data=abc" />
      <meta name="twitter:card" content="summary_large_image" />
      <link rel="canonical" href="https://www-draft.datocms.com/blog/a-post" />
    `);

    expect(extractSeoPreview(html, options)).toEqual({
      title: 'A post',
      description: 'The share description',
      url: 'https://www.datocms.com/blog/a-post',
      imageUrl: 'https://www.datocms.com/og-card/index.png?v=3&data=abc',
      twitterCard: 'summary_large_image',
    });
  });

  it('uses the title and the meta description when the og tags are missing', () => {
    const html = page(`
      <title>Tom &amp; Jerry — DatoCMS</title>
      <meta name="description" content="Say &quot;hi&quot;" />
    `);

    expect(extractSeoPreview(html, options)).toEqual({
      title: 'Tom & Jerry — DatoCMS',
      description: 'Say "hi"',
      url: 'https://www.datocms.com/blog/a-post',
    });
  });

  it('uses a canonical that points to the public host', () => {
    const html = page(`<link rel="canonical" href="https://www.datocms.com/blog/other" />`);

    expect(extractSeoPreview(html, options).url).toBe('https://www.datocms.com/blog/other');
  });

  it('ignores a canonical that points to a different site', () => {
    const html = page(`<link rel="canonical" href="https://example.com/a-post" />`);

    expect(extractSeoPreview(html, options).url).toBe('https://www.datocms.com/blog/a-post');
  });

  it('keeps an image of a different host as it is', () => {
    const html = page(
      `<meta property="og:image" content="https://www.datocms-assets.com/1/cover.png" />`,
    );

    expect(extractSeoPreview(html, options).imageUrl).toBe(
      'https://www.datocms-assets.com/1/cover.png',
    );
  });

  it('ignores a twitter:card with an unknown value', () => {
    const html = page(`<meta name="twitter:card" content="player" />`);

    expect(extractSeoPreview(html, options)).not.toHaveProperty('twitterCard');
  });

  it('removes the stega encoding from the values', () => {
    // Content Link hides its data in a run of zero-width characters.
    const html = page(
      `<meta property="og:title" content="A post\u200b\u200c\u200d\ufeff\u200b" />`,
    );

    expect(extractSeoPreview(html, options).title).toBe('A post');
  });
});
