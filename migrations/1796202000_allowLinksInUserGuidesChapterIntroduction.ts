import { type Client } from 'datocms/lib/cma-client-node';

/*
 * The introduction of a user guides chapter had no models in its link
 * validator. Thus the normalize-structured-text webhook could not change a
 * link to a page of the site into a link to its record, and it opened a
 * Basecamp card at each save. The field now accepts links to the same
 * models as the content of an episode.
 */
const FIELD = 'user_guides_chapter::introduction';
const SOURCE_FIELD = 'user_guides_episode::content';

async function findStructuredTextField(client: Client, id: string) {
  const field = await client.fields.find(id);

  // The check narrows the validators to the validators of Structured Text.
  if (field.field_type !== 'structured_text') {
    throw new Error(`${id} is a ${field.field_type} field, not a structured_text field`);
  }

  return field;
}

export default async function (client: Client): Promise<void> {
  const field = await findStructuredTextField(client, FIELD);
  const source = await findStructuredTextField(client, SOURCE_FIELD);

  const links = field.validators.structured_text_links;
  const sourceItemTypes = source.validators.structured_text_links.item_types;

  // Skip when the field already accepts the models, thus a second run
  // changes nothing.
  if (sourceItemTypes.every((id) => links.item_types.includes(id))) {
    console.log(`Skip ${FIELD}: the links already accept the models`);
    return;
  }

  await client.fields.update(field.id, {
    validators: {
      ...field.validators,
      structured_text_links: { ...links, item_types: sourceItemTypes },
    },
  });

  console.log(`${FIELD}: the links accept ${sourceItemTypes.length} models`);
}
