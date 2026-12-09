import { type Client, type ItemTypeDefinition } from 'datocms/lib/cma-client-node';

// Schema type definitions
type EnvironmentSettings = {
  locales: 'en';
};

export type Integration = ItemTypeDefinition<
  EnvironmentSettings,
  '810918',
  {
    logo: {
      type: 'file';
    };
    name: {
      type: 'string';
    };
    logo_dark: {
      type: 'file';
    };
    integration_type: {
      type: 'link';
    };
    square_logo: {
      type: 'file';
    };
    project_url: {
      type: 'string';
    };
    square_logo_dark: {
      type: 'file';
    };
    slug: {
      type: 'slug';
    };
    websites: {
      type: 'json';
    };
    position: {
      type: 'integer';
    };
  }
>;
export const Integration = {
  ID: '810918',
  REF: { type: 'item_type', id: '810918' },
} as const;

export type IntegrationType = ItemTypeDefinition<
  EnvironmentSettings,
  '810930',
  {
    name: {
      type: 'string';
    };
    slug: {
      type: 'slug';
    };
    position: {
      type: 'integer';
    };
  }
>;
export const IntegrationType = {
  ID: '810930',
  REF: { type: 'item_type', id: '810930' },
} as const;

export type Website = ItemTypeDefinition<
  EnvironmentSettings,
  '810892',
  {
    title: {
      type: 'string';
    };
    url: {
      type: 'string';
    };
    image: {
      type: 'file';
    };
    technologies: {
      type: 'links';
    };
    made_by: {
      type: 'link';
    };
    position: {
      type: 'integer';
    };
  }
>;
export const Website = {
  ID: '810892',
  REF: { type: 'item_type', id: '810892' },
} as const;

export type AnyBlock = never;
export type AnyModel = Integration | IntegrationType | Website;
export type AnyBlockOrModel = AnyBlock | AnyModel;

/*
 * Delete the models website and integration_type, and the two fields of
 * integration that use them: integration.integration_type (a link to
 * integration_type) and integration.websites (a JSON field). The site and
 * the apps of web do not read them.
 *
 * The migration deletes the fields first, because a model that a link
 * field still allows cannot be deleted. It finds each field and model by
 * its api_key and skips what is not there, thus a second run does
 * nothing.
 */
const FIELDS = ['integration_type', 'websites'];
const MODELS = ['integration_type', 'website'];

export default async function (client: Client): Promise<void> {
  const itemTypes = await client.itemTypes.list();
  const integration = itemTypes.find((t) => t.api_key === 'integration');

  if (integration) {
    const fields = await client.fields.list(integration.id);

    for (const apiKey of FIELDS) {
      const field = fields.find((f) => f.api_key === apiKey);

      if (!field) {
        console.log(`integration.${apiKey}: not found, skip`);
        continue;
      }

      await client.fields.destroy(field.id);
      console.log(`integration.${apiKey}: deleted`);
    }
  }

  for (const apiKey of MODELS) {
    const itemType = itemTypes.find((t) => t.api_key === apiKey);

    if (!itemType) {
      console.log(`${apiKey}: not found, skip`);
      continue;
    }

    await client.itemTypes.destroy(itemType.id);
    console.log(`${apiKey}: deleted`);
  }
}
