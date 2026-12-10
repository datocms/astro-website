import { PluginCardFragment } from '~/components/PluginCard';
import { graphql } from '~/lib/datocms/graphql';

export const query = graphql(
  /* GraphQL */ `
    query Enterprise {
      page: pluginsPage {
        highlighted {
          ...PluginCardFragment
        }
      }

      collections: allPluginCollections(orderBy: position_ASC) {
        title
        plugins {
          ...PluginCardFragment
        }
      }

      meta: _allPluginsMeta(filter: { manuallyDeprecated: { eq: "false" } }) {
        count
      }

      latest: allPlugins(
        first: 12
        orderBy: _createdAt_DESC
        filter: { manuallyDeprecated: { eq: "false" } }
      ) {
        ...PluginCardFragment
      }

      popular: allPlugins(
        first: 12
        orderBy: installs_DESC
        filter: { manuallyDeprecated: { eq: "false" } }
      ) {
        id
        ...PluginCardFragment
      }

      officialAuthors: allPluginAuthors(filter: { official: { eq: true } }, first: 20) {
        id
      }
    }
  `,
  [PluginCardFragment],
);

export const officialPluginsQuery = graphql(
  /* GraphQL */ `
    query OfficialPlugins($authorIds: [ItemId]!, $excludedIds: [ItemId]!) {
      official: allPlugins(
        first: 6
        orderBy: installs_DESC
        filter: {
          id: { notIn: $excludedIds }
          author: { in: $authorIds }
          manuallyDeprecated: { eq: "false" }
        }
      ) {
        ...PluginCardFragment
      }

      officialMeta: _allPluginsMeta(
        filter: { author: { in: $authorIds }, manuallyDeprecated: { eq: "false" } }
      ) {
        count
      }
    }
  `,
  [PluginCardFragment],
);
