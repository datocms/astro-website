import { type Client, type ItemTypeDefinition } from 'datocms/lib/cma-client-node';

// Schema type definitions
type EnvironmentSettings = {
  locales: 'en';
};

export type FreeformNavigationBarGroup = ItemTypeDefinition<
  EnvironmentSettings,
  'HEFBIntvTYG8eQQ6frevmw',
  {
    title: {
      type: 'string';
    };
    links: {
      type: 'rich_text';
      blocks: NavigationBarGroupCtaItem;
    };
    call_to_action: {
      type: 'single_block';
      blocks: NavigationBarGroupCta;
    };
  }
>;
export const FreeformNavigationBarGroup = {
  ID: 'HEFBIntvTYG8eQQ6frevmw',
  REF: { type: 'item_type', id: 'HEFBIntvTYG8eQQ6frevmw' },
} as const;

export type HowToDatocmsIndex = ItemTypeDefinition<
  EnvironmentSettings,
  'Y2WZFMgnRUqEesXi2f59kg',
  {
    seo: {
      type: 'seo';
    };
  }
>;
export const HowToDatocmsIndex = {
  ID: 'Y2WZFMgnRUqEesXi2f59kg',
  REF: { type: 'item_type', id: 'Y2WZFMgnRUqEesXi2f59kg' },
} as const;

export type IntegrationsPage = ItemTypeDefinition<
  EnvironmentSettings,
  '810897',
  {
    demos: {
      type: 'links';
    };
    plugins: {
      type: 'links';
    };
    hosting_building: {
      type: 'links';
    };
    enterprise_apps: {
      type: 'links';
    };
  }
>;
export const IntegrationsPage = {
  ID: '810897',
  REF: { type: 'item_type', id: '810897' },
} as const;

export type ManagedNavigationBarGroup = ItemTypeDefinition<
  EnvironmentSettings,
  'BIdlCMW1Sf24mfJF-OcQGg',
  {
    title: {
      type: 'string';
    };
    call_to_action: {
      type: 'single_block';
      blocks: NavigationBarGroupCta;
    };
  }
>;
export const ManagedNavigationBarGroup = {
  ID: 'BIdlCMW1Sf24mfJF-OcQGg',
  REF: { type: 'item_type', id: 'BIdlCMW1Sf24mfJF-OcQGg' },
} as const;

export type NavigationBar = ItemTypeDefinition<
  EnvironmentSettings,
  'Ji-dZddXQ26-y-jFa-JRvA',
  {
    blog_group: {
      type: 'single_block';
      blocks: ManagedNavigationBarGroup;
    };
    customer_chats_group: {
      type: 'single_block';
      blocks: ManagedNavigationBarGroup;
    };
    customers_call_to_action: {
      type: 'single_block';
      blocks: NavigationBarCta;
    };
    doc_group: {
      type: 'single_block';
      blocks: ManagedNavigationBarGroup;
    };
    enterprise_stories_group: {
      type: 'single_block';
      blocks: ManagedNavigationBarGroup;
    };
    features_group: {
      type: 'single_block';
      blocks: FreeformNavigationBarGroup;
    };
    help_group: {
      type: 'single_block';
      blocks: FreeformNavigationBarGroup;
    };
    knowledge_group: {
      type: 'single_block';
      blocks: FreeformNavigationBarGroup;
    };
    marketplace_group: {
      type: 'single_block';
      blocks: FreeformNavigationBarGroup;
    };
    partner_projects_group: {
      type: 'single_block';
      blocks: ManagedNavigationBarGroup;
    };
    partners_call_to_action: {
      type: 'single_block';
      blocks: NavigationBarCta;
    };
    partners_group: {
      type: 'single_block';
      blocks: ManagedNavigationBarGroup;
    };
    product_call_to_action: {
      type: 'single_block';
      blocks: NavigationBarCta;
    };
    product_group: {
      type: 'single_block';
      blocks: FreeformNavigationBarGroup;
    };
    use_cases_group: {
      type: 'single_block';
      blocks: ManagedNavigationBarGroup;
    };
    video_guides_group: {
      type: 'single_block';
      blocks: ManagedNavigationBarGroup;
    };
    wall_of_love_quote: {
      type: 'link';
    };
    who_is_it_for_group: {
      type: 'single_block';
      blocks: FreeformNavigationBarGroup;
    };
    customer_chats: {
      type: 'links';
    };
    doc_pages: {
      type: 'links';
    };
    enterprise_stories: {
      type: 'links';
    };
    partner_projects: {
      type: 'links';
    };
    partners_description: {
      type: 'string';
    };
    use_cases: {
      type: 'links';
    };
    video_guides: {
      type: 'links';
    };
  }
>;
export const NavigationBar = {
  ID: 'Ji-dZddXQ26-y-jFa-JRvA',
  REF: { type: 'item_type', id: 'Ji-dZddXQ26-y-jFa-JRvA' },
} as const;

export type NavigationBarCta = ItemTypeDefinition<
  EnvironmentSettings,
  'eTcRGXLTR7G2h9auKeUOcw',
  {
    title: {
      type: 'string';
    };
    description: {
      type: 'string';
    };
    call_to_action: {
      type: 'single_block';
      blocks: NavigationBarGroupCta;
    };
  }
