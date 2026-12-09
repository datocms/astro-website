import { type Client, type ItemTypeDefinition } from 'datocms/lib/cma-client-node';

// Schema type definitions
type EnvironmentSettings = {
  locales: 'en';
};

export type CodeExcerptBlock = ItemTypeDefinition<
  EnvironmentSettings,
  '810886',
  {
    title: {
      type: 'structured_text';
    };
    content: {
      type: 'structured_text';
    };
    code: {
      type: 'text';
    };
    language: {
      type: 'string';
    };
    github_repo_title: {
      type: 'string';
    };
    github_package_name: {
      type: 'string';
    };
  }
>;
export const CodeExcerptBlock = {
  ID: '810886',
  REF: { type: 'item_type', id: '810886' },
} as const;

export type GraphqlDemoBlock = ItemTypeDefinition<EnvironmentSettings, '810957', {}>;
export const GraphqlDemoBlock = {
  ID: '810957',
  REF: { type: 'item_type', id: '810957' },
} as const;

export type ImageTransformationsBlock = ItemTypeDefinition<
  EnvironmentSettings,
  '810893',
  {
    title: {
      type: 'structured_text';
    };
    content: {
      type: 'structured_text';
    };
  }
>;
export const ImageTransformationsBlock = {
  ID: '810893',
  REF: { type: 'item_type', id: '810893' },
} as const;

export type LandingCdnMapBlock = ItemTypeDefinition<
  EnvironmentSettings,
  '810958',
  {
    title: {
      type: 'structured_text';
    };
    description: {
      type: 'structured_text';
    };
  }
>;
export const LandingCdnMapBlock = {
  ID: '810958',
  REF: { type: 'item_type', id: '810958' },
} as const;

export type LandingPage = ItemTypeDefinition<
  EnvironmentSettings,
  '810906',
  {
    docs_url: {
      type: 'string';
    };
    name: {
      type: 'string';
    };
    seo_h1: {
      type: 'string';
    };
    demo: {
      type: 'link';
    };
    slug: {
      type: 'slug';
    };
    subtitle: {
      type: 'text';
    };
    integration: {
      type: 'link';
    };
    seo: {
      type: 'seo';
    };
    title: {
      type: 'structured_text';
    };
    yoast_analysis: {
      type: 'json';
    };
    content: {
      type: 'rich_text';
      blocks:
        | CodeExcerptBlock
        | ImageTransformationsBlock
        | QuoteLink
        | ModularBlocksBlock
        | LandingProgressiveImagesBlock
        | GraphqlDemoBlock
        | LandingCdnMapBlock
        | TryDemoBlock
        | LandingVideoBlock
        | ShopifyProduct;
    };
  }
>;
export const LandingPage = {
  ID: '810906',
  REF: { type: 'item_type', id: '810906' },
} as const;

export type LandingProgressiveImagesBlock = ItemTypeDefinition<
  EnvironmentSettings,
  '810956',
  {
    title: {
      type: 'structured_text';
    };
    content: {
      type: 'structured_text';
    };
    github_repo_title: {
      type: 'string';
    };
    github_package_name: {
      type: 'string';
    };
  }
>;
export const LandingProgressiveImagesBlock = {
  ID: '810956',
  REF: { type: 'item_type', id: '810956' },
} as const;

export type LandingVideoBlock = ItemTypeDefinition<
  EnvironmentSettings,
  '810960',
  {
    title: {
      type: 'structured_text';
    };
    content: {
      type: 'structured_text';
    };
    video: {
      type: 'file';
    };
  }
>;
export const LandingVideoBlock = {
  ID: '810960',
  REF: { type: 'item_type', id: '810960' },
} as const;

export type ModularBlocksBlock = ItemTypeDefinition<
  EnvironmentSettings,
  '810955',
  {
    title: {
      type: 'structured_text';
    };
    content: {
      type: 'structured_text';
    };
  }
