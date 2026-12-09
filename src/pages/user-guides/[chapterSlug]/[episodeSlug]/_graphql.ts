import { InternalVideoFragment } from '~/components/StructuredText/blocks/InternalVideo';
import { defaultInlineRecordFragments } from '~/components/StructuredText/inlineRecords';
import { defaultLinkToRecordFragments } from '~/components/StructuredText/linkToRecords';
import { VideoPlayerFragment } from '~/components/VideoPlayer';
import { TagFragment } from '~/lib/datocms/commonFragments';
import { executeQueryOutsideAstro } from '~/lib/datocms/executeQuery';
import {
  buildUrlForUserGuidesEpisode,
  userGuidesEpisodeHasPage,
  UserGuidesEpisodeUrlFragment,
} from '~/lib/datocms/gqlUrlBuilder/userGuidesEpisode';
import { graphql } from '~/lib/datocms/graphql';
import type { ParamsToRecordIdFn } from '~/pages/api/normalize-structured-text/_utils/pathnameToRecordId';
import type { BuildSitemapUrlsFn } from '~/pages/sitemap.xml';

/** The fields of the OG card of the page (`~/lib/ogCards`). */
export const OgCardFragment = graphql(/* GraphQL */ `
  fragment UserGuideOgCardFragment on UserGuidesEpisodeRecord {
    title
    video {
      video {
        # The frame at the poster time of the upload.
        thumbnailUrl
        duration
      }
    }
  }
`);

export const EpisodeFragment = graphql(
  /* GraphQL */ `
    fragment EpisodeFragment on UserGuidesEpisodeRecord {
      title
      asset: video {
        video {
          # no time argument: resolves to the upload's poster_time
          thumbnailUrl
          width
          height
          blurUpThumb
          duration
        }
      }
      ...UserGuidesEpisodeUrlFragment
    }
  `,
  [UserGuidesEpisodeUrlFragment],
);

export const query = graphql(
  /* GraphQL */ `
    query UserGuidesItemQuery($episodeSlug: String!) {
      episode: userGuidesEpisode(filter: { slug: { eq: $episodeSlug } }) {
        ...UserGuideOgCardFragment
        id
        _firstPublishedAt
        _seoMetaTags {
          ...TagFragment
        }
        title
        asset: video {
          ...VideoPlayerFragment
          video {
            duration
            muxPlaybackId
          }
        }
        content {
          value
          links {
            ... on RecordInterface {
              id
              __typename
            }
            ...AcademyChapterLinkFragment
            ...AcademyCourseLinkFragment
            ...BlogPostLinkFragment
            ...ChangelogEntryLinkFragment
            ...CustomerStoryLinkFragment
            ...DocGroupLinkFragment
            ...DocPageLinkFragment
            ...EnterpriseAppLinkFragment
            ...FeatureLinkFragment
            ...HostingAppLinkFragment
            ...LandingPageLinkFragment
            ...PartnerLinkFragment
            ...PluginLinkFragment
            ...ProductComparisonLinkFragment
            ...RecipeLinkFragment
            ...ShowcaseProjectLinkFragment
            ...SuccessStoryLinkFragment
            ...TechPartnerLinkFragment
            ...TemplateDemoLinkFragment
            ...UseCasePageLinkFragment
            ...UserGuidesEpisodeLinkFragment

            ...AcademyChapterInlineFragment
            ...AcademyCourseInlineFragment
            ...BlogPostInlineFragment
            ...ChangelogEntryInlineFragment
            ...CustomerStoryInlineFragment
            ...DocGroupInlineFragment
            ...DocPageInlineFragment
            ...EnterpriseAppInlineFragment
            ...FeatureInlineFragment
            ...HostingAppInlineFragment
            ...LandingPageInlineFragment
            ...PartnerInlineFragment
            ...PluginInlineFragment
            ...ProductComparisonInlineFragment
            ...RecipeInlineFragment
            ...ShowcaseProjectInlineFragment
            ...SuccessStoryInlineFragment
            ...TechPartnerInlineFragment
            ...TemplateDemoInlineFragment
            ...UseCasePageInlineFragment
            ...UserGuidesEpisodeInlineFragment
          }
          blocks {
            ... on RecordInterface {
              id
              __typename
            }
            ...InternalVideoFragment
          }
        }
      }
      chapters: allUserGuidesChapters(orderBy: position_ASC) {
        id
        title
        position
        slug
        episodes: videos {
          id
          ...EpisodeFragment
          ...UserGuidesEpisodeUrlFragment
        }
      }
    }
  `,
  [
    OgCardFragment,
    TagFragment,
    VideoPlayerFragment,
    InternalVideoFragment,
    EpisodeFragment,
    UserGuidesEpisodeUrlFragment,
    ...defaultLinkToRecordFragments,
    ...defaultInlineRecordFragments,
  ],
);

export const buildSitemapUrls: BuildSitemapUrlsFn = async (executeQueryOptions) => {
  const { entries } = await executeQueryOutsideAstro(
    graphql(
      /* GraphQL */ `
        query BuildSitemapUrls {
          entries: allUserGuidesEpisodes(first: 500) {
            _publishedAt
            ...UserGuidesEpisodeUrlFragment
          }
        }
      `,
      [UserGuidesEpisodeUrlFragment],
    ),
    executeQueryOptions,
  );

  return entries.filter(userGuidesEpisodeHasPage).map((entry) => ({
    url: buildUrlForUserGuidesEpisode(entry),
    lastmod: entry._publishedAt ?? undefined,
  }));
};

export const paramsToRecordId: ParamsToRecordIdFn<{ episodeSlug: string }> = async ({
  executeQueryOptions,
  params: { episodeSlug },
}) => {
  const { entity } = await executeQueryOutsideAstro(
    graphql(/* GraphQL */ `
      query ParamsToRecordId($episodeSlug: String!) {
        entity: userGuidesEpisode(filter: { slug: { eq: $episodeSlug } }) {
          id
        }
      }
    `),
    { ...executeQueryOptions, variables: { episodeSlug } },
  );

  return entity?.id;
};
