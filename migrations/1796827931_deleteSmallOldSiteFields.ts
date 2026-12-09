import { type Client, type ItemTypeDefinition } from 'datocms/lib/cma-client-node';

// Schema type definitions
type EnvironmentSettings = {
  locales: 'en';
};

export type AcademyCourse = ItemTypeDefinition<
  EnvironmentSettings,
  'U3kd4iQNQbeKldEq1whk8Q',
  {
    illustration: {
      type: 'string';
    };
    name: {
      type: 'string';
    };
    slug: {
      type: 'slug';
    };
    introduction: {
      type: 'structured_text';
    };
    chapters: {
      type: 'links';
    };
    seo: {
      type: 'seo';
    };
    position: {
      type: 'integer';
    };
  }
>;
export const AcademyCourse = {
  ID: 'U3kd4iQNQbeKldEq1whk8Q',
  REF: { type: 'item_type', id: 'U3kd4iQNQbeKldEq1whk8Q' },
} as const;

export type BlogPost = ItemTypeDefinition<
  EnvironmentSettings,
  '810907',
  {
    cover_image: {
      type: 'file';
    };
    seo_h1: {
      type: 'string';
    };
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

export type ChangelogCategory = ItemTypeDefinition<
  EnvironmentSettings,
  '810926',
  {
    name: {
      type: 'string';
    };
    color: {
      type: 'color';
    };
    position: {
      type: 'integer';
    };
  }
>;
export const ChangelogCategory = {
  ID: '810926',
  REF: { type: 'item_type', id: '810926' },
} as const;

export type ChangelogEntry = ItemTypeDefinition<
  EnvironmentSettings,
  '810908',
  {
    slug: {
      type: 'slug';
    };
    title: {
      type: 'string';
    };
    seo: {
      type: 'seo';
    };
    show_in_blog: {
      type: 'boolean';
    };
    content: {
      type: 'structured_text';
      blocks: Image | InternalVideo | TabsBlock | CopyPromptButtonBlock;
    };
    categories: {
      type: 'links';
    };
  }
>;
export const ChangelogEntry = {
  ID: '810908',
  REF: { type: 'item_type', id: '810908' },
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
    font_size: {
      type: 'string';
    };
    padding: {
      type: 'string';
    };
    style: {
      type: 'string';
    };
    alignment: {
      type: 'string';
    };
  }
>;
export const CtaButton = {
  ID: '1989011',
  REF: { type: 'item_type', id: '1989011' },
} as const;

export type CustomerStory = ItemTypeDefinition<
  EnvironmentSettings,
  'AwLZL1fhRjaTglnFeGDgyw',
  {
    cover_image: {
      type: 'file';
    };
    seo_h1: {
      type: 'string';
    };
    seo_settings: {
      type: 'seo';
    };
    title: {
      type: 'string';
    };
    slug: {
      type: 'slug';
    };
    yoast_analysis: {
      type: 'json';
    };
    agency: {
      type: 'link';
    };
    canonical_url: {
      type: 'string';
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
        | TabsBlock;
    };
    partner: {
      type: 'link';
    };
    people: {
      type: 'links';
    };
  }
>;
export const CustomerStory = {
  ID: 'AwLZL1fhRjaTglnFeGDgyw',
  REF: { type: 'item_type', id: 'AwLZL1fhRjaTglnFeGDgyw' },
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

export type DocsHomeDocCardBlock = ItemTypeDefinition<
  EnvironmentSettings,
  'WtrhSbwkSV6aSaKolhcS_g',
  {
    badge: {
      type: 'string';
    };
    target: {
      type: 'link';
    };
    override_title: {
      type: 'string';
    };
    description: {
      type: 'string';
    };
  }
>;
export const DocsHomeDocCardBlock = {
  ID: 'WtrhSbwkSV6aSaKolhcS_g',
  REF: { type: 'item_type', id: 'WtrhSbwkSV6aSaKolhcS_g' },
} as const;

export type DocsHomeExternalCardBlock = ItemTypeDefinition<
  EnvironmentSettings,
  'dZccjTdAT76O6Zn1K9NCzA',
  {
    badge: {
      type: 'string';
    };
    title: {
      type: 'string';
    };
    url: {
      type: 'string';
    };
    description: {
      type: 'string';
    };
    cta_label: {
      type: 'string';
    };
  }
>;
export const DocsHomeExternalCardBlock = {
  ID: 'dZccjTdAT76O6Zn1K9NCzA',
  REF: { type: 'item_type', id: 'dZccjTdAT76O6Zn1K9NCzA' },
} as const;

export type DocsHomeSectionBlock = ItemTypeDefinition<
  EnvironmentSettings,
  'LPUbZKMLS4eQxDdRsESXFg',
  {
    kicker: {
      type: 'string';
    };
    title: {
      type: 'string';
    };
    width: {
      type: 'string';
    };
    columns: {
      type: 'string';
    };
    cards: {
      type: 'rich_text';
      blocks: DocsHomeDocCardBlock | DocsHomeExternalCardBlock;
    };
  }
>;
export const DocsHomeSectionBlock = {
  ID: 'LPUbZKMLS4eQxDdRsESXFg',
  REF: { type: 'item_type', id: 'LPUbZKMLS4eQxDdRsESXFg' },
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
  | DocsHomeDocCardBlock
  | DocsHomeExternalCardBlock
  | DocsHomeSectionBlock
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
export type AnyModel =
  AcademyCourse | BlogPost | ChangelogCategory | ChangelogEntry | CustomerStory;
export type AnyBlockOrModel = AnyBlock | AnyModel;

/*
 * Delete the small fields that only the old site read:
 *
 * - cta_button: alignment, font_size, padding, style. The site reads only
 *   text and url, and the design gives the style.
 * - blog_post: cover_image (pixel_cover replaces it), seo_h1.
 * - customer_story: seo_h1.
 * - changelog_category: color.
 * - changelog_entry: show_in_blog.
 * - academy_course: illustration. Only this field uses the Tile Picker
 *   plugin, thus the migration uninstalls the plugin too.
 * - docs_home_section_block: kicker.
 *
 * blog_post.cover_image and changelog_category.color are the image preview
 * of their model in the CMS, and a field that is the preview cannot be
 * deleted. Thus blog_post gets pixel_cover as its preview, and
 * changelog_category gets no preview.
 *
 * The migration finds each model, field and plugin by its api_key or its
 * package and skips what is not there, thus a second run does nothing.
 */
const FIELDS: Record<string, string[]> = {
  cta_button: ['alignment', 'font_size', 'padding', 'style'],
  blog_post: ['cover_image', 'seo_h1'],
  customer_story: ['seo_h1'],
  changelog_category: ['color'],
  changelog_entry: ['show_in_blog'],
  academy_course: ['illustration'],
  docs_home_section_block: ['kicker'],
};

const TILE_PICKER = 'datocms-plugin-tile-picker';

export default async function (client: Client): Promise<void> {
  const itemTypes = await client.itemTypes.list();
  const model = (apiKey: string) => itemTypes.find((t) => t.api_key === apiKey);

  const blogPost = model('blog_post');
  if (blogPost) {
    const pixelCover = (await client.fields.list(blogPost.id)).find(
      (f) => f.api_key === 'pixel_cover',
    );
    if (pixelCover && blogPost.presentation_image_field?.id !== pixelCover.id) {
      await client.itemTypes.update(blogPost.id, {
        presentation_image_field: { type: 'field', id: pixelCover.id },
      });
      console.log('blog_post: preview is pixel_cover');
    }
  }

  const changelogCategory = model('changelog_category');
  if (changelogCategory?.presentation_image_field) {
    await client.itemTypes.update(changelogCategory.id, {
      presentation_image_field: null,
    });
    console.log('changelog_category: no preview');
  }

  for (const [apiKey, fieldKeys] of Object.entries(FIELDS)) {
    const itemType = model(apiKey);

    if (!itemType) {
      console.log(`${apiKey}: not found, skip`);
      continue;
    }

    const fields = await client.fields.list(itemType.id);

    for (const fieldKey of fieldKeys) {
      const field = fields.find((f) => f.api_key === fieldKey);

      if (!field) {
        console.log(`${apiKey}.${fieldKey}: not found, skip`);
        continue;
      }

      await client.fields.destroy(field.id);
      console.log(`${apiKey}.${fieldKey}: deleted`);
    }
  }

  const tilePicker = (await client.plugins.list()).find((p) => p.package_name === TILE_PICKER);

  if (tilePicker) {
    await client.plugins.destroy(tilePicker.id);
    console.log(`${TILE_PICKER}: uninstalled`);
  }
}
