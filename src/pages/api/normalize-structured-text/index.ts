import { buildClient, type RawApiTypes } from '@datocms/cma-client';
import type { APIRoute } from 'astro';
import { DATOCMS_API_TOKEN, SECRET_API_TOKEN } from 'astro:env/server';
import { render } from 'datocms-structured-text-to-plain-text';
import { isLink, type ItemLink, type Node } from 'datocms-structured-text-utils';
import buildBasecampClient from '~/lib/basecamp';
import { handleUnexpectedError, invalidRequestResponse, json, withCORS } from '../_utils';
import { paramsToRecordId } from './_utils/pathnameToRecordId';
import { updateStructuredTextFields } from './_utils/updateStructuredTextFields';

type Payload = {
  entity: RawApiTypes.Item;
  related_entities: [RawApiTypes.ItemType];
};

type InternalLinkError = {
  message: string;
  linkText: string;
  url: string;
  fieldPath: string;
};

const ON_CALL_PROJECT = 33592490;
const ON_CALL_CARD_TABLE = 6361603213;
const TRIAGE_COLUMN = 6361603214;

function escapeHtml(text: string) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Finds a card of the On Call card table that names the record and that is
 * not done. The search skips the Done column and the Not now column: a card
 * there is closed, and a new problem must open a new card.
 */
async function findOpenCardForRecord(
  basecamp: Awaited<ReturnType<typeof buildBasecampClient>>,
  itemId: string,
) {
  const { body: cardTable } = await basecamp.cardTables.get({
    params: { bucketId: ON_CALL_PROJECT, cardTableId: ON_CALL_CARD_TABLE },
  });

  const openColumns = cardTable.lists.filter(
    (column) => column.type === 'Kanban::Triage' || column.type === 'Kanban::Column',
  );

  // The content of a card links to the record with this path.
  const recordPath = `/items/${itemId}/edit`;

  for (const column of openColumns) {
    for (let page = 1; ; page++) {
      const { body: cards } = await basecamp.cardTableCards.list({
        params: { bucketId: ON_CALL_PROJECT, columnId: column.id },
        query: { page },
      });

      const card = cards.find((card) => !card.completed && card.content?.includes(recordPath));

      if (card) {
        return card;
      }

      if (cards.length === 0) {
        break;
      }
    }
  }

  return undefined;
}

export const OPTIONS: APIRoute = () => {
  return new Response('OK', withCORS());
};

