import {
  type Client,
  isItemWithOptionalIdAndMeta,
  mapBlocksInNonLocalizedFieldValue,
  mapNormalizedFieldValuesAsync,
  SchemaRepository,
} from 'datocms/lib/cma-client-node';

/*
 * The image block has `image` and `image_next`, and the internal_video
 * block has `video` and `video_next`. The site shows the `_next` file when
 * it is set. This migration moves each `_next` file into the main field and
 * empties the `_next` field. A block with no `_next` file does not change.
 *
 * The blocks can be inside other blocks (tabs_block > tab_block), and in
 * localized fields. A record that had no other changes is published again.
 * A record with a draft is not published: the log names it.
 *
 * A second run finds no `_next` files and does nothing.
 */
const MOVES: Record<string, { from: string; to: string }> = {
  image: { from: 'image_next', to: 'image' },
  internal_video: { from: 'video_next', to: 'video' },
};

type Block = {
  id?: string;
  type: 'item';
  attributes: Record<string, unknown>;
  relationships: { item_type: { data: { id: string } } };
};

export async function moveNextFiles(client: Client, dryRun: boolean): Promise<void> {
  const repo = new SchemaRepository(client);
  const moveOfType = new Map<string, { from: string; to: string }>();

  for (const [apiKey, move] of Object.entries(MOVES)) {
    moveOfType.set((await repo.getItemTypeByApiKey(apiKey)).id, move);
  }

  const targets = await Promise.all(Object.keys(MOVES).map((k) => repo.getItemTypeByApiKey(k)));
  const models = (await repo.getModelsEmbeddingBlocks(targets)).filter((m) => !m.modular_block);

  let moved = 0;
  const drafts: string[] = [];

  for (const model of models) {
    const fields = await repo.getItemTypeFields(model);

    for await (const record of client.items.rawListPagedIterator({
      filter: { type: model.id },
      version: 'current',
      nested: true,
    })) {
      const update: Record<string, unknown> = {};
      const log: string[] = [];

      for (const field of fields) {
        // The paths of the blocks (in this field) that change.
        const changed: string[] = [];

        const value = await mapNormalizedFieldValuesAsync(
          record.attributes[field.api_key],
          field,
          (_locale, localeValue) =>
            mapBlocksInNonLocalizedFieldValue(
              localeValue,
              field.field_type,
              repo,
              (block, path) => {
                if (!isItemWithOptionalIdAndMeta(block)) return block;

                const b = block as unknown as Block;
                const key = path.join('.');
                const move = moveOfType.get(b.relationships.item_type.data.id);

                if (move && b.attributes[move.from]) {
                  changed.push(key);
                  log.push(`${move.to} ${b.id}`);

                  return {
                    type: 'item',
                    id: b.id,
                    attributes: { [move.to]: b.attributes[move.from], [move.from]: null },
                    relationships: b.relationships,
                  } as never;
                }

                // A block that holds a changed block sends only the fields
                // with the change. An unchanged block sends only its ID.
                const holders = Object.keys(b.attributes).filter((apiKey) =>
                  changed.some((c) => c.startsWith(`${key}.attributes.${apiKey}.`)),
                );

                if (holders.length === 0) return b.id as never;

                changed.push(key);

                return {
                  type: 'item',
                  id: b.id,
                  attributes: Object.fromEntries(holders.map((k) => [k, b.attributes[k]])),
                  relationships: b.relationships,
                } as never;
              },
              { traversalDirection: 'bottom-up' },
            ),
        );

        if (changed.length > 0) update[field.api_key] = value;
      }

      if (Object.keys(update).length === 0) continue;

      const status = record.meta.status;
      moved += log.length;
      console.log(`${model.api_key} ${record.id} (${status}): ${log.join(', ')}`);

      if (dryRun) {
        if (status === 'updated') drafts.push(`${model.api_key} ${record.id}`);
        continue;
      }

      await client.items.update(record.id, update);

      if (status === 'published') {
        await client.items.publish(record.id);
      } else if (status === 'updated') {
        drafts.push(`${model.api_key} ${record.id}`);
      }
    }
  }

  console.log(`${dryRun ? '[dry run] ' : ''}${moved} files moved`);

  if (drafts.length > 0) {
    console.log(`Not published again (they have a draft):\n  ${drafts.join('\n  ')}`);
  }
}

export default async function (client: Client): Promise<void> {
  await moveNextFiles(client, false);
}
