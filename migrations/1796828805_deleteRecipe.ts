import { type Client, type ItemTypeDefinition } from 'datocms/lib/cma-client-node';

// Schema type definitions
type EnvironmentSettings = {
  locales: 'en';
};

export type BlogPost = ItemTypeDefinition<
  EnvironmentSettings,
  '810907',
  {
    pixel_cover: {
      type: 'file';
    };
    seo_settings: {
      type: 'seo';
    };
    theme: {
      type: 'string';
    };
    yoast_analysis: {
      type: 'json';
    };
    canonical_url: {
      type: 'string';
    };
    title: {
      type: 'string';
    };
    slug: {
      type: 'slug';
    };
    excerpt: {
      type: 'structured_text';
    };
    content: {
      type: 'structured_text';
      blocks:
        | Demo
        | Image
        | QuestionAnswer
        | MultipleDemosBlock
        | InternalVideo
        | Video
        | CodesandboxEmbedBlock
        | CtaButton
        | TutorialVideo
        | ShowcaseProjectBlock
        | Table
        | ImageCarousel
        | TabsBlock
        | CopyPromptButtonBlock
        | DocCallout;
    };
    author: {
      type: 'links';
    };
    category: {
      type: 'link';
    };
  }
>;
export const BlogPost = {
  ID: '810907',
  REF: { type: 'item_type', id: '810907' },
} as const;

export type CodesandboxEmbedBlock = ItemTypeDefinition<
  EnvironmentSettings,
  '1113148',
  {
    slug: {
      type: 'string';
    };
    preview: {
      type: 'file';
    };
  }
>;
export const CodesandboxEmbedBlock = {
  ID: '1113148',
  REF: { type: 'item_type', id: '1113148' },
} as const;

export type CopyPromptButtonBlock = ItemTypeDefinition<
  EnvironmentSettings,
  'QHwi-9HiQ56AAymCe-1spg',
  {
    prompt: {
      type: 'text';
    };
  }
>;
export const CopyPromptButtonBlock = {
  ID: 'QHwi-9HiQ56AAymCe-1spg',
  REF: { type: 'item_type', id: 'QHwi-9HiQ56AAymCe-1spg' },
} as const;

export type CtaButton = ItemTypeDefinition<
  EnvironmentSettings,
  '1989011',
  {
    text: {
      type: 'string';
    };
    url: {
      type: 'string';
    };
  }
>;
export const CtaButton = {
  ID: '1989011',
  REF: { type: 'item_type', id: '1989011' },
} as const;

export type Demo = ItemTypeDefinition<
  EnvironmentSettings,
  '810890',
  {
    demo: {
      type: 'link';
    };
  }
>;
export const Demo = {
  ID: '810890',
  REF: { type: 'item_type', id: '810890' },
} as const;

export type DocCallout = ItemTypeDefinition<
  EnvironmentSettings,
  '1437522',
  {
    callout_type: {
      type: 'string';
    };
    title: {
      type: 'string';
    };
    text: {
      type: 'structured_text';
    };
  }
