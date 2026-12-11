import { stripStega } from '@datocms/astro';
import type { APIRoute } from 'astro';
import RSS from 'rss';
import { feed as copy } from '~/data/product-updates';
import { executeQueryOutsideAstro } from '~/lib/datocms/executeQuery';
import {
  ChangelogEntryUrlFragment,
  buildUrlForChangelogEntry,
} from '~/lib/datocms/gqlUrlBuilder/changelogEntry';
import { graphql } from '~/lib/datocms/graphql';
import { baseUrl as buildBaseUrl } from '~/lib/draftMode';
import { changelogFeedContent, ChangelogFeedItemFragment } from '~/lib/feed/changelog';

export const query = graphql(
  /* GraphQL */ `
    query ChangelogEntrys {
      posts: allChangelogEntries(first: 10, orderBy: [_firstPublishedAt_DESC, _createdAt_DESC]) {
        ...ChangelogEntryUrlFragment
        ...ChangelogFeedItemFragment
        title
        _firstPublishedAt
      }
    }
  `,
  [ChangelogEntryUrlFragment, ChangelogFeedItemFragment],
);

export const GET: APIRoute = async ({ request }) => {
  const responseHeaders = new Headers({
    'Content-Type': 'application/xml',
  });

  const { posts } = await executeQueryOutsideAstro(query, {
    request,
    responseHeaders,
  });

  const baseUrl = buildBaseUrl(request);

  const feed = new RSS({
    title: copy.title,
    description: copy.description,
    site_url: baseUrl.toString(),
    feed_url: new URL('/product-changelog.xml', baseUrl).toString(),
  });

  for (const post of posts) {
    const url = new URL(buildUrlForChangelogEntry(post), baseUrl).toString();

    const { summary, html } = changelogFeedContent(post, {
      entryUrl: url,
      watchVideoLabel: copy.watchVideo,
    });

    feed.item({
      // The feed is XML, not a page: the title has no stega of Content Link.
      title: stripStega(post.title),
      date: new Date(post._firstPublishedAt!),
      // A reader that knows content:encoded shows the HTML, with the
      // paragraphs, the lists, the code and the images of the entry. The
      // description is the summary: plain text, as before.
      description: summary,
      url,
      guid: url,
      custom_elements: [{ 'content:encoded': { _cdata: html } }],
    });
  }

  return new Response(feed.xml({ indent: true }), {
    headers: responseHeaders,
  });
};
