import { VideoPlayerFragment } from '~/components/VideoPlayer/graphql';
import { graphql } from '~/lib/datocms/graphql';

// The site shows videoNext (the video of the new product UI). When the
// editor did not set it, the site shows video.
export const InternalVideoFragment = graphql(
  /* GraphQL */ `
    fragment InternalVideoFragment on InternalVideoRecord {
      video {
        title
        # In draft mode the alt has the stega of the block: the figure uses
        # it as the source of the overlay (Content Link).
        alt
        ...VideoPlayerFragment
      }
      nextVideo: videoNext {
        title
        alt
        ...VideoPlayerFragment
      }
    }
  `,
  [VideoPlayerFragment],
);