>;
export const DocCallout = {
  ID: '1437522',
  REF: { type: 'item_type', id: '1437522' },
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

export type ImageCarousel = ItemTypeDefinition<
  EnvironmentSettings,
  'HX6gB2qVTHqjaHQL6EnJkw',
  {
    gallery: {
      type: 'gallery';
    };
    carousel_height: {
      type: 'integer';
    };
  }
>;
export const ImageCarousel = {
  ID: 'HX6gB2qVTHqjaHQL6EnJkw',
  REF: { type: 'item_type', id: 'HX6gB2qVTHqjaHQL6EnJkw' },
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

export type MultipleDemosBlock = ItemTypeDefinition<
  EnvironmentSettings,
  '810947',
  {
    demos: {
      type: 'links';
    };
  }
>;
export const MultipleDemosBlock = {
  ID: '810947',
  REF: { type: 'item_type', id: '810947' },
} as const;

export type QuestionAnswer = ItemTypeDefinition<
  EnvironmentSettings,
  '810941',
  {
    question: {
      type: 'structured_text';
    };
    answer: {
      type: 'structured_text';
    };
  }
>;
export const QuestionAnswer = {
  ID: '810941',
  REF: { type: 'item_type', id: '810941' },
} as const;

export type Recipe = ItemTypeDefinition<
  EnvironmentSettings,
  'KqL8W3bSSSCZIZJgUEWPqQ',
  {
    card_image: {
      type: 'file';
    };
    featured_image: {
      type: 'file';
    };
    seo_settings: {
      type: 'seo';
    };
    title: {
      type: 'string';
    };
    card_description: {
      type: 'string';
    };
    content: {
      type: 'structured_text';
      blocks: Image | InternalVideo;
    };
    recipe: {
      type: 'file';
    };
    slug: {
      type: 'slug';
    };
    position: {
      type: 'integer';
    };
  }
>;
export const Recipe = {
  ID: 'KqL8W3bSSSCZIZJgUEWPqQ',
  REF: { type: 'item_type', id: 'KqL8W3bSSSCZIZJgUEWPqQ' },
} as const;

export type ShowcaseProjectBlock = ItemTypeDefinition<
  EnvironmentSettings,
  '2023385',
  {
    showcase_projects: {
      type: 'links';
    };
  }
>;
export const ShowcaseProjectBlock = {
  ID: '2023385',
  REF: { type: 'item_type', id: '2023385' },
} as const;

export type TabBlock = ItemTypeDefinition<
  EnvironmentSettings,
  'GjLOu646QL6-cZv7-xrZOw',
  {
    title: {
      type: 'string';
    };
    content: {
      type: 'structured_text';
      blocks: Image | Video | DocCallout;
    };
  }
>;
export const TabBlock = {
  ID: 'GjLOu646QL6-cZv7-xrZOw',
  REF: { type: 'item_type', id: 'GjLOu646QL6-cZv7-xrZOw' },
} as const;

export type Table = ItemTypeDefinition<
  EnvironmentSettings,
  '2033750',
  {
    table: {
      type: 'json';
    };
  }
>;
export const Table = {
  ID: '2033750',
  REF: { type: 'item_type', id: '2033750' },
} as const;

export type TabsBlock = ItemTypeDefinition<
  EnvironmentSettings,
  'Ofx0DBoZT4qi3lR538stGQ',
  {
    tabs: {
      type: 'rich_text';
      blocks: TabBlock;
    };
  }
>;
export const TabsBlock = {
  ID: 'Ofx0DBoZT4qi3lR538stGQ',
  REF: { type: 'item_type', id: 'Ofx0DBoZT4qi3lR538stGQ' },
} as const;

export type TutorialVideo = ItemTypeDefinition<
  EnvironmentSettings,
  '1989853',
  {
    tutorials: {
      type: 'links';
    };
  }
>;
export const TutorialVideo = {
  ID: '1989853',
  REF: { type: 'item_type', id: '1989853' },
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

export type AnyBlock =
  | CodesandboxEmbedBlock
  | CopyPromptButtonBlock
  | CtaButton
  | Demo
  | DocCallout
  | Image
  | ImageCarousel
  | InternalVideo
  | MultipleDemosBlock
  | QuestionAnswer
  | ShowcaseProjectBlock
  | TabBlock
  | Table
  | TabsBlock
  | TutorialVideo
  | Video;
export type AnyModel = BlogPost | Recipe;
export type AnyBlockOrModel = AnyBlock | AnyModel;

/*
 * Delete the model recipe. The recipes have no page:
 * /marketplace/recipes and /marketplace/recipes/* redirect to the blog
 * post "schema-import-exports-and-recipes".
 *
 * 1. In each blog_post, replace a link to a recipe with the text of the
 *    link. Publish the post again only when it had no other changes.
 * 2. Remove recipe from each validator that lets a field link it.
 * 3. Delete the recipe records, then the model.
 *
 * Each step finds what to change, and skips what is not there. Thus a
 * second run does nothing.
 */
type Node = { type: string; item?: string; children?: Node[] };

// Replace each link to a recipe with its children (the spans of its text).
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

export default async function (client: Client): Promise<void> {
  const itemTypes = await client.itemTypes.list();
  const recipe = itemTypes.find((t) => t.api_key === 'recipe');

  if (!recipe) {
    console.log('recipe: not found, skip');
    return;
  }

  const recipes = await client.items.list({ filter: { type: 'recipe' } });
  const ids = new Set(recipes.map((r) => r.id));

  // Step 1: the links in blog_post.
  const posts = new Map<string, true>();

  for (const r of recipes) {
    const referrers = await client.items.references(r.id, {
      version: 'current',
    });

    for (const ref of referrers) {
      const type = itemTypes.find((t) => t.id === ref.item_type.id);

      if (type?.api_key !== 'blog_post') {
        throw new Error(`recipe ${r.id}: ${type?.api_key} ${ref.id} links it. Change it first.`);
      }

      posts.set(ref.id, true);
    }
  }

  for (const id of posts.keys()) {
    const post = await client.items.find(id);
    const wasPublished = post.meta.status === 'published';
    const update: Record<string, unknown> = {};
    let total = 0;

    for (const fieldKey of ['content', 'excerpt']) {
      const value = post[fieldKey] as { document: Node } | null;

      if (!value?.document) continue;

      const result = unlink(value.document, ids);

      if (result.changed === 0) continue;

      update[fieldKey] = { ...value, document: result.node };
      total += result.changed;
    }

    if (total === 0) continue;

    await client.items.update(id, update);
    console.log(`blog_post ${id}: ${total} links to recipes removed`);

    if (wasPublished) {
      await client.items.publish(id);
      console.log(`blog_post ${id}: published`);
    }
  }

  // Step 2: the validators.
  for (const type of itemTypes) {
    if (type.id === recipe.id) continue;

    for (const field of await client.fields.list(type.id)) {
      const validators = field.validators as Record<string, { item_types?: string[] }>;
      let changed = false;

      for (const validator of Object.values(validators)) {
        if (!validator?.item_types?.includes(recipe.id)) continue;

        validator.item_types = validator.item_types.filter((t) => t !== recipe.id);
        changed = true;
      }

      if (!changed) continue;

      await client.fields.update(field.id, { validators });
      console.log(`${type.api_key}.${field.api_key}: recipe removed`);
    }
  }

  // Step 3: the records and the model.
  for (const r of recipes) {
    await client.items.destroy(r.id);
  }
  console.log(`recipe: ${recipes.length} records deleted`);

  await client.itemTypes.destroy(recipe.id);
  console.log('recipe: model deleted');
}
