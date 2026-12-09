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

type Node = { type: string; item?: string; children?: Node[] };

// Replace each link to a use case page with its children (the spans of its
// text).
function unlink(node: Node, ids: Set<string>): { node: Node; changed: number } {
  if (!node.children) return { node, changed: 0 };

  let changed = 0;
  const children: Node[] = [];

  for (const child of node.children) {
    if (child.type === 'itemLink' && child.item && ids.has(child.item)) {
      children.push(...(child.children ?? []));
      changed += 1;
      continue;
    }

    const result = unlink(child, ids);
    children.push(result.node);
    changed += result.changed;
  }

  return { node: { ...node, children }, changed };
}

// Each use case page redirects to /case-studies, thus the links in the
// Structured Text fields become plain text, with the same words. The field
// success_story.use_case is not changed here.
export default async function (client: Client): Promise<void> {
  const itemTypes = await client.itemTypes.list();
  const useCasePage = itemTypes.find((t) => t.api_key === 'use_case_page');

  if (!useCasePage) {
    console.log('use_case_page: not found, skip');
    return;
  }

  const pages = await client.items.list({
    filter: { type: 'use_case_page' },
    version: 'current',
  });
  const ids = new Set(pages.map((p) => p.id));

  const referrers = new Map<string, string>();

  for (const page of pages) {
    for (const ref of await client.items.references(page.id, { version: 'current' })) {
      referrers.set(ref.id, ref.item_type.id);
    }
  }

  for (const [id, typeId] of referrers) {
    const fields = await client.fields.list(typeId);
    const record = await client.items.find(id, { version: 'current' });
    const wasPublished = record.meta.status === 'published';
    const update: Record<string, { document: Node }> = {};
    let total = 0;

    for (const field of fields) {
      if (field.field_type !== 'structured_text') continue;

      const value = record[field.api_key] as { document: Node } | null;

      if (!value?.document) continue;

      const result = unlink(value.document, ids);

      if (result.changed === 0) continue;

      update[field.api_key] = { ...value, document: result.node };
      total += result.changed;
    }

    if (total === 0) continue;

    await client.items.update(id, update);
    console.log(`record ${id}: ${total} links to use case pages removed`);

    if (wasPublished) {
      await client.items.publish(id);
      console.log(`record ${id}: published`);
    }
  }

  // Make sure that only success_story.use_case links a use case page now.
  for (const page of pages) {
    for (const ref of await client.items.references(page.id, { version: 'current' })) {
      const type = itemTypes.find((t) => t.id === ref.item_type.id);

      if (type?.api_key !== 'success_story' || ref.use_case !== page.id) {
        throw new Error(
          `use_case_page ${page.id}: ${type?.api_key} ${ref.id} links it. Change it first.`,
        );
      }
    }
  }
}
