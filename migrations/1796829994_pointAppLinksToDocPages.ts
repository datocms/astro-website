import { type Client, type ItemTypeDefinition } from 'datocms/lib/cma-client-node';

// Schema type definitions
type EnvironmentSettings = {
  locales: 'en';
};

export type CloneButtonForm = ItemTypeDefinition<EnvironmentSettings, '810884', {}>;
export const CloneButtonForm = {
  ID: '810884',
  REF: { type: 'item_type', id: '810884' },
} as const;

export type CopyPromptButtonBlock = ItemTypeDefinition<
  EnvironmentSettings,
  'QHwi-9HiQ56AAymCe-1spg',
  {
    prompt: {
      type: 'text';
    };
  }
>;
export const CopyPromptButtonBlock = {
  ID: 'QHwi-9HiQ56AAymCe-1spg',
  REF: { type: 'item_type', id: 'QHwi-9HiQ56AAymCe-1spg' },
} as const;

export type Demo = ItemTypeDefinition<
  EnvironmentSettings,
  '810890',
  {
    demo: {
      type: 'link';
    };
  }
>;
export const Demo = {
  ID: '810890',
  REF: { type: 'item_type', id: '810890' },
} as const;

export type DeployButtonForm = ItemTypeDefinition<EnvironmentSettings, '810885', {}>;
export const DeployButtonForm = {
  ID: '810885',
  REF: { type: 'item_type', id: '810885' },
} as const;

export type DocCallout = ItemTypeDefinition<
  EnvironmentSettings,
  '1437522',
  {
    callout_type: {
      type: 'string';
    };
    title: {
      type: 'string';
    };
    text: {
      type: 'structured_text';
    };
  }
>;
export const DocCallout = {
  ID: '1437522',
  REF: { type: 'item_type', id: '1437522' },
} as const;

export type DocPage = ItemTypeDefinition<
  EnvironmentSettings,
  '810891',
  {
    title: {
      type: 'string';
    };
    slug: {
      type: 'slug';
    };
    content: {
      type: 'structured_text';
      blocks:
        | CloneButtonForm
        | DeployButtonForm
        | Demo
        | Image
        | MultipleDemosBlock
        | InternalVideo
        | PluginSdkHookGroup
        | DocCallout
        | ReactUiLiveExample
        | TutorialVideo
        | Table
        | TabsBlock
        | CopyPromptButtonBlock
        | GithubNpmBadge;
    };
    seo: {
      type: 'seo';
    };
  }
>;
export const DocPage = {
  ID: '810891',
  REF: { type: 'item_type', id: '810891' },
} as const;

export type EnterpriseApp = ItemTypeDefinition<
  EnvironmentSettings,
  '810915',
  {
    logo: {
      type: 'file';
    };
    title: {
      type: 'string';
    };
    slug: {
      type: 'slug';
    };
    short_description: {
      type: 'string';
    };
    description: {
      type: 'string';
    };
    gallery: {
      type: 'gallery';
    };
    content: {
      type: 'structured_text';
      blocks: Image | InternalVideo | Video;
    };
    seo: {
      type: 'seo';
    };
    position: {
      type: 'integer';
    };
  }
>;
export const EnterpriseApp = {
  ID: '810915',
  REF: { type: 'item_type', id: '810915' },
} as const;

export type GithubNpmBadge = ItemTypeDefinition<
  EnvironmentSettings,
  'T6Mjq1StSxW48KN6GVaqKA',
  {
    github_url: {
      type: 'string';
    };
    npm_url: {
      type: 'string';
    };
  }
>;
export const GithubNpmBadge = {
  ID: 'T6Mjq1StSxW48KN6GVaqKA',
  REF: { type: 'item_type', id: 'T6Mjq1StSxW48KN6GVaqKA' },
} as const;

export type HostingApp = ItemTypeDefinition<
  EnvironmentSettings,
  '810920',
  {
    logo: {
      type: 'file';
    };
    title: {
      type: 'string';
    };
    slug: {
      type: 'slug';
    };
    short_description: {
      type: 'string';
    };
    description: {
      type: 'string';
    };
    gallery: {
      type: 'gallery';
    };
    content: {
      type: 'structured_text';
      blocks: Image | InternalVideo | Video;
    };
    seo: {
      type: 'seo';
    };
    position: {
      type: 'integer';
    };
  }
>;
export const HostingApp = {
  ID: '810920',
  REF: { type: 'item_type', id: '810920' },
} as const;

