import { type Client } from 'datocms/lib/cma-client-node';

/*
 * An earlier migration moved the files of `image_next` and `video_next`
 * into `image` and `video`, and the site reads only the main fields. This
 * migration deletes the two `_next` fields.
 *
 * A second run finds no fields and does nothing.
 */
const FIELDS = ['image::image_next', 'internal_video::video_next'];

export default async function (client: Client): Promise<void> {
  for (const id of FIELDS) {
    try {
      const field = await client.fields.find(id);
      await client.fields.destroy(field.id);
      console.log(`${id}: deleted`);
    } catch (error) {
      if (error instanceof Error && error.message.includes('NOT_FOUND')) {
        console.log(`${id}: not found, skipped`);
        continue;
      }
      throw error;
    }
  }
}
