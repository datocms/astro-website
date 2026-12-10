import { FeatureCategoryEntryFragment } from '~/components/FeatureCategory';
import { TagFragment } from '~/lib/datocms/commonFragments';
import { graphql } from '~/lib/datocms/graphql';

export const query = graphql(
  /* GraphQL */ `
    query Features {
      page: featuresIndex {
        _seoMetaTags {
          ...TagFragment
        }
        coreFeaturesBlocks {
          ...FeatureCategoryEntryFragment
        }
        editorExperienceBlocks {
          ...FeatureCategoryEntryFragment
        }
        developerExperienceBlocks {
          ...FeatureCategoryEntryFragment
        }
        imageVideoManagementBlocks {
          ...FeatureCategoryEntryFragment
        }
        localizationBlocks {
          ...FeatureCategoryEntryFragment
        }
        extensibilityBlocks {
          ...FeatureCategoryEntryFragment
        }
        contentIntegrityBlocks {
          ...FeatureCategoryEntryFragment
        }
        governanceAndComplianceBlocks {
          ...FeatureCategoryEntryFragment
        }
        securityAndInfrastructureBlocks {
          ...FeatureCategoryEntryFragment
        }
      }
    }
  `,
  [FeatureCategoryEntryFragment, TagFragment],
);
