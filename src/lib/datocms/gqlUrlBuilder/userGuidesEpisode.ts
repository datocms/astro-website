import { graphql, readFragment, type FragmentOf } from '../graphql';

export const UserGuidesEpisodeUrlFragment = graphql(/* GraphQL */ `
  fragment UserGuidesEpisodeUrlFragment on UserGuidesEpisodeRecord {
    slug
    chapters: _allReferencingUserGuidesChapters {
      slug
    }
  }
`);

export function buildUrlForUserGuidesEpisode(
  userGuidesEpisode: FragmentOf<typeof UserGuidesEpisodeUrlFragment>,
) {
  const data = readFragment(UserGuidesEpisodeUrlFragment, userGuidesEpisode);
  const chapter = data.chapters[0];
  // An episode that no chapter references has no page. A link to it goes to
  // the index of the user guides, not to a 404.
  if (!chapter) return '/user-guides';
  return `/user-guides/${chapter.slug}/${data.slug}`;
}

// An episode has a page only when a chapter references it.
export function userGuidesEpisodeHasPage(
  userGuidesEpisode: FragmentOf<typeof UserGuidesEpisodeUrlFragment>,
) {
  return readFragment(UserGuidesEpisodeUrlFragment, userGuidesEpisode).chapters.length > 0;
}
