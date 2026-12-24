import { type Client, type ItemTypeDefinition } from 'datocms/lib/cma-client-node';

// This migration runs with 1798097000_alignPricingWithNewPlans.ts, and after
// it: the order of the rows is correct only with the links of that migration.

// Schema type definitions
type EnvironmentSettings = {
  locales: 'en';
};

export type PlanFeatureGroup = ItemTypeDefinition<
  EnvironmentSettings,
  '2086758',
  {
    name: {
      type: 'string';
    };
    features: {
      type: 'links';
    };
  }
>;
export const PlanFeatureGroup = {
  ID: '2086758',
  REF: { type: 'item_type', id: '2086758' },
} as const;

export type AnyBlock = never;
export type AnyModel = PlanFeatureGroup;
export type AnyBlockOrModel = AnyBlock | AnyModel;

const sandboxHint = { id: '39830640', apiId: 'sandbox_environments' };

// The generation of a script compares two environments, thus it needs a
// sandbox environment.
const scriptGeneration = {
  id: '158437890',
  name: 'Automatic generation of migration scripts',
};

// In a group, the rows that all the plans have come before the rows that only
// some plans have. Each list goes, in its order, after the anchor. A null
// anchor is the start of the group.
const moves = [
  {
    groupId: '158437901',
    group: 'Developer experience',
    features: [{ id: '158437845', name: 'Sandbox environments' }, scriptGeneration],
    after: { id: '158437899', name: 'Delivery of content/assets via global CDN' },
  },
  {
    groupId: '158437919',
    group: 'Content maintenance & Integrity',
    features: [{ id: '158811858', name: 'Maintenance mode' }],
    after: null,
  },
];

export default async function (client: Client): Promise<void> {
  // Check all the records before the first write, so that a wrong record
  // stops the migration when nothing has changed. A new run changes nothing.
  const hint = await client.items.find(sandboxHint.id);
  if (hint.api_id !== sandboxHint.apiId) {
    throw new Error(`The record ${sandboxHint.id} is not the hint "${sandboxHint.apiId}"`);
  }

  const groups = [];
  for (const { groupId, group, features, after } of moves) {
    const record = await client.items.find<PlanFeatureGroup>(groupId);
    if (record.name !== group) {
      throw new Error(`The record ${groupId} is not the group "${group}": found "${record.name}"`);
    }
    for (const { id, name } of after ? [...features, after] : features) {
      if (!record.features.includes(id)) {
        throw new Error(`The group "${group}" does not contain the feature ${id}`);
      }
      const found = await client.items.find(id);
      if (found.name !== name) {
        throw new Error(
          `The record ${id} is not the feature "${name}": found "${String(found.name)}"`,
        );
      }
    }

    const moved = features.map(({ id }) => id);
    const order = record.features.filter((id) => !moved.includes(id));
    order.splice(after ? order.indexOf(after.id) + 1 : 0, 0, ...moved);
    groups.push({ record, order });
  }

  // 1. Link the generation of the scripts to the hint of the sandbox environments.
  let feature = await client.items.find(scriptGeneration.id);
  if (feature.related_pricing_hint !== hint.id) {
    feature = await client.items.update(feature.id, { related_pricing_hint: hint.id });
  }
  // A draft record or a record with unpublished changes needs a publish.
  if (feature.meta.status !== 'published') {
    await client.items.publish(feature.id);
  }

  // 2. Move the rows.
  for (const { record, order } of groups) {
    let updated = record;
    if (order.join() !== record.features.join()) {
      updated = await client.items.update<PlanFeatureGroup>(record.id, { features: order });
    }
    if (updated.meta.status !== 'published') {
      await client.items.publish(record.id);
    }
  }
}
