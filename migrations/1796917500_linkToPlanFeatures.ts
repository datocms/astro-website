import { type Client } from 'datocms/lib/cma-client-node';

// The `plan_feature` model is the list of the features of DatoCMS: the
// pricing table shows it, and each record has the URL of a page with more
// details. Let the fields that link to a `feature` record also link to a
// `plan_feature` record. A later migration removes `feature`.
const linkFields = [
  'user_guides_episode::content',
  'question_answer::answer',
  'question_answer::question',
  'doc_callout::text',
  'reason_to_consider::content',
  'product_difference::datocms_take',
  'feature_regular_card::links',
  'tab_block::content',
  'success_story::content',
  'success_story::key_features',
  'doc_page::content',
  'partner::description',
  'support_topic::description',
  'faq::answer',
  'tech_partner::description',
  'academy_chapter::content',
  'user_guides_chapter::introduction',
  'customer_story::content',
  'glossary_entry::link',
  'changelog_entry::content',
  'showcase_project::in_depth_explanation',
  'blog_post::content',
  'blog_post::excerpt',
];

const validatorKeys = ['structured_text_links', 'items_item_type', 'item_item_type'] as const;

export default async function (client: Client): Promise<void> {
  const planFeature = await client.itemTypes.find('plan_feature');

  for (const fieldId of linkFields) {
    const field = await client.fields.find(fieldId);
    const validators = field.validators as Record<string, { item_types: string[] } | undefined>;
    const key = validatorKeys.find((k) => validators[k]);
    if (!key) throw new Error(`${fieldId}: no link validator`);

    const itemTypes = validators[key]!.item_types;
    // Skip a field that already accepts the model: a new run changes nothing.
    if (itemTypes.includes(planFeature.id)) continue;

    await client.fields.update(field.id, {
      validators: {
        ...validators,
        [key]: { ...validators[key], item_types: [...itemTypes, planFeature.id] },
      },
    });
  }
}
