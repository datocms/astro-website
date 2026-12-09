import { type Client, type ItemTypeDefinition } from 'datocms/lib/cma-client-node';

// Schema type definitions
type EnvironmentSettings = {
  locales: 'en';
};

export type Customer = ItemTypeDefinition<
  EnvironmentSettings,
  '810921',
  {
    logo: {
      type: 'file';
    };
    name: {
      type: 'string';
    };
    position: {
      type: 'integer';
    };
  }
>;
export const Customer = {
  ID: '810921',
  REF: { type: 'item_type', id: '810921' },
} as const;

export type AnyBlock = never;
export type AnyModel = Customer;
export type AnyBlockOrModel = AnyBlock | AnyModel;

// The sign-up page of the dashboard was the only reader of customer. It
// shows no customer logos now.
export default async function (client: Client): Promise<void> {
  const itemTypes = await client.itemTypes.list();
  const customer = itemTypes.find((t) => t.api_key === 'customer');

  if (!customer) {
    console.log('customer: not found, skip');
    return;
  }

  // Step 1: make sure that no field and no record links the model.
  for (const type of itemTypes) {
    if (type.id === customer.id) continue;

    for (const field of await client.fields.list(type.id)) {
      if (JSON.stringify(field.validators).includes(`"${customer.id}"`)) {
        throw new Error(`${type.api_key}.${field.api_key} names customer. Change it first.`);
      }
    }
  }

  const customers = await client.items.list({
    filter: { type: 'customer' },
    page: { limit: 500 },
  });

  for (const r of customers) {
    const referrers = await client.items.references(r.id, { version: 'current' });

    if (referrers.length > 0) {
      throw new Error(`customer ${r.id}: ${referrers.length} records link it. Change them first.`);
    }
  }

  // Step 2: the records and the model. The logos stay in the media area.
  for (const r of customers) {
    await client.items.destroy(r.id);
  }
  console.log(`customer: ${customers.length} records deleted`);

  await client.itemTypes.destroy(customer.id);
  console.log('customer: model deleted');
}
