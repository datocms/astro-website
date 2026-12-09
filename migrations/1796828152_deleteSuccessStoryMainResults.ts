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
    main_results_image: {
      type: 'file';
    };
    project_url: {
      type: 'string';
    };
    tags: {
      type: 'links';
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
 * Delete the "main results" of success_story: the long sentences of
 * main_results (with the block success_story_result, which only this
 * field uses) and main_results_image. The page of a case study shows the
 * field "numbers" in their place, and keeps it. The site, the apps of web
 * and sales-tools do not read the deleted fields.
 *
 * The migration deletes the fields first, then the block model. It finds
 * each one by its api_key and skips what is not there, thus a second run
 * does nothing.
 */
const FIELDS = ['main_results', 'main_results_image'];
const BLOCK = 'success_story_result';

export default async function (client: Client): Promise<void> {
  const itemTypes = await client.itemTypes.list();
  const successStory = itemTypes.find((t) => t.api_key === 'success_story');

  if (successStory) {
    const fields = await client.fields.list(successStory.id);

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

  const block = itemTypes.find((t) => t.api_key === BLOCK);

  if (!block) {
    console.log(`${BLOCK}: not found, skip`);
    return;
  }

  await client.itemTypes.destroy(block.id);
  console.log(`${BLOCK}: deleted`);
}
