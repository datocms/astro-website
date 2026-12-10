import { defaultInlineRecordFragments } from '~/components/StructuredText/inlineRecords';
import { defaultLinkToRecordFragments } from '~/components/StructuredText/linkToRecords';
import { graphql } from '~/lib/datocms/graphql';
import { EpisodeFragment } from './[chapterSlug]/[episodeSlug]/_graphql';

export const ChapterFragment = graphql(
  /* GraphQL */ `
    fragment ChapterFragment on UserGuidesChapterRecord {
      title
      slug
      introduction {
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
          ...FeatureLinkFragment
          ...PlanFeatureLinkFragment
          ...PartnerLinkFragment
          ...PluginLinkFragment
          ...ProductComparisonLinkFragment
          ...ShowcaseProjectLinkFragment
          ...SuccessStoryLinkFragment
          ...TechPartnerLinkFragment
          ...TemplateDemoLinkFragment
          ...UserGuidesEpisodeLinkFragment

          ...AcademyChapterInlineFragment
          ...AcademyCourseInlineFragment
          ...BlogPostInlineFragment
          ...ChangelogEntryInlineFragment
          ...CustomerStoryInlineFragment
          ...DocGroupInlineFragment
          ...DocPageInlineFragment
          ...FeatureInlineFragment
          ...PlanFeatureInlineFragment
          ...PartnerInlineFragment
          ...PluginInlineFragment
          ...ProductComparisonInlineFragment
          ...ShowcaseProjectInlineFragment
          ...SuccessStoryInlineFragment
          ...TechPartnerInlineFragment
          ...TemplateDemoInlineFragment
          ...UserGuidesEpisodeInlineFragment
        }
      }
      episodes: videos {
        asset: video {
          video {
            duration
          }
        }
        ...EpisodeFragment
      }
    }
  `,
  [EpisodeFragment, ...defaultLinkToRecordFragments, ...defaultInlineRecordFragments],
);

export const query = graphql(
  /* GraphQL */ `
    query UserGuidesHome {
      chapters: allUserGuidesChapters(orderBy: position_ASC) {
        ...ChapterFragment
      }
    }
  `,
  [ChapterFragment],
);
