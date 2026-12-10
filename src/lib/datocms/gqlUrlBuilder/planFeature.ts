import { graphql, readFragment, type FragmentOf } from '../graphql';

export const PlanFeatureUrlFragment = graphql(/* GraphQL */ `
  fragment PlanFeatureUrlFragment on PlanFeatureRecord {
    moreDetailsUrl
  }
`);

/**
 * The CMS keeps full URLs (the field accepts only URLs). A URL of this site
 * becomes a path, thus the link stays on the same host (the draft site too).
 */
export function sitePath(url: string): string {
  try {
    const parsed = new URL(url);
    if (parsed.hostname !== 'www.datocms.com') return url;
    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return url;
  }
}

/**
 * A plan feature has no page of its own: the link goes to the page with
 * more details. A feature without that page goes to the pricing table,
 * which shows all the features.
 */
export function buildUrlForPlanFeature(feature: FragmentOf<typeof PlanFeatureUrlFragment>) {
  const data = readFragment(PlanFeatureUrlFragment, feature);
  return data.moreDetailsUrl ? sitePath(data.moreDetailsUrl) : '/pricing';
}