export const POST: APIRoute = async ({ url, request }) => {
  try {
    // Parse query string parameters
    const token = url.searchParams.get('token');
    const dryMode = url.searchParams.get('dry');

    // Ensure that the request is coming from a trusted source
    if (token !== SECRET_API_TOKEN) {
      return invalidRequestResponse('Invalid token', 401);
    }

    const {
      entity: item,
      related_entities: [itemType],
    } = (await request.json()) as Payload;

    const client = buildClient({ apiToken: DATOCMS_API_TOKEN });

    const { data: allFields } = await client.fields.rawRelated(itemType.id);

    function fieldsForItemTypeId(itemTypeId: string) {
      return allFields.filter((field) => field.relationships.item_type.data.id === itemTypeId);
    }

    function fieldById(id: string) {
      return allFields.find((field) => field.id === id)!;
    }

    // `originalUrl` is the URL before the change: the card shows it, because
    // a link that becomes an itemLink loses its URL. `targetItemId` is the
    // record of an itemLink that the change made.
    type Change = {
      fieldPath: string;
      node: Node;
      originalUrl: string | undefined;
      targetItemId: string | undefined;
    };
    const changesByFieldId: Record<string, Change[]> = {};

    const errors: InternalLinkError[] = [];

    const result = await updateStructuredTextFields(
      fieldsForItemTypeId,
      item,
      async (node, index, parent, fieldPath, field) => {
        async function run() {
          if (!isLink(node)) {
            return;
          }

          // Remove empty links
          if (!node.url) {
            parent.children = [
              ...parent.children.slice(0, index),
              ...node.children,
              ...parent.children.slice(index + 1),
            ] as any;

            return true;
          }

          // Skip anchor links
          if (node.url.startsWith('#')) {
            return;
          }

          let url: URL;

          try {
            url = new URL(node.url, 'https://www.datocms.com/');
          } catch {
            errors.push({
              message: 'Invalid URL!',
              linkText: render(node)!,
              url: node.url,
              fieldPath,
            });
            return;
          }

          // Fix URLs with duplicate https://
          if (url.pathname.indexOf('https://') >= 0) {
            url.pathname = url.pathname.slice(0, url.pathname.indexOf('https://'));
          }

          // Process external links
          if (url.hostname !== 'www.datocms.com') {
            const normalizedUrl = url.toString();

            if (node.url !== normalizedUrl) {
              node.url = normalizedUrl;
              return true;
            }

            return;
          }

          // Remove trailing slashes
          if (url.pathname.endsWith('/')) {
            url.pathname = url.pathname.slice(0, -1);
          }

          try {
            const result = await paramsToRecordId(url.pathname, request);
            const normalizedUrl = url.pathname + url.hash + url.search;

            let somethingChanged = false;

            // Convert URL links to internal DatoCMS item links where possible
            if (result.result === 'recordFound') {
              const itemId = result.recordId;
              const itemLinkNode = node as any as ItemLink;
              itemLinkNode.type = 'itemLink';
              itemLinkNode.item = itemId;

              const meta = itemLinkNode.meta || [];
              if (url.hash) {
                meta.push({ id: 'hash', value: url.hash });
              }
              if (url.search) {
                meta.push({ id: 'search', value: url.search });
              }
              if (meta.length > 0) {
                itemLinkNode.meta = meta;
              }
              delete (itemLinkNode as any).url;

              somethingChanged = true;
            } else if (node.url !== normalizedUrl) {
              node.url = normalizedUrl;
              somethingChanged = true;
            }

            if (result.result === 'invalidPathname' || result.result === 'invalidParams') {
              errors.push({
                message: 'URL does not exist',
                linkText: render(node)!,
                url: node.url,
                fieldPath,
              });
            }

            return somethingChanged;
          } catch (e) {
            errors.push({
              message: 'Invalid route? Something might be wrong on the website code',
              linkText: render(node)!,
              url: node.url,
              fieldPath,
            });
          }
        }

        const originalUrl = isLink(node) ? node.url : undefined;
        const result = await run();
        if (result) {
          changesByFieldId[field.id] = changesByFieldId[field.id] || [];
          const targetItemId = node.type === 'itemLink' ? (node as ItemLink).item : undefined;
          changesByFieldId[field.id]!.push({ fieldPath, node, originalUrl, targetItemId });
        }
        return result;
      },
    );

    if (dryMode) {
      return json({ errors }, withCORS());
    }

    if (typeof result === 'string') {
      return json({ result: 'No change needed' }, withCORS());
    }

    // Find the model of each record that a new itemLink points to.
    const targetItemIds = [
      ...new Set(
        Object.values(changesByFieldId)
          .flat()
          .flatMap((change) => (change.targetItemId ? [change.targetItemId] : [])),
      ),
    ];

    const modelIdByItemId = new Map<string, string>();

    if (targetItemIds.length > 0) {
      const { data: targetItems } = await client.items.rawList({
        filter: { ids: targetItemIds.join(',') },
        version: 'current',
        page: { limit: 500 },
      });

      for (const targetItem of targetItems) {
        modelIdByItemId.set(targetItem.id, targetItem.relationships.item_type.data.id);
      }
    }

    // A change is impossible when it makes an itemLink to a record of a model
    // that the link validator of the field does not accept. The other changes
    // (a URL that only changes its form) are always possible.
    const impossibleChangesByFieldId: Record<
      string,
      { changes: Change[]; missingModelIds: string[] }
    > = {};

    for (const [fieldId, changes] of Object.entries(changesByFieldId)) {
      const field = fieldById(fieldId);

      if (field.attributes.field_type !== 'structured_text') {
        throw new Error(`Field ${field.attributes.api_key} is not a Structured Text field`);
      }

      const acceptedModelIds = (
        field.attributes.validators.structured_text_links as { item_types: string[] }
      ).item_types;

      const impossibleChanges = changes.filter((change) => {
        const modelId = change.targetItemId && modelIdByItemId.get(change.targetItemId);
        return modelId && !acceptedModelIds.includes(modelId);
      });

      if (impossibleChanges.length > 0) {
        impossibleChangesByFieldId[fieldId] = {
          changes: impossibleChanges,
          missingModelIds: [
            ...new Set(
              impossibleChanges.map((change) => modelIdByItemId.get(change.targetItemId!)!),
            ),
          ],
        };
      }
    }

    if (Object.keys(impossibleChangesByFieldId).length > 0) {
      const basecamp = await buildBasecampClient();

      // Each save of the record calls this webhook again. When an open card
      // already names the record, do not open a second card.
      const openCard = await findOpenCardForRecord(basecamp, item.id);

      if (openCard) {
        return json(
          { result: `Open card already exists: ${openCard.app_url}`, errors },
          withCORS(),
        );
      }

      // The card shows the names of the models, not their IDs.
      const { data: itemTypes } = await client.itemTypes.rawList();
      const modelName = (itemTypeId: string) =>
        itemTypes.find((itemType) => itemType.id === itemTypeId)?.attributes.name ?? itemTypeId;
      const modelApiKey = (itemTypeId: string) =>
        itemTypes.find((itemType) => itemType.id === itemTypeId)?.attributes.api_key ?? itemTypeId;

      const recordModelName = modelName(item.relationships.item_type.data.id);
      const recordUrl = `https://cms.datocms.com/editor/item_types/${item.relationships.item_type.data.id}/items/${item.id}/edit`;

      const fieldList = Object.entries(impossibleChangesByFieldId)
        .map(([fieldId, { changes, missingModelIds }]) => {
          const field = fieldById(fieldId);
          const itemTypeId = field.relationships.item_type.data.id;
          const fieldUrl = `https://cms.datocms.com/schema/item_types/${itemTypeId}#f${fieldId}`;

          const linkList = changes
            .map(
              (change) =>
                /* HTML */ `<li>
                  "${escapeHtml(render(change.node) ?? '')}" →
                  ${escapeHtml(change.originalUrl ?? '(empty URL)')}
                </li>`,
            )
            .join('\n');

          return /* HTML */ `<li>
            <a href="${fieldUrl}"
              >${escapeHtml(modelName(itemTypeId))} › ${escapeHtml(field.attributes.label)}</a
            >
            (<code>${escapeHtml(field.attributes.api_key)}</code>)
            <ul>
              ${linkList}
            </ul>
            Models to add to the links of the field:
            ${missingModelIds
              .map(
                (modelId) =>
                  `${escapeHtml(modelName(modelId))} (<code>${escapeHtml(modelApiKey(modelId))}</code>)`,
              )
              .join(', ')}
          </li>`;
        })
        .join('\n');

      const content = /* HTML */ `
        <p>
          <strong>Automatic card.</strong> The DatoCMS webhook "normalize structured text" (<code
            >/api/normalize-structured-text</code
          >
          on the website) runs at each save of a record. It changes each link to a page of
          www.datocms.com into a link to the record of that page, so that the link continues to work
          when the slug changes.
        </p>
        <p>
          <strong>What happened.</strong> Someone saved
          <a href="${recordUrl}">a ${escapeHtml(recordModelName)} record</a>. The webhook did not
          change its links, because these Structured Text fields do not accept links to records:
        </p>
        <ul>
          ${fieldList}
        </ul>
        <p>
          <strong>How to fix it.</strong> Give the link of this card to Claude in the astro-website
          repo. The steps for Claude:
        </p>
        <ol>
          <li>
            Write a migration in <code>migrations/</code> that adds the models listed above to the
            link validator of each field (example:
            <code>1796202000_allowLinksInUserGuidesChapterIntroduction.ts</code>). Test it on a
            sandbox fork, then run it on primary.
          </li>
          <li>
            On each branch that is deployed, make the query of the field ask for
            <code>links</code> (<code>defaultLinkToRecordFragments</code> and
            <code>defaultInlineRecordFragments</code>) and give
            <code>linkToRecordComponents</code> and <code>inlineRecordComponents</code> to its
            Structured Text. Deploy before the next save of the record, else the page breaks when
            the links become record links.
          </li>
          <li>Save the record again with the CLI: the webhook changes the links.</li>
        </ol>
        <p>While this card is open, a new save of the same record does not open another card.</p>
      `;

      await basecamp.cardTableCards.create({
        params: {
          bucketId: ON_CALL_PROJECT,
          columnId: TRIAGE_COLUMN,
        },
        body: {
          title: `[Website] Links in a ${recordModelName} record cannot become record links`,
          content,
        },
      });

      return json(
        {
          result: content,
          errors,
        },
        withCORS(),
      );
    }

    await client.items.rawUpdate(item.id, {
      data: { ...result, meta: { current_version: item.meta.current_version } },
    });

    return json({ result: 'Normalized links', errors }, withCORS());
  } catch (error) {
    return handleUnexpectedError(request, error);
  }
};
