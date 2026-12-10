import { type Client, type ItemTypeDefinition } from 'datocms/lib/cma-client-node';

// Schema type definitions
type EnvironmentSettings = {
  locales: 'en';
};

export type FeatureLink = ItemTypeDefinition<
  EnvironmentSettings,
  'Xf3p8bFyR5qekJmSD8n80A',
  {
    content: {
      type: 'link';
    };
    link_title: {
      type: 'string';
    };
  }
>;
export const FeatureLink = {
  ID: 'Xf3p8bFyR5qekJmSD8n80A',
  REF: { type: 'item_type', id: 'Xf3p8bFyR5qekJmSD8n80A' },
} as const;

export type FeatureRegularCard = ItemTypeDefinition<
  EnvironmentSettings,
  'DhWS-NuPT9ma66Cwmoii5w',
  {
    title: {
      type: 'string';
    };
    emoji: {
      type: 'string';
    };
    image: {
      type: 'file';
    };
    description: {
      type: 'structured_text';
    };
    links: {
      type: 'rich_text';
      blocks: FeatureLink;
    };
    link_records: {
      type: 'links';
    };
    badge: {
      type: 'string';
    };
  }
>;
export const FeatureRegularCard = {
  ID: 'DhWS-NuPT9ma66Cwmoii5w',
  REF: { type: 'item_type', id: 'DhWS-NuPT9ma66Cwmoii5w' },
} as const;

export type AnyBlock = FeatureLink | FeatureRegularCard;
export type AnyModel = never;
export type AnyBlockOrModel = AnyBlock | AnyModel;

// The cards read their links from link_records. This migration deletes the
// old links field (feature_link blocks), the block model and the image of
// the cards, then gives link_records the api_key links.
export default async function (client: Client): Promise<void> {
  const itemTypes = await client.itemTypes.list();
  const card = itemTypes.find((t) => t.api_key === 'feature_regular_card');

  if (!card) {
    console.log('feature_regular_card: not found, skip');
    return;
  }

  const fields = await client.fields.list(card.id);
  const newLinks = fields.find((f) => f.api_key === 'link_records');

  // Step 1: the old fields. When link_records is absent, the old links field
  // is the renamed field: do not delete it.
  for (const apiKey of newLinks ? ['links', 'image'] : ['image']) {
    const field = fields.find((f) => f.api_key === apiKey);

    if (!field) {
      console.log(`feature_regular_card.${apiKey}: not found, skip`);
      continue;
    }

    await client.fields.destroy(field.id);
    console.log(`feature_regular_card.${apiKey}: field deleted`);
  }

  // Step 2: the block model. No field allows it now.
  const featureLink = itemTypes.find((t) => t.api_key === 'feature_link');

  if (featureLink) {
    await client.itemTypes.destroy(featureLink.id);
    console.log('feature_link: block deleted');
  } else {
    console.log('feature_link: not found, skip');
  }

  // Step 3: the api_key and the label of the new field.
  if (newLinks) {
    await client.fields.update(newLinks.id, { api_key: 'links', label: 'Links' });
    console.log('feature_regular_card.link_records: renamed to links');
  }
}
