import { type Client, type ItemTypeDefinition } from 'datocms/lib/cma-client-node';

// Schema type definitions
type EnvironmentSettings = {
  locales: 'en';
};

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

export type InDepthCtaBlock = ItemTypeDefinition<
  EnvironmentSettings,
  '810963',
  {
    cta: {
      type: 'link';
    };
  }
>;
export const InDepthCtaBlock = {
  ID: '810963',
  REF: { type: 'item_type', id: '810963' },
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

export type SuccessStory = ItemTypeDefinition<
  EnvironmentSettings,
  '810887',
  {
    challenge: {
      type: 'structured_text';
    };
    content: {
      type: 'structured_text';
      blocks: Image | InternalVideo | Video | InDepthCtaBlock;
    };
    cover_image: {
      type: 'file';
    };
    duotone_color1: {
      type: 'color';
    };
    main_results_image: {
      type: 'file';
    };
    project_url: {
      type: 'string';
    };
    tags: {
      type: 'links';
    };
    duotone_color2: {
      type: 'color';
    };
    main_results: {
      type: 'rich_text';
      blocks: SuccessStoryResult;
    };
    name: {
      type: 'string';
    };
    result: {
      type: 'structured_text';
    };
    slug: {
      type: 'slug';
    };
    title: {
      type: 'structured_text';
    };
    use_case: {
      type: 'link';
    };
    accent_color: {
      type: 'color';
    };
    key_features: {
      type: 'links';
    };
    logo: {
      type: 'file';
    };
    numbers: {
      type: 'rich_text';
      blocks: SuccessStoryNumber;
    };
    subtitle: {
      type: 'structured_text';
    };
    industry: {
      type: 'links';
    };
    partner: {
      type: 'link';
    };
    position: {
      type: 'integer';
    };
  }
>;
export const SuccessStory = {
  ID: '810887',
  REF: { type: 'item_type', id: '810887' },
} as const;

export type SuccessStoryNumber = ItemTypeDefinition<
  EnvironmentSettings,
  '810953',
  {
    number: {
      type: 'string';
    };
    label: {
      type: 'string';
    };
  }
>;
export const SuccessStoryNumber = {
  ID: '810953',
  REF: { type: 'item_type', id: '810953' },
} as const;

export type SuccessStoryResult = ItemTypeDefinition<
  EnvironmentSettings,
  '810954',
  {
    title: {
      type: 'string';
    };
    description: {
      type: 'structured_text';
    };
  }
>;
export const SuccessStoryResult = {
  ID: '810954',
  REF: { type: 'item_type', id: '810954' },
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
  Image | InDepthCtaBlock | InternalVideo | SuccessStoryNumber | SuccessStoryResult | Video;
export type AnyModel = SuccessStory;
export type AnyBlockOrModel = AnyBlock | AnyModel;

/*
 * Delete the three colours of success_story: accent_color, duotone_color1
 * and duotone_color2. The site, the apps of web and sales-tools do not
 * read them. The migration finds each field by its api_key and skips a
 * field that is not there, thus a second run does nothing.
 */
const FIELDS = ['accent_color', 'duotone_color1', 'duotone_color2'];

export default async function (client: Client): Promise<void> {
  const model = (await client.itemTypes.list()).find((t) => t.api_key === 'success_story');

  if (!model) {
    console.log('success_story: not found, skip');
    return;
  }

  const fields = await client.fields.list(model.id);

  for (const apiKey of FIELDS) {
    const field = fields.find((f) => f.api_key === apiKey);

    if (!field) {
      console.log(`success_story.${apiKey}: not found, skip`);
      continue;
    }

    await client.fields.destroy(field.id);
    console.log(`success_story.${apiKey}: deleted`);
  }
}
