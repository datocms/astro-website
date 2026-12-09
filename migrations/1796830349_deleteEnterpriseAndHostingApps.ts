import { type Client, type ItemTypeDefinition } from 'datocms/lib/cma-client-node';

// Schema type definitions
type EnvironmentSettings = {
  locales: 'en';
};

export type EnterpriseApp = ItemTypeDefinition<
  EnvironmentSettings,
  '810915',
  {
    logo: {
      type: 'file';
    };
    title: {
      type: 'string';
    };
    slug: {
      type: 'slug';
    };
    short_description: {
      type: 'string';
    };
    description: {
      type: 'string';
    };
    gallery: {
      type: 'gallery';
    };
    content: {
      type: 'structured_text';
      blocks: Image | InternalVideo | Video;
    };
    seo: {
      type: 'seo';
    };
    position: {
      type: 'integer';
    };
  }
>;
export const EnterpriseApp = {
  ID: '810915',
  REF: { type: 'item_type', id: '810915' },
} as const;

export type HostingApp = ItemTypeDefinition<
  EnvironmentSettings,
  '810920',
  {
    logo: {
      type: 'file';
    };
    title: {
      type: 'string';
    };
    slug: {
      type: 'slug';
    };
    short_description: {
      type: 'string';
    };
    description: {
      type: 'string';
    };
    gallery: {
      type: 'gallery';
    };
    content: {
      type: 'structured_text';
      blocks: Image | InternalVideo | Video;
    };
    seo: {
      type: 'seo';
    };
    position: {
      type: 'integer';
    };
  }
>;
export const HostingApp = {
  ID: '810920',
  REF: { type: 'item_type', id: '810920' },
} as const;

export type Image = ItemTypeDefinition<
  EnvironmentSettings,
  '810933',
  {
    image: {
      type: 'file';
    };
    image_next: {
      type: 'file';
    };
    frameless: {
      type: 'boolean';
    };
  }
>;
export const Image = {
  ID: '810933',
  REF: { type: 'item_type', id: '810933' },
} as const;

export type InternalVideo = ItemTypeDefinition<
  EnvironmentSettings,
  '810948',
  {
    video: {
      type: 'file';
    };
    video_next: {
      type: 'file';
    };
  }
>;
export const InternalVideo = {
  ID: '810948',
  REF: { type: 'item_type', id: '810948' },
} as const;

export type Video = ItemTypeDefinition<
  EnvironmentSettings,
  '810949',
  {
    video: {
      type: 'video';
    };
  }
>;
export const Video = {
  ID: '810949',
  REF: { type: 'item_type', id: '810949' },
} as const;

export type AnyBlock = Image | InternalVideo | Video;
export type AnyModel = EnterpriseApp | HostingApp;
export type AnyBlockOrModel = AnyBlock | AnyModel;

/*
 * Delete the models enterprise_app and hosting_app. Their pages are now
 * doc_page records at the same URLs, and the migration
 * pointAppLinksToDocPages moved their links to these records.
 *
 * 1. Stop if a record of a different model still links an app.
 * 2. Remove the two models from each validator that lets a field link
 *    them.
 * 3. Delete the records, then the models.
 *
 * A second run finds no model and does nothing.
 */
const MODELS = ['enterprise_app', 'hosting_app'];

export default async function (client: Client): Promise<void> {
  const itemTypes = await client.itemTypes.list();
  const models = itemTypes.filter((t) => MODELS.includes(t.api_key));

  if (models.length === 0) {
    console.log('enterprise_app, hosting_app: not found, skip');
    return;
  }

  const modelIds = models.map((m) => m.id);
  const records = await client.items.list({
    filter: { type: models.map((m) => m.api_key).join(',') },
    version: 'current',
  });

  // Step 1: no record outside the two models may link them.
  for (const record of records) {
    const refs = await client.items.references(record.id, {
      nested: true,
      version: 'current',
    });

    for (const ref of refs) {
      if (modelIds.includes(ref.item_type.id)) continue;

      throw new Error(`${record.id}: record ${ref.id} links it. Move the link first.`);
    }
  }

  // Step 2: the validators.
  for (const type of itemTypes) {
    if (modelIds.includes(type.id)) continue;

    for (const field of await client.fields.list(type.id)) {
      const validators = field.validators as unknown as Record<string, { item_types?: string[] }>;
      let changed = false;

      for (const validator of Object.values(validators)) {
        if (!validator?.item_types?.some((t) => modelIds.includes(t))) continue;

        validator.item_types = validator.item_types.filter((t) => !modelIds.includes(t));
        changed = true;
      }

      if (!changed) continue;

      await client.fields.update(field.id, { validators });
      console.log(`${type.api_key}.${field.api_key}: apps removed`);
    }
  }

  // Step 3: the records and the models.
  for (const record of records) {
    await client.items.destroy(record.id);
  }
  console.log(`${records.length} records deleted`);

  for (const model of models) {
    await client.itemTypes.destroy(model.id);
    console.log(`${model.api_key}: model deleted`);
  }
}
