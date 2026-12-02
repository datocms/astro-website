import { type Client } from 'datocms/lib/cma-client-node';

/*
 * The content of a blog post accepts the callout block of the docs (a box
 * with a kind, a title and a text). The blog renders it with the component
 * of the docs.
 */
const FIELD = 'blog_post::content';
const DOC_CALLOUT = '1437522';

export default async function (client: Client): Promise<void> {
  const field = await client.fields.find(FIELD);

  // The check narrows the validators to the validators of Structured Text.
  if (field.field_type !== 'structured_text') {
    throw new Error(`${FIELD} is a ${field.field_type} field, not a structured_text field`);
  }

  const blocks = field.validators.structured_text_blocks;

  // Skip when the field already accepts the block, thus a second run
  // changes nothing.
  if (blocks.item_types.includes(DOC_CALLOUT)) {
    console.log(`Skip ${FIELD}: the field already accepts the callout`);
    return;
  }

  await client.fields.update(field.id, {
    validators: {
      ...field.validators,
      structured_text_blocks: { ...blocks, item_types: [...blocks.item_types, DOC_CALLOUT] },
    },
  });

  console.log(`${FIELD}: the field accepts the callout`);
}
