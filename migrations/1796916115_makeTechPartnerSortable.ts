import { type Client, type ItemTypeDefinition } from 'datocms/lib/cma-client-node';

// Schema type definitions
type EnvironmentSettings = {
  locales: 'en';
};

export type TechPartner = ItemTypeDefinition<
  EnvironmentSettings,
  'J2XQLT3VQ82Zxk7OMx7eFQ',
  {
    description: {
      type: 'structured_text';
    };
    name: {
      type: 'string';
    };
    slug: {
      type: 'slug';
    };
    public_contact_email: {
      type: 'string';
    };
    short_description: {
      type: 'structured_text';
    };
    logo: {
      type: 'file';
    };
    website_url: {
      type: 'string';
    };
    areas_of_expertise: {
      type: 'links';
    };
    technologies: {
      type: 'links';
    };
    locations: {
      type: 'links';
    };
  }
>;
export const TechPartner = {
  ID: 'J2XQLT3VQ82Zxk7OMx7eFQ',
  REF: { type: 'item_type', id: 'J2XQLT3VQ82Zxk7OMx7eFQ' },
} as const;

export type AnyBlock = never;
export type AnyModel = TechPartner;
export type AnyBlockOrModel = AnyBlock | AnyModel;

// The tech partners page lists the partners in the order of the
// collection. Make the collection sortable, so that editors set the order
// with drag and drop.
export default async function (client: Client): Promise<void> {
  await client.itemTypes.update(TechPartner.ID, { sortable: true });
}
