import { type Client } from 'datocms/lib/cma-client-node';

/*
 * The site and the CMS draw the cover of a casual chat from the portraits of
 * its guests. No page reads `cover_image`: this migration deletes the field.
 * The files stay in the media area.
 *
 * A second run finds no field and does nothing.
 */
const MODEL = 'customer_story';
const FIELD = 'cover_image';

export default async function (client: Client): Promise<void> {
  const fields = await client.fields.list(MODEL);
  const field = fields.find((candidate) => candidate.api_key === FIELD);

  if (!field) {
    console.log(`${MODEL}.${FIELD}: not found, skipped`);
    return;
  }

  await client.fields.destroy(field.id);
  console.log(`${MODEL}.${FIELD}: deleted`);
}
