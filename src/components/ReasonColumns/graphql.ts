import { defaultInlineRecordFragments } from '~/components/StructuredText/inlineRecords';
import { defaultLinkToRecordFragments } from '~/components/StructuredText/linkToRecords';
import { graphql } from '~/lib/datocms/graphql';

/** A column of ReasonColumns: a title and a rich text. */
export const ReasonColumnsReasonFragment = graphql(
  /* GraphQL */ `
    fragment ReasonColumnsReasonFragment on ReasonToConsiderRecord {
      id
      title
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
    }
  `,
  [...defaultLinkToRecordFragments, ...defaultInlineRecordFragments],
);
