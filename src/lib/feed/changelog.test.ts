import { describe, expect, it } from 'vitest';
import type { FragmentOf } from '~/lib/datocms/graphql';
import { changelogFeedContent, type ChangelogFeedItemFragment } from './changelog';

const options = {
  entryUrl: 'https://www.datocms.com/product-updates/an-entry',
  watchVideoLabel: 'Watch the video',
};

const span = (value: string, marks?: string[]) => ({ type: 'span', value, marks });

/** An entry as the CDA gives it: the data of the fragments, without the masks. */
function entry(children: unknown[], records: { links?: unknown[]; blocks?: unknown[] } = {}) {
  return {
    content: {
      value: { schema: 'dast', document: { type: 'root', children } },
      links: records.links ?? [],
      blocks: records.blocks ?? [],
    },
  } as unknown as FragmentOf<typeof ChangelogFeedItemFragment>;
}

describe('changelogFeedContent', () => {
  it('keeps the structure of the content: paragraphs, headings, lists and code', () => {
    const { html } = changelogFeedContent(
      entry([
        { type: 'paragraph', children: [span('First.')] },
        { type: 'heading', level: 3, children: [span('A title')] },
        {
          type: 'list',
          style: 'bulleted',
          children: [
            { type: 'listItem', children: [{ type: 'paragraph', children: [span('One')] }] },
          ],
        },
        { type: 'code', language: 'graphql', code: '{\n  a < b\n}' },
        { type: 'paragraph', children: [span('Use '), span('ctx', ['code'])] },
      ]),
      options,
    );

    expect(html).toBe(
      '<p>First.</p><h3>A title</h3><ul><li><p>One</p></li></ul>' +
        '<pre data-language="graphql"><code>{\n  a &lt; b\n}</code></pre>' +
        '<p>Use <code>ctx</code></p>',
    );
  });

  it('gives the first paragraph as the summary, in plain text', () => {
    const { summary } = changelogFeedContent(
      entry([
        { type: 'heading', level: 3, children: [span('A title')] },
        {
          type: 'paragraph',
          children: [
            span('It ships '),
            { type: 'link', url: '/docs', children: [span('today', ['strong'])] },
            span('. '),
          ],
        },
        { type: 'paragraph', children: [span('More.')] },
      ]),
      options,
    );

    expect(summary).toBe('It ships today.');
  });

  it('makes each URL absolute', () => {
    const { html } = changelogFeedContent(
      entry(
        [
          {
            type: 'paragraph',
            children: [
              { type: 'link', url: '/docs/x#y', children: [span('a path')] },
              { type: 'link', url: '#here', children: [span('an anchor')] },
              { type: 'link', url: 'mailto:support@datocms.com', children: [span('a mail')] },
              {
                type: 'link',
                url: 'https://example.com/',
                meta: [{ id: 'rel', value: 'nofollow' }],
                children: [span('a site')],
              },
              {
                type: 'itemLink',
                item: 'doc',
                meta: [{ id: 'hash', value: '#part' }],
                children: [span('a record')],
              },
              { type: 'inlineItem', item: 'post' },
              { type: 'inlineItem', item: 'feature' },
            ],
          },
        ],
        {
          links: [
            {
              id: 'doc',
              __typename: 'DocPageRecord',
              title: 'A page',
              slug: 'page',
              parent: [{ slug: 'group' }],
            },
            { id: 'post', __typename: 'BlogPostRecord', title: 'A post', slug: 'a-post' },
            {
              id: 'feature',
              __typename: 'PlanFeatureRecord',
              name: 'A feature',
              moreDetailsUrl: null,
            },
          ],
        },
      ),
      options,
    );

    expect(html).toBe(
      '<p>' +
        '<a href="https://www.datocms.com/docs/x#y">a path</a>' +
        '<a href="https://www.datocms.com/product-updates/an-entry#here">an anchor</a>' +
        '<a href="mailto:support@datocms.com">a mail</a>' +
        '<a rel="nofollow" href="https://example.com/">a site</a>' +
        '<a href="https://www.datocms.com/docs/group/page#part">a record</a>' +
        '<a href="https://www.datocms.com/blog/a-post">A post</a>' +
        // A plan feature without a page of its own goes to the pricing table.
        '<a href="https://www.datocms.com/pricing">A feature</a>' +
        '</p>',
    );
  });

  it('keeps the text of a link to a record that is missing', () => {
    const { html } = changelogFeedContent(
      entry([
        {
          type: 'paragraph',
          children: [{ type: 'itemLink', item: 'gone', children: [span('the text')] }],
        },
      ]),
      options,
    );

    expect(html).toBe('<p>the text</p>');
  });

  it('draws an image, with its title as the caption', () => {
    const asset = (name: string, format = 'png') => ({
      format,
      url: `https://www.datocms-assets.com/205/${name}.${format}`,
      resizedUrl: `https://www.datocms-assets.com/205/${name}.${format}?auto=format&fit=max&w=1400`,
      alt: null,
      title: null,
    });
    const { html } = changelogFeedContent(
      entry(
        [
          { type: 'block', item: 'a' },
          { type: 'block', item: 'b' },
        ],
        {
          blocks: [
            {
              id: 'a',
              __typename: 'ImageRecord',
              asset: { ...asset('shot'), alt: 'The "new" UI', title: 'A caption' },
            },
            { id: 'b', __typename: 'ImageRecord', asset: asset('anim', 'gif') },
          ],
        },
      ),
      options,
    );

    expect(html).toBe(
      '<figure>' +
        '<img src="https://www.datocms-assets.com/205/shot.png?auto=format&amp;fit=max&amp;w=1400" alt="The &quot;new&quot; UI">' +
        '<figcaption>A caption</figcaption>' +
        '</figure>' +
        // A GIF keeps its URL: the parameters stop the animation.
        '<figure><img src="https://www.datocms-assets.com/205/anim.gif" alt=""></figure>',
    );
  });

  it('draws a video as its poster, with a link to the page of the entry', () => {
    const { html } = changelogFeedContent(
      entry([{ type: 'block', item: 'v' }], {
        blocks: [
          {
            id: 'v',
            __typename: 'InternalVideoRecord',
            video: {
              title: 'A demo',
              alt: null,
              video: {
                width: 1920,
                thumbnailUrl: 'https://image.mux.com/abc/thumbnail.jpg?time=2',
              },
            },
          },
        ],
      }),
      options,
    );

    expect(html).toBe(
      '<figure>' +
        `<a href="${options.entryUrl}"><img src="https://image.mux.com/abc/thumbnail.jpg?time=2&amp;width=1400" alt="A demo"></a>` +
        `<figcaption>A demo · <a href="${options.entryUrl}">Watch the video</a></figcaption>` +
        '</figure>',
    );
  });

  it('draws a prompt as code, and the tabs one below the other', () => {
    const { html } = changelogFeedContent(
      entry(
        [
          { type: 'block', item: 'p' },
          { type: 'block', item: 't' },
        ],
        {
          blocks: [
            { id: 'p', __typename: 'CopyPromptButtonBlockRecord', prompt: 'Add a <model>.' },
            {
              id: 't',
              __typename: 'TabsBlockRecord',
              tabs: [
                {
                  title: 'npm',
                  content: {
                    value: {
                      schema: 'dast',
                      document: {
                        type: 'root',
                        children: [
                          { type: 'code', code: 'npm i' },
                          { type: 'block', item: 'callout' },
                        ],
                      },
                    },
                    links: [],
                    // The feed leaves out a block that it does not draw.
                    blocks: [{ id: 'callout', __typename: 'DocCalloutRecord' }],
                  },
                },
                { title: 'Empty', content: null },
              ],
            },
          ],
        },
      ),
      options,
    );

    expect(html).toBe(
      '<pre>Add a &lt;model&gt;.</pre>' +
        '<p><strong>npm</strong></p><pre><code>npm i</code></pre>' +
        '<p><strong>Empty</strong></p>',
    );
  });

  it('writes an apostrophe as a numeric entity', () => {
    const { html, summary } = changelogFeedContent(
      entry([{ type: 'paragraph', children: [span("It's here")] }]),
      options,
    );

    expect(html).toBe('<p>It&#39;s here</p>');
    expect(summary).toBe("It's here");
  });
});