>;
export const ModularBlocksBlock = {
  ID: '810955',
  REF: { type: 'item_type', id: '810955' },
} as const;

export type QuoteLink = ItemTypeDefinition<
  EnvironmentSettings,
  '810950',
  {
    quote: {
      type: 'link';
    };
  }
>;
export const QuoteLink = {
  ID: '810950',
  REF: { type: 'item_type', id: '810950' },
} as const;

export type ShopifyProduct = ItemTypeDefinition<
  EnvironmentSettings,
  '2093824',
  {
    shopify_product_id: {
      type: 'string';
    };
  }
>;
export const ShopifyProduct = {
  ID: '2093824',
  REF: { type: 'item_type', id: '2093824' },
} as const;

export type TryDemoBlock = ItemTypeDefinition<
  EnvironmentSettings,
  '810959',
  {
    title: {
      type: 'structured_text';
    };
    content: {
      type: 'structured_text';
    };
  }
>;
export const TryDemoBlock = {
  ID: '810959',
  REF: { type: 'item_type', id: '810959' },
} as const;

export type AnyBlock =
  | CodeExcerptBlock
  | GraphqlDemoBlock
  | ImageTransformationsBlock
  | LandingCdnMapBlock
  | LandingProgressiveImagesBlock
  | LandingVideoBlock
  | ModularBlocksBlock
  | QuoteLink
  | ShopifyProduct
  | TryDemoBlock;
export type AnyModel = LandingPage;
export type AnyBlockOrModel = AnyBlock | AnyModel;

// The blocks that only landing_page.content allows.
const BLOCKS = [
  'code_excerpt_block',
  'graphql_demo_block',
  'image_transformations_block',
  'landing_cdn_map_block',
  'landing_progressive_images_block',
  'landing_video_block',
  'modular_blocks_block',
  'quote_link',
  'shopify_product',
  'try_demo_block',
];

const BLOCK_VALIDATORS = [
  'rich_text_blocks',
  'structured_text_blocks',
  'structured_text_inline_blocks',
  'single_block_blocks',
];

// Delete the landing_page model, its records and its blocks. The framework
// pages of the site have no record, and no record links a landing page.
export default async function (client: Client): Promise<void> {
  const itemTypes = await client.itemTypes.list();
  const landingPage = itemTypes.find((t) => t.api_key === 'landing_page');

  if (landingPage) {
    // Stop if a record of a different model links a landing page.
    for await (const record of client.items.listPagedIterator({
      filter: { type: landingPage.id },
      version: 'current',
    })) {
      const referrers = await client.items.references(record.id, { version: 'current' });

      if (referrers.length > 0) {
        throw new Error(
          `landing_page ${record.id}: ${referrers.length} records link it. Change them first.`,
        );
      }
    }

    await client.itemTypes.destroy(landingPage.id);
    console.log('landing_page: deleted');
  } else {
    console.log('landing_page: not found, skip');
  }

  for (const apiKey of BLOCKS) {
    const block = itemTypes.find((t) => t.api_key === apiKey);

    if (!block) {
      console.log(`${apiKey}: not found, skip`);
      continue;
    }

    // Stop if a field of a model that stays allows the block.
    const fields = await client.fields.referencing(block.id);
    const users = fields.filter((field) => {
      const owner = itemTypes.find((t) => t.id === field.item_type.id);
      const validators = field.validators as Record<string, { item_types?: string[] } | undefined>;
      const allowsBlock = BLOCK_VALIDATORS.some((key) =>
        validators[key]?.item_types?.includes(block.id),
      );

      return allowsBlock && owner?.api_key !== 'landing_page';
    });

    if (users.length > 0) {
      throw new Error(`${apiKey}: the field ${users[0]!.api_key} allows it. Change it first.`);
    }

    await client.itemTypes.destroy(block.id);
    console.log(`${apiKey}: deleted`);
  }
}
