/*
 * The content of an entry of the changelog, for the RSS feed
 * (/product-changelog.xml).
 *
 * A feed reader shows the HTML of an item with its own styles, and it runs
 * no CSS and no script of the site. Thus the feed does not use the
 * components of the page (`ProductUpdate`): it makes plain HTML, with the
 * tags that each reader knows (`p`, `h3`, `ul`, `pre`, `a`, `img`,
 * `figure`), and each URL is absolute.
 */
import { stripStega } from '@datocms/astro';
import { defaultMetaTransformer } from 'datocms-structured-text-generic-html-renderer';
import { render as toHtml, renderNodeRule } from 'datocms-structured-text-to-html-string';
import { render as toPlainText } from 'datocms-structured-text-to-plain-text';
import { isDocument, isItemLink, isLink, isParagraph } from 'datocms-structured-text-utils';
import { CopyPromptButtonFragment } from '~/components/StructuredText/blocks/CopyPromptButton/graphql';
import { defaultInlineRecordFragments } from '~/components/StructuredText/inlineRecords';
import { graphql, readFragment, type FragmentOf, type ResultOf } from '~/lib/datocms/graphql';
import { muxThumbnailUrl } from '~/lib/muxThumbnailUrl';
import { recordLink, type LinkedRecord } from './recordLink';

/** The largest width of a picture in a feed: a column of 700px on a 2x screen. */
const IMAGE_WIDTH = 1400;

const FeedImageAssetFragment = graphql(/* GraphQL */ `
  fragment FeedImageAssetFragment on FileField {
    format
    url
    alt
    title
    # The width is a literal: keep it equal to IMAGE_WIDTH.
    resizedUrl: url(imgixParams: { auto: format, fit: max, w: 1400 })
  }
`);

// As on the page, imageNext (the image of the new product UI) wins over image.
const FeedImageFragment = graphql(
  /* GraphQL */ `
    fragment FeedImageFragment on ImageRecord {
      asset: image {
        ...FeedImageAssetFragment
      }
      nextAsset: imageNext {
        ...FeedImageAssetFragment
      }
    }
  `,
  [FeedImageAssetFragment],
);

const FeedVideoFileFragment = graphql(/* GraphQL */ `
  fragment FeedVideoFileFragment on VideoFileField {
    title
    alt
    video {
      width
      thumbnailUrl
    }
  }
`);

// As on the page, videoNext wins over video.
const FeedInternalVideoFragment = graphql(
  /* GraphQL */ `
    fragment FeedInternalVideoFragment on InternalVideoRecord {
      video {
        ...FeedVideoFileFragment
      }
      nextVideo: videoNext {
        ...FeedVideoFileFragment
      }
    }
  `,
  [FeedVideoFileFragment],
);

// The content of a tab accepts three blocks. The feed draws the images. It
// leaves out VideoRecord and DocCalloutRecord: the page has them.
const FeedTabsFragment = graphql(
  /* GraphQL */ `
    fragment FeedTabsFragment on TabsBlockRecord {
      tabs {
        ... on TabBlockRecord {
          title
          content {
            value
            links {
              ... on RecordInterface {
                id
                __typename
              }
              ...AcademyChapterInlineFragment
              ...AcademyCourseInlineFragment
              ...BlogPostInlineFragment
              ...ChangelogEntryInlineFragment
              ...CustomerStoryInlineFragment
              ...DocGroupInlineFragment
              ...DocPageInlineFragment
              ...FeatureInlineFragment
              ...PartnerInlineFragment
              ...PluginInlineFragment
              ...ProductComparisonInlineFragment
              ...ShowcaseProjectInlineFragment
              ...SuccessStoryInlineFragment
              ...TechPartnerInlineFragment
              ...TemplateDemoInlineFragment
              ...UserGuidesEpisodeInlineFragment
            }
            blocks {
              ... on RecordInterface {
                id
                __typename
              }
              ...FeedImageFragment
            }
          }
        }
      }
    }
  `,
  [FeedImageFragment, ...defaultInlineRecordFragments],
);

