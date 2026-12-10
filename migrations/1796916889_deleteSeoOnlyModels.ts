import { ApiError, type Client } from 'datocms/lib/cma-client-node';

// The pages of these models are in the code, with their SEO in src/data/.
// The models held only the SEO of one page, or the highlighted partners of
// /tech-partners (now the order of the tech_partner collection).
const models = [
  'about_page',
  'blog',
  'changelog',
  'pricing_page',
  'academy_page',
  'customer_stories_index',
  'glossary_page',
  'user_guides_home',
  'home_page',
  'team_page',
  'tech_partners_page',
];

// The SEO of these pages is in the code too. The feature pages do not
// exist any more, and no code reads features_index.readability.
const fields = [
  'plugins_page::seo',
  'docs_page::seo',
  'success_stories_index::seo',
  'feature::seo',
  'features_index::readability',
];

// Give null when the resource does not exist, thus a second run does nothing.
async function findOrNull<T>(promise: Promise<T>): Promise<T | null> {
  try {
    return await promise;
  } catch (error) {
    if (error instanceof ApiError && error.response.status === 404) return null;
    throw error;
  }
}

export default async function (client: Client): Promise<void> {
  for (const apiKey of models) {
    const itemType = await findOrNull(client.itemTypes.find(apiKey));
    if (!itemType) {
      console.log(`Skip model ${apiKey}: it does not exist`);
      continue;
    }
    await client.itemTypes.destroy(itemType.id);
    console.log(`Deleted model ${apiKey}`);
  }

  for (const apiKey of fields) {
    const field = await findOrNull(client.fields.find(apiKey));
    if (!field) {
      console.log(`Skip field ${apiKey}: it does not exist`);
      continue;
    }
    await client.fields.destroy(field.id);
    console.log(`Deleted field ${apiKey}`);
  }
}
