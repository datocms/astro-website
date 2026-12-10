import { type Client } from 'datocms/lib/cma-client-node';

// The site makes the share image of each page (the generated OG card), and
// it always sends `twitter:card` with `summary_large_image`. Thus the image
// and the Twitter card of an SEO field have no effect. Hide them in the
// editor of each SEO field. The social previews show a card without an
// image, which is not what visitors get: keep only the Google preview.
const seoFields: Array<[model: string, field: string]> = [
  ['blog_post', 'seo_settings'],
  ['plugin', 'seo_settings'],
  ['changelog_entry', 'seo'],
  ['template_demo', 'seo'],
  ['product_comparison', 'seo_social'],
  ['customer_story', 'seo_settings'],
  ['academy_chapter', 'seo'],
  ['academy_course', 'seo'],
  ['research_program_page', 'seo'],
  ['features_index', 'seo'],
];

const hiddenParts = ['image', 'twitter_card'];

export default async function (client: Client): Promise<void> {
  for (const [modelApiKey, fieldApiKey] of seoFields) {
    const field = await client.fields.find(`${modelApiKey}::${fieldApiKey}`);
    const parameters = field.appearance.parameters as { fields: string[]; previews: string[] };

    await client.fields.update(field.id, {
      appearance: {
        ...field.appearance,
        parameters: {
          ...parameters,
          fields: parameters.fields.filter((part) => !hiddenParts.includes(part)),
          previews: ['google'],
        },
      },
    });
  }
}
