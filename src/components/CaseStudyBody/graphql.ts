import { ImageFragment } from '~/components/StructuredText/blocks/Image';
import { InDepthCtaBlockFragment } from '~/components/StructuredText/blocks/InDepthCtaBlock';
import { InternalVideoFragment } from '~/components/StructuredText/blocks/InternalVideo';
import { VideoFragment } from '~/components/StructuredText/blocks/Video';
import { defaultInlineRecordFragments } from '~/components/StructuredText/inlineRecords';
import { defaultLinkToRecordFragments } from '~/components/StructuredText/linkToRecords';
import { FeatureUrlFragment } from '~/lib/datocms/gqlUrlBuilder/feature';
import { PlanFeatureUrlFragment } from '~/lib/datocms/gqlUrlBuilder/planFeature';
import { PartnerUrlFragment } from '~/lib/datocms/gqlUrlBuilder/partner';
import { graphql } from '~/lib/datocms/graphql';

/**
 * The full story of a success story, and the facts next to it. The content
 * field accepts four blocks: Image, Video, InternalVideo and InDepthCtaBlock.
 */
export const CaseStudyBodyStoryFragment = graphql(
  /* GraphQL */ `
    fragment CaseStudyBodyStoryFragment on SuccessStoryRecord {
      projectUrl
      industry {
        name
      }
      tags {
        name
      }
      keyFeatures {
        ... on FeatureRecord {
          seoH1
          ...FeatureUrlFragment
        }
        ... on PlanFeatureRecord {
          name
          ...PlanFeatureUrlFragment
        }
      }
      partner {
        name
        ...PartnerUrlFragment
      }
      content {
        value
        blocks {
          ... on RecordInterface {
            id
            __typename
          }

          ...ImageFragment
          ...VideoFragment
          ...InternalVideoFragment
          ...InDepthCtaBlockFragment
        }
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
  [
    ImageFragment,
    VideoFragment,
    InternalVideoFragment,
    InDepthCtaBlockFragment,
    FeatureUrlFragment,
    PlanFeatureUrlFragment,
    PartnerUrlFragment,
    ...defaultLinkToRecordFragments,
    ...defaultInlineRecordFragments,
  ],
);
