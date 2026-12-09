import { type Client, type ItemTypeDefinition } from 'datocms/lib/cma-client-node';

// Schema type definitions
type EnvironmentSettings = {
  locales: 'en';
};

export type GlossaryEntry = ItemTypeDefinition<
  EnvironmentSettings,
  'DZJw1D-_Scyp6GOWQzQhBA',
  {
    title: {
      type: 'string';
    };
    description: {
      type: 'structured_text';
    };
    link: {
      type: 'link';
    };
    url: {
      type: 'string';
    };
  }
>;
export const GlossaryEntry = {
  ID: 'DZJw1D-_Scyp6GOWQzQhBA',
  REF: { type: 'item_type', id: 'DZJw1D-_Scyp6GOWQzQhBA' },
} as const;

export type AnyBlock = never;
export type AnyModel = GlossaryEntry;
export type AnyBlockOrModel = AnyBlock | AnyModel;

/*
 * The site reads glossary_entry.link, and uses "url" only when "link" is
 * empty. The migration 1796387987_addLinkToGlossaryEntry kept "url" on
 * every entry, because the old site read it. The old site is gone, thus
 * this migration empties "url" on each entry that has a "link", and
 * publishes it again. An entry with no record to link (a CMA reference
 * page, /security, /plugins, /starters) keeps its "url".
 *
 * An entry with an empty "url" is skipped, thus a second run does
 * nothing. An entry that has changes that are not published is skipped
 * too, and the log names it.
 */
const URL_HINT = 'Only for a page with no record: else use Link';

export default async function (client: Client): Promise<void> {
  const model = (await client.itemTypes.list()).find((t) => t.api_key === 'glossary_entry');

  if (!model) {
    console.log('glossary_entry: not found, skip');
    return;
  }

  const urlField = (await client.fields.list(model.id)).find((f) => f.api_key === 'url');

  if (urlField && urlField.hint !== URL_HINT) {
    await client.fields.update(urlField.id, { hint: URL_HINT });
    console.log('url: hint changed');
  }

  let emptied = 0;

  for await (const entry of client.items.listPagedIterator({
    filter: { type: 'glossary_entry' },
    version: 'current',
  })) {
    const record = entry as unknown as { url: string | null; link: string | null };

    if (!record.url || !record.link) continue;

    if (entry.meta.status !== 'published') {
      console.log(`${entry.id}: status ${entry.meta.status}, skip`);
      continue;
    }

    await client.items.update(entry.id, { url: null });
    await client.items.publish(entry.id);
    emptied++;
  }

  console.log(`url emptied and published: ${emptied}`);
}
