import { BlogPostUrlFragment } from '~/lib/datocms/gqlUrlBuilder/blogPost';
import { ChangelogEntryUrlFragment } from '~/lib/datocms/gqlUrlBuilder/changelogEntry';
import { DocPageUrlFragment } from '~/lib/datocms/gqlUrlBuilder/docPage';
import { FeatureUrlFragment } from '~/lib/datocms/gqlUrlBuilder/feature';
import { PlanFeatureUrlFragment } from '~/lib/datocms/gqlUrlBuilder/planFeature';
import { PluginUrlFragment } from '~/lib/datocms/gqlUrlBuilder/plugin';
import { TemplateDemoUrlFragment } from '~/lib/datocms/gqlUrlBuilder/templateDemo';
import { UserGuidesEpisodeUrlFragment } from '~/lib/datocms/gqlUrlBuilder/userGuidesEpisode';
import { graphql } from '~/lib/datocms/graphql';

/** One feature of a group. */
export const FeatureCategoryEntryFragment = graphql(
  /* GraphQL */ `
    fragment FeatureCategoryEntryFragment on FeatureRegularCardRecord {
      id
      title
      emoji
      description {
        value
      }
      badge
      links {
        __typename
        ...BlogPostUrlFragment
        ...ChangelogEntryUrlFragment
        ...DocPageUrlFragment
        ...FeatureUrlFragment
        ...PlanFeatureUrlFragment
        ...PluginUrlFragment
        ...TemplateDemoUrlFragment
        ...UserGuidesEpisodeUrlFragment
      }
    }
  `,
  [
    BlogPostUrlFragment,
    ChangelogEntryUrlFragment,
    DocPageUrlFragment,
    FeatureUrlFragment,
    PlanFeatureUrlFragment,
    PluginUrlFragment,
    TemplateDemoUrlFragment,
    UserGuidesEpisodeUrlFragment,
  ],
);