>;
export const NavigationBarCta = {
  ID: 'eTcRGXLTR7G2h9auKeUOcw',
  REF: { type: 'item_type', id: 'eTcRGXLTR7G2h9auKeUOcw' },
} as const;

export type NavigationBarGroupCta = ItemTypeDefinition<
  EnvironmentSettings,
  'GvnWj4HNTdaAdK90Ed9ryA',
  {
    label: {
      type: 'string';
    };
    url: {
      type: 'string';
    };
  }
>;
export const NavigationBarGroupCta = {
  ID: 'GvnWj4HNTdaAdK90Ed9ryA',
  REF: { type: 'item_type', id: 'GvnWj4HNTdaAdK90Ed9ryA' },
} as const;

export type NavigationBarGroupCtaItem = ItemTypeDefinition<
  EnvironmentSettings,
  'S2m3MgQ9QsOYO9TcOl0onQ',
  {
    label: {
      type: 'string';
    };
    description: {
      type: 'string';
    };
    url: {
      type: 'string';
    };
  }
>;
export const NavigationBarGroupCtaItem = {
  ID: 'S2m3MgQ9QsOYO9TcOl0onQ',
  REF: { type: 'item_type', id: 'S2m3MgQ9QsOYO9TcOl0onQ' },
} as const;

export type OverviewFeature = ItemTypeDefinition<
  EnvironmentSettings,
  'FxswcKSLS-ynk9q4v11-Xw',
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
    highlight: {
      type: 'boolean';
    };
    image: {
      type: 'file';
    };
    hardcoded_link: {
      type: 'string';
    };
    link: {
      type: 'link';
    };
    feature_group: {
      type: 'string';
    };
  }
>;
export const OverviewFeature = {
  ID: 'FxswcKSLS-ynk9q4v11-Xw',
  REF: { type: 'item_type', id: 'FxswcKSLS-ynk9q4v11-Xw' },
} as const;

export type OverviewPillar = ItemTypeDefinition<
  EnvironmentSettings,
  'G-P0C9L0SDiGyQ0UQZXYhg',
  {
    theme: {
      type: 'string';
    };
    title: {
      type: 'structured_text';
    };
    image: {
      type: 'file';
    };
    pillar_callout: {
      type: 'text';
    };
    capability1: {
      type: 'structured_text';
    };
    capability2: {
      type: 'structured_text';
    };
    capability3: {
      type: 'structured_text';
    };
  }
>;
export const OverviewPillar = {
  ID: 'G-P0C9L0SDiGyQ0UQZXYhg',
  REF: { type: 'item_type', id: 'G-P0C9L0SDiGyQ0UQZXYhg' },
} as const;

export type ProductOverview = ItemTypeDefinition<
  EnvironmentSettings,
  'JR9d8BiLTEafv4WeQoQe-w',
  {
    features: {
      type: 'rich_text';
      blocks: OverviewFeature;
    };
    header: {
      type: 'structured_text';
    };
    pillars: {
      type: 'rich_text';
      blocks: OverviewPillar;
    };
    seo: {
      type: 'seo';
    };
    testimonials: {
      type: 'links';
    };
    readability: {
      type: 'json';
    };
    subheader: {
      type: 'structured_text';
    };
  }
>;
export const ProductOverview = {
  ID: 'JR9d8BiLTEafv4WeQoQe-w',
  REF: { type: 'item_type', id: 'JR9d8BiLTEafv4WeQoQe-w' },
} as const;

export type AnyBlock =
  | FreeformNavigationBarGroup
  | ManagedNavigationBarGroup
  | NavigationBarCta
  | NavigationBarGroupCta
  | NavigationBarGroupCtaItem
  | OverviewFeature
  | OverviewPillar;
export type AnyModel = HowToDatocmsIndex | IntegrationsPage | NavigationBar | ProductOverview;
export type AnyBlockOrModel = AnyBlock | AnyModel;

/*
 * Delete the singletons of the old site, with their blocks. The site and
 * the apps of web do not read them:
 *
 * - navigation_bar: the menu of the old site.
 * - product_overview: the old product overview page.
 * - how_to_datocms_index: the index of the old "How to DatoCMS" page.
 * - integrations_page: the "Marketplace Home" of the old site.
 *
 * No field of another model links to them or embeds their blocks. The
 * migration deletes the models first, then the blocks, because a block
 * model that a field still uses cannot be deleted. It finds each model
 * by its api_key and skips a model that is not there, thus a second run
 * does nothing.
 */
const MODELS = ['navigation_bar', 'product_overview', 'how_to_datocms_index', 'integrations_page'];

const BLOCKS = [
  'freeform_navigation_bar_group',
  'managed_navigation_bar_group',
  'navigation_bar_cta',
  'navigation_bar_group_cta',
  'navigation_bar_group_cta_item',
  'overview_feature',
  'overview_pillar',
];

export default async function (client: Client): Promise<void> {
  const itemTypes = await client.itemTypes.list();

  for (const apiKey of [...MODELS, ...BLOCKS]) {
    const itemType = itemTypes.find((t) => t.api_key === apiKey);

    if (!itemType) {
      console.log(`${apiKey}: not found, skip`);
      continue;
    }

    await client.itemTypes.destroy(itemType.id);
    console.log(`${apiKey}: deleted`);
  }
}