export type Image = ItemTypeDefinition<
  EnvironmentSettings,
  '810933',
  {
    image: {
      type: 'file';
    };
    image_next: {
      type: 'file';
    };
    frameless: {
      type: 'boolean';
    };
  }
>;
export const Image = {
  ID: '810933',
  REF: { type: 'item_type', id: '810933' },
} as const;

export type InternalVideo = ItemTypeDefinition<
  EnvironmentSettings,
  '810948',
  {
    video: {
      type: 'file';
    };
    video_next: {
      type: 'file';
    };
  }
>;
export const InternalVideo = {
  ID: '810948',
  REF: { type: 'item_type', id: '810948' },
} as const;

export type MultipleDemosBlock = ItemTypeDefinition<
  EnvironmentSettings,
  '810947',
  {
    demos: {
      type: 'links';
    };
  }
>;
export const MultipleDemosBlock = {
  ID: '810947',
  REF: { type: 'item_type', id: '810947' },
} as const;

export type PluginSdkHookGroup = ItemTypeDefinition<
  EnvironmentSettings,
  '1410429',
  {
    group_name: {
      type: 'string';
    };
  }
>;
export const PluginSdkHookGroup = {
  ID: '1410429',
  REF: { type: 'item_type', id: '1410429' },
} as const;

export type ReactUiLiveExample = ItemTypeDefinition<
  EnvironmentSettings,
  '1470085',
  {
    component_name: {
      type: 'string';
    };
  }
>;
export const ReactUiLiveExample = {
  ID: '1470085',
  REF: { type: 'item_type', id: '1470085' },
} as const;

export type TabBlock = ItemTypeDefinition<
  EnvironmentSettings,
  'GjLOu646QL6-cZv7-xrZOw',
  {
    title: {
      type: 'string';
    };
    content: {
      type: 'structured_text';
      blocks: Image | Video | DocCallout;
    };
  }
>;
export const TabBlock = {
  ID: 'GjLOu646QL6-cZv7-xrZOw',
  REF: { type: 'item_type', id: 'GjLOu646QL6-cZv7-xrZOw' },
} as const;

export type Table = ItemTypeDefinition<
  EnvironmentSettings,
  '2033750',
  {
    table: {
      type: 'json';
    };
  }
>;
export const Table = {
  ID: '2033750',
  REF: { type: 'item_type', id: '2033750' },
} as const;

export type TabsBlock = ItemTypeDefinition<
  EnvironmentSettings,
  'Ofx0DBoZT4qi3lR538stGQ',
  {
    tabs: {
      type: 'rich_text';
      blocks: TabBlock;
    };
  }
>;
export const TabsBlock = {
  ID: 'Ofx0DBoZT4qi3lR538stGQ',
  REF: { type: 'item_type', id: 'Ofx0DBoZT4qi3lR538stGQ' },
} as const;

export type TutorialVideo = ItemTypeDefinition<
  EnvironmentSettings,
  '1989853',
  {
    tutorials: {
      type: 'links';
    };
  }
>;
export const TutorialVideo = {
  ID: '1989853',
  REF: { type: 'item_type', id: '1989853' },
} as const;

export type Video = ItemTypeDefinition<
  EnvironmentSettings,
  '810949',
  {
    video: {
      type: 'video';
    };
  }
>;
export const Video = {
  ID: '810949',
  REF: { type: 'item_type', id: '810949' },
} as const;

export type AnyBlock =
  | CloneButtonForm
  | CopyPromptButtonBlock
  | Demo
  | DeployButtonForm
  | DocCallout
  | GithubNpmBadge
  | Image
  | InternalVideo
  | MultipleDemosBlock
  | PluginSdkHookGroup
  | ReactUiLiveExample
  | TabBlock
  | Table
  | TabsBlock
  | TutorialVideo
  | Video;
export type AnyModel = DocPage | EnterpriseApp | HostingApp;
export type AnyBlockOrModel = AnyBlock | AnyModel;

/*
 * The docs pages of the enterprise apps and of the hosting apps are now
 * doc_page records, at the same URLs. This migration moves each link to
 * an enterprise_app or a hosting_app (in a Structured Text field of a
 * record) to the doc_page that replaces it. The text of a link does not
 * change. A record that had no other changes is published again.
 *
 * A second run finds no links and does nothing.
 */
