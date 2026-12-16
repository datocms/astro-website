import { ResponsiveImageFragment } from '~/components/ResponsiveImage';
import { graphql } from '~/lib/datocms/graphql';

export const ImageAssetFragment = graphql(
  /* GraphQL */ `
    fragment ImageAssetFragment on FileField {
      format
      url
      title
      alt
      width
      height
      # fit: max does not make a small file larger.
      responsiveImage(imgixParams: { w: 1000, fit: max }) {
        ...ResponsiveImageFragment
      }
      lightboxImageUrl: url(imgixParams: { w: 2000, fit: max })
    }
  `,
  [ResponsiveImageFragment],
);

export const ImageFragment = graphql(
  /* GraphQL */ `
    fragment ImageFragment on ImageRecord {
      frameless
      asset: image {
        ...ImageAssetFragment
      }
    }
  `,
  [ImageAssetFragment],
);
