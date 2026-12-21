import { type Client, type ItemTypeDefinition } from 'datocms/lib/cma-client-node';

// Schema type definitions
type EnvironmentSettings = {
  locales: 'en';
};

export type PlanFeature = ItemTypeDefinition<
  EnvironmentSettings,
  '2086759',
  {
    name: {
      type: 'string';
    };
    description: {
      type: 'structured_text';
    };
    available_on_professional_plan: {
      type: 'boolean';
    };
    more_details_url: {
      type: 'string';
    };
    tags: {
      type: 'json';
    };
    related_pricing_hint: {
      type: 'link';
    };
  }
>;
export const PlanFeature = {
  ID: '2086759',
  REF: { type: 'item_type', id: '2086759' },
} as const;

export type PricingHint = ItemTypeDefinition<
  EnvironmentSettings,
  '810916',
  {
    name: {
      type: 'string';
    };
    api_id: {
      type: 'slug';
    };
    description: {
      type: 'string';
    };
    position: {
      type: 'integer';
    };
  }
>;
export const PricingHint = {
  ID: '810916',
  REF: { type: 'item_type', id: '810916' },
} as const;

export type AnyBlock = never;
export type AnyModel = PlanFeature | PricingHint;
export type AnyBlockOrModel = AnyBlock | AnyModel;

// The pricing page takes the value of a feature for each plan from the limit
// of its pricing hint. A feature without a hint has no value for the plans.
// This migration creates the hints of the access limits and links the two
// features that describe them. A new run changes nothing.
const hints = [
  {
    apiId: 'private_sites',
    name: 'Private projects',
    description:
      'A public project can be read by anyone through the API, while a private one needs an API token. Without this feature, every project is public.',
  },
  {
    apiId: 'hardcoded_role_types',
    name: 'Custom roles',
    description:
      'Create roles with the permissions you choose. Without this feature, a project has a fixed set of built-in roles.',
  },
  {
    apiId: 'hardcoded_access_token_roles_and_api_access',
    name: 'Custom API token permissions',
    description:
      'Give each API token the role and the API access you choose. Without this feature, a token has one of the built-in token types.',
  },
];

// Each feature is found by id, and its name must match, so that a wrong id
// never links a different feature.
const featureLinks = [
  {
    id: '158437933',
    name: 'Custom roles & permissions',
    hintApiId: 'hardcoded_role_types',
  },
  {
    id: '158437891',
    name: 'Custom API tokens with granular permissions',
    hintApiId: 'hardcoded_access_token_roles_and_api_access',
  },
];

// A list limit (`allowlist_system_limit`) is a valid limit for a feature too.
const fieldLabel = 'Related plan limit';
const fieldHint =
  "Only if the limit is an 'activable_feature', a 'boolean_system_limit' or an 'allowlist_system_limit'";

export default async function (client: Client): Promise<void> {
  // 1. Pricing hints: create, update the texts and publish.
  const existingHints = await client.items.list({
    filter: { type: PricingHint.ID },
    page: { limit: 500 },
  });
  const hintIds = new Map<string, string>();

  for (const { apiId, name, description } of hints) {
    const existing = existingHints.find((record) => record.api_id === apiId);
    let record;

    if (!existing) {
      record = await client.items.create({
        item_type: PricingHint.REF,
        name,
        api_id: apiId,
        description,
      });
    } else if (existing.name !== name || existing.description !== description) {
      record = await client.items.update(existing.id, { name, description });
    } else {
      record = existing;
    }

    // A draft record or a record with unpublished changes needs a publish.
    if (record.meta.status !== 'published') {
      await client.items.publish(record.id);
    }
    hintIds.set(apiId, record.id);
  }

  // 2. Plan features: link each one to its hint and publish it.
  for (const { id, name, hintApiId } of featureLinks) {
    const feature = await client.items.find(id);
    if (feature.item_type.id !== PlanFeature.ID || feature.name !== name) {
      throw new Error(
        `The record ${id} is not the plan feature "${name}": found "${String(feature.name)}"`,
      );
    }

    const hintId = hintIds.get(hintApiId)!;
    let record = feature;
    if (feature.related_pricing_hint !== hintId) {
      record = await client.items.update(id, { related_pricing_hint: hintId });
    }

    if (record.meta.status !== 'published') {
      await client.items.publish(id);
    }
  }

  // 3. Schema: the label and the hint of the link field accept a list limit.
  const field = await client.fields.find('plan_feature::related_pricing_hint');
  if (field.label !== fieldLabel || field.hint !== fieldHint) {
    await client.fields.update(field.id, { label: fieldLabel, hint: fieldHint });
  }
}