const DOC_PAGE_OF_APP: Record<string, string> = {
  // enterprise_app
  '39832369': 'NetKylWiRv63Nm4VBU9Tog', // aws-s3
  '9pAK9DPyTA-zhYSwRBF9iw': 'XbkVmqjbTmyLCBU9SRbH_w', // azure-blob-storage
  '39832370': 'd6A1FaKwT2C78YRv2bLqow', // google-cloud-storage
  'tjmtGPl_SF-xF0Ez7IcWeg': 'OQlZyKJSTverpdhQBQZCjA', // cloudflare-r2
  '39832371': 'C7o8x0YdR6uSnYmv1VqyHg', // okta-sso
  '39832373': 'HdhAmoLRQGyOrqVRlcfuDw', // azure-active-directory
  '39832372': 'bCdFYsHkSI-VSJubHueKBQ', // onelogin-sso
  '143384013': 'LAtD9CnKQDSVItbRad9J3w', // google-workspace
  // hosting_app
  '39832460': 'Is3_JR6GRUGpE49XvrL9Uw', // netlify
  '39832464': 'PgL7Vz_wQs2JuM2PBHEK2g', // vercel
  '39832462': 'H_GlsBJjTNiR4fTv1sUzhw', // gitlab
  '39832465': 'IiEQHz3_Sf2zi838HlDoDA', // custom-webhook
};

type Node = { type: string; item?: string; children?: Node[] };

// Point each link (itemLink or inlineItem) to an app to its doc_page.
function relink(node: Node): number {
  let changed = 0;

  if (
    (node.type === 'itemLink' || node.type === 'inlineItem') &&
    node.item &&
    DOC_PAGE_OF_APP[node.item]
  ) {
    node.item = DOC_PAGE_OF_APP[node.item];
    changed += 1;
  }

  for (const child of node.children ?? []) changed += relink(child);

  return changed;
}

export default async function (client: Client): Promise<void> {
  const itemTypes = await client.itemTypes.list();
  const apiKeyOf = (id: string) => itemTypes.find((t) => t.id === id)?.api_key;
  const docPage = itemTypes.find((t) => t.api_key === 'doc_page');

  if (!docPage) throw new Error('doc_page: not found');

  // Find the records that link an app. The apps are not included: the
  // migration that deletes them deletes their links too.
  const referrers = new Map<string, string>();

  for (const appId of Object.keys(DOC_PAGE_OF_APP)) {
    const refs = await client.items.references(appId, { version: 'current' });

    for (const ref of refs) {
      const apiKey = apiKeyOf(ref.item_type.id)!;

      if (apiKey === 'enterprise_app' || apiKey === 'hosting_app') continue;

      referrers.set(ref.id, ref.item_type.id);
    }
  }

  const checkedFields = new Set<string>();

  for (const [id, itemTypeId] of referrers) {
    const record = await client.items.find(id);
    const wasPublished = record.meta.status === 'published';
    const fields = await client.fields.list(itemTypeId);
    const update: Record<string, unknown> = {};
    let total = 0;

    for (const field of fields) {
      if (field.field_type !== 'structured_text') continue;

      const value = record[field.api_key] as
        { document: Node } | Record<string, { document: Node } | null> | null;

      if (!value) continue;

      // A localized field has one value for each locale.
      const values = ('document' in value ? [value] : Object.values(value)) as ({
        document: Node;
      } | null)[];
      let changed = 0;

      for (const v of values) if (v?.document) changed += relink(v.document);

      if (changed === 0) continue;

      // The field must let a link point to a doc_page.
      if (!checkedFields.has(field.id)) {
        const validators = field.validators as unknown as Record<string, { item_types: string[] }>;
        const links = validators.structured_text_links;

        if (links && !links.item_types.includes(docPage.id)) {
          links.item_types.push(docPage.id);
          await client.fields.update(field.id, { validators });
          console.log(`${apiKeyOf(itemTypeId)}.${field.api_key}: doc_page allowed`);
        }

        checkedFields.add(field.id);
      }

      update[field.api_key] = value;
      total += changed;
    }

    if (total === 0) {
      throw new Error(`${id}: links an app outside a Structured Text field`);
    }

    await client.items.update(id, update);
    console.log(`${apiKeyOf(itemTypeId)} ${id}: ${total} links moved`);

    if (wasPublished) {
      await client.items.publish(id);
      console.log(`${apiKeyOf(itemTypeId)} ${id}: published`);
    }
  }
}
