import { type Client, type ItemTypeDefinition } from 'datocms/lib/cma-client-node';

// Schema type definitions
type EnvironmentSettings = {
  locales: 'en';
};

export type Feature = ItemTypeDefinition<
  EnvironmentSettings,
  '1004242',
  {
    seo_h1: {
      type: 'string';
    };
    slug: {
      type: 'slug';
    };
    video: {
      type: 'file';
    };
    video2: {
      type: 'file';
    };
    video3: {
      type: 'file';
    };
    quote: {
      type: 'link';
    };
    quote2: {
      type: 'link';
    };
    seo: {
      type: 'seo';
    };
    yoast_analysis: {
      type: 'json';
    };
  }
>;
export const Feature = {
  ID: '1004242',
  REF: { type: 'item_type', id: '1004242' },
} as const;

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
      blocks: TestimonialCard | FeatureRegularCard;
    };
    core_features_blocks: {
      type: 'rich_text';
      blocks: TestimonialCard | FeatureRegularCard;
    };
    developer_experience_blocks: {
      type: 'rich_text';
      blocks: TestimonialCard | FeatureRegularCard;
    };
    editor_experience_blocks: {
      type: 'rich_text';
      blocks: TestimonialCard | FeatureRegularCard;
    };
    extensibility_blocks: {
      type: 'rich_text';
      blocks: TestimonialCard | FeatureRegularCard;
    };
    governance_and_compliance_blocks: {
      type: 'rich_text';
      blocks: TestimonialCard | FeatureRegularCard;
    };
    image_video_management_blocks: {
      type: 'rich_text';
      blocks: TestimonialCard | FeatureRegularCard;
    };
    localization_blocks: {
      type: 'rich_text';
      blocks: TestimonialCard | FeatureRegularCard;
    };
    security_and_infrastructure_blocks: {
      type: 'rich_text';
      blocks: TestimonialCard | FeatureRegularCard;
    };
    seo: {
      type: 'seo';
    };
    title: {
      type: 'structured_text';
    };
    readability: {
      type: 'json';
    };
    subtitle: {
      type: 'structured_text';
    };
    hero_image_left: {
      type: 'file';
    };
    hero_image_right: {
      type: 'file';
    };
  }
>;
export const FeaturesIndex = {
  ID: 'IFE-sYUmTDao2ng75Qc6Jw',
  REF: { type: 'item_type', id: 'IFE-sYUmTDao2ng75Qc6Jw' },
} as const;

export type TestimonialCard = ItemTypeDefinition<
  EnvironmentSettings,
  'CM-WSZTuQAKndTLqw0czvg',
  {
    testimonial: {
      type: 'link';
    };
    related_feature: {
      type: 'string';
    };
  }
>;
export const TestimonialCard = {
  ID: 'CM-WSZTuQAKndTLqw0czvg',
  REF: { type: 'item_type', id: 'CM-WSZTuQAKndTLqw0czvg' },
} as const;

export type AnyBlock = FeatureLink | FeatureRegularCard | TestimonialCard;
export type AnyModel = Feature | FeaturesIndex;
export type AnyBlockOrModel = AnyBlock | AnyModel;

export default async function (client: Client): Promise<void> {
  const itemTypes = await client.itemTypes.list();
  const byApiKey = (apiKey: string) => itemTypes.find((t) => t.api_key === apiKey);

  const feature = byApiKey('feature');
  const featuresIndex = byApiKey('features_index');
  const testimonialCard = byApiKey('testimonial_card');

  // Step 1: the image previews. The fields of the previews go in step 4.
  for (const type of [feature, featuresIndex]) {
    if (!type?.image_preview_field) continue;

    await client.itemTypes.update(type.id, { image_preview_field: null });
    console.log(`${type.api_key}: image preview removed`);
  }

  // Step 2: the testimonial_card blocks of the features_index record, the
  // validators that allow the block, and the block model.
  if (featuresIndex && testimonialCard) {
    const fields = await client.fields.list(featuresIndex.id);
    const blockFields = fields.filter((f) => f.api_key.endsWith('_blocks'));

    for (const record of await client.items.list({
      filter: { type: 'features_index' },
      version: 'current',
      nested: true,
    })) {
      const wasPublished = record.meta.status === 'published';
      const changes: Record<string, string[]> = {};
      let removed = 0;

      for (const field of blockFields) {
        const blocks = record[field.api_key] as Array<{
          id: string;
          relationships: { item_type: { data: { id: string } } };
        }>;
        const kept = blocks.filter((b) => b.relationships.item_type.data.id !== testimonialCard.id);

        removed += blocks.length - kept.length;
        changes[field.api_key] = kept.map((b) => b.id);
      }

      if (removed > 0) {
        await client.items.update(record.id, changes);
        if (wasPublished) await client.items.publish(record.id);
      }
      console.log(`features_index ${record.id}: ${removed} testimonial_card blocks removed`);
    }

    for (const field of blockFields) {
      const validators = field.validators as { rich_text_blocks: { item_types: string[] } };
      const allowed = validators.rich_text_blocks.item_types;

      if (!allowed.includes(testimonialCard.id)) continue;

      validators.rich_text_blocks.item_types = allowed.filter((t) => t !== testimonialCard.id);
      await client.fields.update(field.id, { validators });
      console.log(`features_index.${field.api_key}: testimonial_card removed`);
    }

    await client.itemTypes.destroy(testimonialCard.id);
    console.log('testimonial_card: block deleted');
  } else {
    console.log('testimonial_card: not found, skip');
  }

  // Step 3: the feature records that no record links. The pages do not read
  // them: the old /features/* URLs redirect with a static map.
  if (feature) {
    for (const record of await client.items.list({
      filter: { type: 'feature' },
      version: 'current',
    })) {
      const referrers = await client.items.references(record.id, {
        version: 'current',
        nested: true,
      });
      if (referrers.length > 0) continue;

      await client.items.destroy(record.id);
      console.log(`feature ${record.slug}: record deleted`);
    }
  }

  // Step 4: the fields.
  const deletions: Array<[typeof feature, string[]]> = [
    [feature, ['quote', 'quote2', 'video', 'video2', 'video3', 'yoast_analysis']],
    [featuresIndex, ['hero_image_left', 'hero_image_right', 'subtitle', 'title']],
  ];

  for (const [type, apiKeys] of deletions) {
    if (!type) continue;

    const fields = await client.fields.list(type.id);

    for (const apiKey of apiKeys) {
      const field = fields.find((f) => f.api_key === apiKey);

      if (!field) {
        console.log(`${type.api_key}.${apiKey}: not found, skip`);
        continue;
      }

      await client.fields.destroy(field.id);
      console.log(`${type.api_key}.${apiKey}: field deleted`);
    }
  }
}
