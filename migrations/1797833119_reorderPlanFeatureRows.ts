import { type Client, type ItemTypeDefinition } from 'datocms/lib/cma-client-node';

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
    position: {
      type: 'integer';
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

// In a group of features, the comparison table on the pricing page shows the
// rows in the order of the group. A row that a cheaper plan has must come
// before a row that only a more expensive plan has: then the checks of each
// column have no gaps. This migration moves the three rows that were out of
// order. Each feature goes after its anchor. A new run changes nothing.
const moves = [
  {
    groupId: '158437901',
    group: 'Developer experience',
    feature: { id: '158437891', name: 'Custom API tokens with granular permissions' },
    after: { id: '158437899', name: 'Delivery of content/assets via global CDN' },
  },
  {
    groupId: '158437943',
    group: 'Governance & Compliance',
    feature: { id: '158437933', name: 'Custom roles & permissions' },
    after: { id: '158437934', name: 'Enforced Two-Factor Authentication' },
  },
  {
    groupId: '158437986',
    group: 'Billing',
    feature: { id: '158437990', name: 'Payments with wire transfer' },
    after: { id: '158437985', name: 'Invoices with Purchase Order #' },
  },
];

export default async function (client: Client): Promise<void> {
  for (const { groupId, group, feature, after } of moves) {
    const record = await client.items.find<PlanFeatureGroup>(groupId);
    if (record.name !== group) {
      throw new Error(`The record ${groupId} is not the group "${group}": found "${record.name}"`);
    }

    // Find each feature by id, and check its name, so that a wrong id never
    // moves a different feature.
    for (const { id, name } of [feature, after]) {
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

    const features = record.features.filter((id) => id !== feature.id);
    features.splice(features.indexOf(after.id) + 1, 0, feature.id);

    let updated = record;
    if (features.join() !== record.features.join()) {
      updated = await client.items.update<PlanFeatureGroup>(groupId, { features });
    }

    // A draft record or a record with unpublished changes needs a publish.
    if (updated.meta.status !== 'published') {
      await client.items.publish(groupId);
    }
  }
}
