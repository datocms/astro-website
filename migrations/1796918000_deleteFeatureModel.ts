import { ApiError, type Client } from 'datocms/lib/cma-client-node';

// The `feature` model was a short, outdated copy of part of `plan_feature`,
// and its pages are gone: the old URLs redirect to the pillar pages. The
// content now links to plan features. Take `feature` out of the fields
// that can link to it, then delete the model and its records.
const validatorKeys = ['structured_text_links', 'items_item_type', 'item_item_type'] as const;

export default async function (client: Client): Promise<void> {
  let feature;
  try {
    feature = await client.itemTypes.find('feature');
  } catch (error) {
    // A new run finds no model: it changes nothing.
    if (error instanceof ApiError && error.response.status === 404) return;
    throw error;
  }

  for (const itemType of await client.itemTypes.list()) {
    if (itemType.id === feature.id) continue;
    for (const field of await client.fields.list(itemType.id)) {
      const validators = field.validators as Record<string, { item_types: string[] } | undefined>;
      const key = validatorKeys.find((k) => validators[k]?.item_types.includes(feature.id));
      if (!key) continue;

      await client.fields.update(field.id, {
        validators: {
          ...validators,
          [key]: {
            ...validators[key],
            item_types: validators[key]!.item_types.filter((id) => id !== feature.id),
          },
        },
      });
    }
  }

  await client.itemTypes.destroy(feature.id);
}