/**
 * The content of an entry. The links have the inline fragments only: an
 * inline fragment has the fields of the URL too, thus it serves a link to a
 * record and an inline record.
 */
export const ChangelogFeedItemFragment = graphql(
  /* GraphQL */ `
    fragment ChangelogFeedItemFragment on ChangelogEntryRecord {
      content {
        value
        links {
          ... on RecordInterface {
            id
            __typename
          }
          ...AcademyChapterInlineFragment
          ...AcademyCourseInlineFragment
          ...BlogPostInlineFragment
          ...ChangelogEntryInlineFragment
          ...CustomerStoryInlineFragment
          ...DocGroupInlineFragment
          ...DocPageInlineFragment
          ...FeatureInlineFragment
          ...PartnerInlineFragment
          ...PluginInlineFragment
          ...ProductComparisonInlineFragment
          ...ShowcaseProjectInlineFragment
          ...SuccessStoryInlineFragment
          ...TechPartnerInlineFragment
          ...TemplateDemoInlineFragment
          ...UserGuidesEpisodeInlineFragment
        }
        blocks {
          ... on RecordInterface {
            id
            __typename
          }
          ...CopyPromptButtonFragment
          ...FeedImageFragment
          ...FeedInternalVideoFragment
          ...FeedTabsFragment
        }
      }
    }
  `,
  [
    CopyPromptButtonFragment,
    FeedImageFragment,
    FeedInternalVideoFragment,
    FeedTabsFragment,
    ...defaultInlineRecordFragments,
  ],
);

type EntryContent = ResultOf<typeof ChangelogFeedItemFragment>['content'];
type TabContent = NonNullable<ResultOf<typeof FeedTabsFragment>['tabs'][number]['content']>;
type Block = EntryContent['blocks'][number] | TabContent['blocks'][number];

/** A Structured Text value of the entry: its content, or the content of a tab. */
interface Content {
  value: unknown;
  links: (LinkedRecord & { id: string })[];
  blocks: Block[];
}

export interface ChangelogFeedOptions {
  /**
   * The absolute URL of the page of the entry. Each relative URL of the
   * content resolves against it, and the poster of a video links to it.
   */
  entryUrl: string;
  /** The text of the link below the poster of a video. */
  watchVideoLabel: string;
}

type Adapter = Parameters<
  NonNullable<NonNullable<Parameters<typeof toHtml>[1]>['renderBlock']>
>[0]['adapter'];

function renderImage(
  { renderNode }: Adapter,
  block: FragmentOf<typeof FeedImageFragment>,
): string | null {
  const data = readFragment(FeedImageFragment, block);
  const asset = readFragment(FeedImageAssetFragment, data.nextAsset ?? data.asset);
  // The asset CDN keeps the animation of a GIF only without parameters, and
  // an SVG has no pixels to resize.
  const src = asset.format === 'gif' || asset.format === 'svg' ? asset.url : asset.resizedUrl;

  return renderNode(
    'figure',
    null,
    renderNode('img', { src, alt: asset.alt || '' }),
    asset.title ? renderNode('figcaption', null, asset.title) : null,
  );
}

/**
 * Many readers remove a `<video>`. Thus a video is its poster and a link:
 * both go to the page of the entry, which has the player.
 */
function renderVideo(
  { renderNode }: Adapter,
  block: FragmentOf<typeof FeedInternalVideoFragment>,
  { entryUrl, watchVideoLabel }: ChangelogFeedOptions,
): string | null {
  const data = readFragment(FeedInternalVideoFragment, block);
  const file = readFragment(FeedVideoFileFragment, data.nextVideo ?? data.video);
  const poster = muxThumbnailUrl(file.video.thumbnailUrl, {
    width: Math.min(file.video.width, IMAGE_WIDTH),
  });

  return renderNode(
    'figure',
    null,
    renderNode(
      'a',
      { href: entryUrl },
      renderNode('img', { src: poster, alt: file.alt || file.title || watchVideoLabel }),
    ),
    renderNode(
      'figcaption',
      null,
      file.title ? `${file.title} · ` : null,
      renderNode('a', { href: entryUrl }, watchVideoLabel),
    ),
  );
}

