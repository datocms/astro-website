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
    badge: {
      type: 'string';
    };
  }
>;
export const FeatureRegularCard = {
  ID: 'DhWS-NuPT9ma66Cwmoii5w',
  REF: { type: 'item_type', id: 'DhWS-NuPT9ma66Cwmoii5w' },
} as const;

export type FeaturesIndex = ItemTypeDefinition<
  EnvironmentSettings,
  'IFE-sYUmTDao2ng75Qc6Jw',
  {
    content_integrity_blocks: {
      type: 'rich_text';
      blocks: FeatureRegularCard;
    };
    core_features_blocks: {
      type: 'rich_text';
      blocks: FeatureRegularCard;
    };
    developer_experience_blocks: {
      type: 'rich_text';
      blocks: FeatureRegularCard;
    };
    editor_experience_blocks: {
      type: 'rich_text';
      blocks: FeatureRegularCard;
    };
    extensibility_blocks: {
      type: 'rich_text';
      blocks: FeatureRegularCard;
    };
    governance_and_compliance_blocks: {
      type: 'rich_text';
      blocks: FeatureRegularCard;
    };
    image_video_management_blocks: {
      type: 'rich_text';
      blocks: FeatureRegularCard;
    };
    localization_blocks: {
      type: 'rich_text';
      blocks: FeatureRegularCard;
    };
    security_and_infrastructure_blocks: {
      type: 'rich_text';
      blocks: FeatureRegularCard;
    };
    seo: {
      type: 'seo';
    };
    readability: {
      type: 'json';
    };
  }
>;
export const FeaturesIndex = {
  ID: 'IFE-sYUmTDao2ng75Qc6Jw',
  REF: { type: 'item_type', id: 'IFE-sYUmTDao2ng75Qc6Jw' },
} as const;

export type AnyBlock = FeatureLink | FeatureRegularCard;
export type AnyModel = FeaturesIndex;
export type AnyBlockOrModel = AnyBlock | AnyModel;

// The cards keep the links in feature_link blocks (content + link_title).
// The site takes the label from the type of the linked record, thus a
// "links" field is enough. This migration adds the field with a temporary
// api_key and copies the links into it. The old field goes after the deploy
// of the code that reads the new field.
const TEMPORARY_API_KEY = 'link_records';

type Block = {
  id: string;
  relationships: { item_type: { data: { id: string } } };
  attributes: Record<string, string | string[] | Block[] | null>;
};

export default async function (client: Client): Promise<void> {
  const itemTypes = await client.itemTypes.list();
  const card = itemTypes.find((t) => t.api_key === 'feature_regular_card');
  const featureLink = itemTypes.find((t) => t.api_key === 'feature_link');

  if (!card || !featureLink) {
    console.log('feature_regular_card or feature_link: not found, skip');
    return;
  }

  // Step 1: the field, with the validators of feature_link.content.
  const cardFields = await client.fields.list(card.id);
  const oldLinks = cardFields.find((f) => f.api_key === 'links');

  if (!cardFields.some((f) => f.api_key === TEMPORARY_API_KEY)) {
    const content = (await client.fields.list(featureLink.id)).find((f) => f.api_key === 'content');
    if (!content) throw new Error('feature_link.content: not found');

    const { item_item_type } = content.validators as {
      item_item_type: { item_types: string[] } & Record<string, string | string[]>;
    };

    await client.fields.create(card.id, {
      label: 'Links (new)',
      api_key: TEMPORARY_API_KEY,
      field_type: 'links',
      validators: { items_item_type: item_item_type, size: { max: 2 } },
      position: oldLinks ? oldLinks.position + 1 : undefined,
    });
    console.log(`feature_regular_card.${TEMPORARY_API_KEY}: field created`);
  }

  // Step 2: the links of each card, in the same order.
  for (const record of await client.items.list({
    filter: { type: 'features_index' },
    version: 'current',
    nested: true,
  })) {
    const wasPublished = record.meta.status === 'published';
    const changes: Record<string, Array<string | object>> = {};
    let cards = 0;
    let links = 0;

    for (const [apiKey, value] of Object.entries(record)) {
      if (!apiKey.endsWith('_blocks') || !Array.isArray(value)) continue;

      changes[apiKey] = (value as Block[]).map((block) => {
        if (block.relationships.item_type.data.id !== card.id) return block.id;

        const targets = (block.attributes.links as Block[]).map(
          (link) => link.attributes.content as string,
        );
        cards += 1;
        links += targets.length;

        return { type: 'item', id: block.id, attributes: { [TEMPORARY_API_KEY]: targets } };
      });
    }

    await client.items.update(record.id, changes);
    if (wasPublished) await client.items.publish(record.id);
    console.log(`features_index ${record.id}: ${links} links copied in ${cards} cards`);
  }
}
