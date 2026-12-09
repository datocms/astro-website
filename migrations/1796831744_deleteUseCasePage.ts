import { type Client, type ItemTypeDefinition } from 'datocms/lib/cma-client-node';

// Schema type definitions
type EnvironmentSettings = {
  locales: 'en';
};

export type UseCaseCallout = ItemTypeDefinition<
  EnvironmentSettings,
  'IlHaJt28TL6yyA3s7LeOpg',
  {
    image: {
      type: 'file';
    };
    title: {
      type: 'string';
    };
    description: {
      type: 'structured_text';
    };
    features: {
      type: 'rich_text';
      blocks: UseCaseFeature;
    };
  }
>;
export const UseCaseCallout = {
  ID: 'IlHaJt28TL6yyA3s7LeOpg',
  REF: { type: 'item_type', id: 'IlHaJt28TL6yyA3s7LeOpg' },
} as const;

export type UseCaseFeature = ItemTypeDefinition<
  EnvironmentSettings,
  'RTkvuDGkQIaOL47H-TxDIg',
  {
    icon: {
      type: 'file';
    };
    title: {
      type: 'string';
    };
    description: {
      type: 'structured_text';
    };
  }
>;
export const UseCaseFeature = {
  ID: 'RTkvuDGkQIaOL47H-TxDIg',
  REF: { type: 'item_type', id: 'RTkvuDGkQIaOL47H-TxDIg' },
} as const;

export type UseCasePage = ItemTypeDefinition<
  EnvironmentSettings,
  'AEpdxu11TLq_NGCUWlqJcA',
  {
    features_header: {
      type: 'string';
    };
    quotes_header: {
      type: 'structured_text';
    };
    success_story_header: {
      type: 'structured_text';
    };
    title: {
      type: 'structured_text';
    };
    header: {
      type: 'structured_text';
    };
    heading: {
      type: 'string';
    };
    headline: {
      type: 'structured_text';
    };
    navigation_bar_title: {
      type: 'string';
    };
    subtitle: {
      type: 'structured_text';
    };
    description: {
      type: 'structured_text';
    };
    hero_customer: {
      type: 'file';
    };
    quotes: {
      type: 'links';
    };
    summary: {
      type: 'structured_text';
    };
    callout: {
      type: 'rich_text';
      blocks: UseCaseCallout;
    };
    case_study: {
      type: 'link';
    };
    hero_product: {
      type: 'file';
    };
    starter_title: {
      type: 'structured_text';
    };
    hero_image: {
      type: 'file';
    };
    image: {
      type: 'file';
    };
    starter_description: {
      type: 'structured_text';
    };
    link: {
      type: 'string';
    };
    slug: {
      type: 'slug';
    };
    seo: {
      type: 'seo';
    };
    starter_image: {
      type: 'file';
    };
    readability: {
      type: 'json';
    };
  }
>;
export const UseCasePage = {
  ID: 'AEpdxu11TLq_NGCUWlqJcA',
  REF: { type: 'item_type', id: 'AEpdxu11TLq_NGCUWlqJcA' },
} as const;

export type AnyBlock = UseCaseCallout | UseCaseFeature;
export type AnyModel = UseCasePage;
export type AnyBlockOrModel = AnyBlock | AnyModel;

// The site does not read use_case_page: each old URL redirects to
// /case-studies. The blocks use_case_callout and use_case_feature are only
// in this model.
export default async function (client: Client): Promise<void> {
  const itemTypes = await client.itemTypes.list();
  const useCasePage = itemTypes.find((t) => t.api_key === 'use_case_page');

  if (useCasePage) {
    // Step 1: the field success_story.use_case.
    const successStory = itemTypes.find((t) => t.api_key === 'success_story');

    if (successStory) {
      const fields = await client.fields.list(successStory.id);
      const useCase = fields.find((f) => f.api_key === 'use_case');

      if (useCase) {
        await client.fields.destroy(useCase.id);
        console.log('success_story.use_case: field deleted');
      }
    }

    // Step 2: the validators of the fields of the other models.
    for (const type of itemTypes) {
      if (type.id === useCasePage.id) continue;

      for (const field of await client.fields.list(type.id)) {
        const validators = field.validators as Record<string, { item_types?: string[] }>;
        let changed = false;

        for (const validator of Object.values(validators)) {
          if (!validator?.item_types?.includes(useCasePage.id)) continue;

          validator.item_types = validator.item_types.filter((t) => t !== useCasePage.id);
          changed = true;
        }

        if (!changed) continue;

        await client.fields.update(field.id, { validators });
        console.log(`${type.api_key}.${field.api_key}: use_case_page removed`);
      }
    }

    // Step 3: the records and the model. Stop if a record still links one.
    const pages = await client.items.list({
      filter: { type: 'use_case_page' },
      version: 'current',
    });

    for (const page of pages) {
      const referrers = await client.items.references(page.id, { version: 'current' });

      if (referrers.length > 0) {
        throw new Error(
          `use_case_page ${page.id}: ${referrers.length} records link it. Change them first.`,
        );
      }
    }

    for (const page of pages) {
      await client.items.destroy(page.id);
    }
    console.log(`use_case_page: ${pages.length} records deleted`);

    await client.itemTypes.destroy(useCasePage.id);
    console.log('use_case_page: model deleted');
  } else {
    console.log('use_case_page: not found, skip');
  }

  // Step 4: the blocks. use_case_callout contains use_case_feature, thus it
  // goes first.
  for (const apiKey of ['use_case_callout', 'use_case_feature']) {
    const block = (await client.itemTypes.list()).find((t) => t.api_key === apiKey);

    if (!block) {
      console.log(`${apiKey}: not found, skip`);
      continue;
    }

    await client.itemTypes.destroy(block.id);
    console.log(`${apiKey}: block deleted`);
  }
}