function renderTabs(
  adapter: Adapter,
  block: FragmentOf<typeof FeedTabsFragment>,
  options: ChangelogFeedOptions,
): string | null {
  const { tabs } = readFragment(FeedTabsFragment, block);

  // A feed has no tabs: the panels follow each other, each below its title.
  return adapter.renderFragment(
    tabs.flatMap((tab) => [
      adapter.renderNode('p', null, adapter.renderNode('strong', null, tab.title)),
      tab.content ? renderContent(tab.content, options) : null,
    ]),
  );
}

function renderContent(content: Content, options: ChangelogFeedOptions): string | null {
  const absolute = (href: string) => new URL(href, options.entryUrl).toString();

  return toHtml(content, {
    customNodeRules: [
      // A link of an editor can be a path of the site ("/docs/…") or an
      // anchor ("#…"). The default rule keeps it as it is.
      renderNodeRule(isLink, ({ adapter: { renderNode }, node, children, key }) =>
        renderNode(
          'a',
          {
            ...(node.meta ? defaultMetaTransformer({ node, meta: node.meta }) : {}),
            key,
            href: absolute(node.url),
          },
          children,
        ),
      ),
      // A link to a record. The rule reads the node, because the anchor of
      // the link is in its meta (see augmentLinkWithMeta).
      renderNodeRule(isItemLink, ({ adapter, node, children, key }) => {
        const record = content.links.find((link) => link.id === node.item);
        // A feed must not fail for one missing record: the text stays.
        if (!record) return adapter.renderFragment(children ?? []);
        const hash = node.meta?.find((entry) => entry.id === 'hash')?.value ?? '';
        return adapter.renderNode(
          'a',
          {
            ...(node.meta ? defaultMetaTransformer({ node, meta: node.meta }) : {}),
            key,
            href: absolute(`${recordLink(record).path}${hash}`),
          },
          children,
        );
      }),
    ],
    renderInlineRecord: ({ adapter, record }) => {
      const { path, name } = recordLink(record);
      return adapter.renderNode('a', { href: absolute(path) }, name);
    },
    renderBlock: ({ adapter, record }) => {
      switch (record.__typename) {
        case 'ImageRecord':
          return renderImage(adapter, record);
        case 'InternalVideoRecord':
          return renderVideo(adapter, record, options);
        case 'CopyPromptButtonBlockRecord': {
          // The cast removes `__typename` from the type (see recordLink).
          const ref = record as FragmentOf<typeof CopyPromptButtonFragment>;
          return adapter.renderNode(
            'pre',
            null,
            readFragment(CopyPromptButtonFragment, ref).prompt,
          );
        }
        case 'TabsBlockRecord':
          return renderTabs(adapter, record, options);
        default:
          // A block that the feed does not know. The page of the entry has it.
          return null;
      }
    },
  });
}

/**
 * The two texts of an entry in the feed:
 *
 * - `summary`: its first paragraph as plain text, for `<description>`. A
 *   reader shows it in a list of items, and a tool that reads only
 *   `<description>` gets clean text.
 * - `html`: all the content, for `<content:encoded>`.
 *
 * They are strings because XML has no other form. They are not visible text
 * of a page, thus the content loses the stega of Content Link (draft mode)
 * before the render: then an alt or a title with no text is an empty string.
 */
export function changelogFeedContent(
  entry: FragmentOf<typeof ChangelogFeedItemFragment>,
  options: ChangelogFeedOptions,
): { summary: string; html: string } {
  const content = stripStega(readFragment(ChangelogFeedItemFragment, entry).content);
  const firstParagraph = isDocument(content.value)
    ? content.value.document.children.find(isParagraph)
    : undefined;

  return {
    summary: (toPlainText(firstParagraph) ?? '').trim(),
    // The renderer writes an apostrophe as `&apos;`, which is not an entity
    // of HTML 4: an old parser shows it as text. `&#39;` is safe in each one.
    html: (renderContent(content, options) ?? '').replaceAll('&apos;', '&#39;'),
  };
}
