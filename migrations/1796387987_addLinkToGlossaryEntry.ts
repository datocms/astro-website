import { type Client } from 'datocms/lib/cma-client-node';

/*
 * A glossary entry links to the record of its page: a docs page, an Academy
 * chapter, a blog post or a feature. The site builds the URL and the text of
 * the link from the record, thus the link follows the page when its URL
 * changes.
 *
 * The migration adds the field and fills it from the old URL of each entry.
 * It does not change "url": the main branch still reads it. The entries
 * with no record (the CMA reference pages, /security, the plugins and the
 * starters) keep only "url".
 */
const MODEL = 'glossary_entry';
const FIELD = 'link';

const TARGETS = {
  doc_page: '810891',
  academy_chapter: 'UJ1OC5KlT226qOIdOvQ7Hg',
  blog_post: '810907',
  feature: '1004242',
};

/*
 * [glossary entry, linked record]. The pairs come from a match of each
 * "url" with the URLs of the records on 2026-12-04. Two URLs redirect,
 * thus the match uses their targets: /academy/ancillary-concepts/astro-concepts
 * and /docs/content-modelling/trees.
 */
const LINKS: Array<[string, string]> = [
  ['I7_4B2__TD2QeZEfZ0J-4w', 'TerLGdaqSKSomokBkD5aoQ'], // AEO (Answer Engine Optimization): blog_post /blog/headless-cms-for-llms
  ['GtfP5wJmQfStN-i2Pn39ag', 'TerLGdaqSKSomokBkD5aoQ'], // AI Crawlers: blog_post /blog/headless-cms-for-llms
  ['fcb_3960TBqGEYxixpLM0g', 'aUoljJ4rRP68SS2g-KZjMQ'], // API: academy_chapter /academy/modern-web-development/content-management-apis
  ['Hkqe5aAeQkKBMt1G4Rctyw', 'aUoljJ4rRP68SS2g-KZjMQ'], // API-first: academy_chapter /academy/modern-web-development/content-management-apis
  ['AuTUWGEIT4u9q1icDrY8kw', '39832382'], // Asset: doc_page /docs/general-concepts/media-area
  ['HPCLHzc2Qjq6zCwhLMKtWA', '44998087'], // Audit Logs: doc_page /docs/general-concepts/audit-logs
  ['P2OPnRdVSYCFp3nXrW_ScQ', '39832390'], // Blocks: doc_page /docs/content-modelling/modular-content
  ['Jg6yz07sR6iCqOrvzIq4wg', '39832387'], // Build Triggers: doc_page /docs/general-concepts/deployment
  ['e_e1oavkTCK_7H7Md5yOaQ', '39832358'], // CDA Playground: doc_page /docs/content-delivery-api
  ['Nsut3vajRfqbjAOWpzYtRA', '49207469'], // CDN: feature /features/worldwide-cdn
  ['T3s7chpaRwyoiY78guGpbQ', 'GIaOHDdZS6qosFLaFhWgsg'], // CMS: academy_chapter /academy/headless-cms/introduction-to-headless-cms
  ['fh9U3-l2R9iHwGVNxQQarQ', '39832333'], // Collaboration: doc_page /docs/general-concepts/collaboration-features
  ['WRMVPRWATGmx86XwhulYSw', '120176256'], // Composable: blog_post /blog/what-is-composable-architecture-and-how-to-implement-it
  ['ZNmTaQs_Q1uiSLT8fYPKWg', '40710713'], // Content as a Service (CaaS): blog_post /blog/what-is-content-as-a-service
  ['PJXroWdKRFOEYgOwoh_dlw', '39832358'], // Content Delivery API: doc_page /docs/content-delivery-api
  ['b7IPHpT6TcKh_60JOVipoQ', '50457692'], // Content Governance: feature /features/workflow-cms
  ['fCR9AjXgRkOaJi6H7kjWFQ', '148971695'], // Content Link (prev: Visual Editing): doc_page /docs/content-link/how-to-use-content-link
  ['VvkYknAMQGKAfYcwSGKyxg', '39832423'], // Content Management API: doc_page /docs/content-management-api
  ['RBX2cbRnRvKm-VRCWe2sRw', 'b4_4eaT_Q8iPVJYLuT3c6g'], // Content Modeling: academy_chapter /academy/headless-cms/how-a-headless-cms-works
  ['KPu8G3BaSZ6EGz9h5rUAIQ', '39832336'], // Content Type: doc_page /docs/content-modelling
  ['Mu4svDeRR0i0Aob8R2T3CA', '39832334'], // Content Versioning: doc_page /docs/general-concepts/versioning
  ['NVHEPK-eRsCRzsZ4JdY3Wg', '50457692'], // Content Workflow: feature /features/workflow-cms
  ['AEzyeYQVT9u962SgcRd32Q', 'UjqYhpuqQxmdFSLXGSS-Sw'], // Core Web Vitals: academy_chapter /academy/headless-cms/headless-cms-and-seo
  ['G-hquJiDSIqPe_tZhyZJfw', '39832382'], // DAM (Digital Asset Management): doc_page /docs/general-concepts/media-area
  ['CoGtK_FcQ7S2VyaHBYFlCQ', 'GIaOHDdZS6qosFLaFhWgsg'], // Decoupled CMS: academy_chapter /academy/headless-cms/introduction-to-headless-cms
  ['GSiWkjn9T8-1nZgErI4phg', '122656185'], // DXP: blog_post /blog/headless-cms-vs-dxp-an-in-depth-comparison
  ['QYzOfxxySTuyPOo7wCpULA', 'P7iNZO0pR3CqApXdF8HFpA'], // Edge Rendering: academy_chapter /academy/modern-web-development/deployments
  ['ZE00JbwFTGKH0crDtgUFcQ', '39832445'], // Environments: doc_page /docs/content-management-api/setting-the-environment
  ['ajvlH3eGTpO6y3JLH6Jz1A', '39832336'], // Field Type: doc_page /docs/content-modelling
  ['Y706OV1lRJKCqsYdhhLk6w', '39832433'], // Field Validation: doc_page /docs/content-modelling/validations
  ['GhH-TMkTQQG4tYcDyTFQmg', '49259282'], // Focal Point: feature /features/images-api
  ['Xtp3t7h5QtyxdY-2dqqCNg', 'TerLGdaqSKSomokBkD5aoQ'], // GEO (Generative Engine Optimization): blog_post /blog/headless-cms-for-llms
  ['J7U4FBZiQZKayK7476El0A', 'd4tAvRAPQD-oZCCnBGGh7g'], // GraphQL: academy_chapter /academy/modern-web-development/graphql-vs-rest
  ['bom8VlZXTdyKm_yIUeAeTA', 'GIaOHDdZS6qosFLaFhWgsg'], // Headless CMS: academy_chapter /academy/headless-cms/introduction-to-headless-cms
  ['eSDmbCoWTxSgp717bLjwdA', '39832334'], // History Retention: doc_page /docs/general-concepts/versioning
  ['LP0EF34jR8-6oQn54vgFfw', 'GIaOHDdZS6qosFLaFhWgsg'], // Hybrid CMS: academy_chapter /academy/headless-cms/introduction-to-headless-cms
  ['ONdgZ380TOm80wrAiFaplA', 'W_-AXfgeTjKaRzNN8mc_oA'], // Hydration: academy_chapter /academy/ancillary-concepts/astro-concepts
  ['WqVSKYeFSDG-ekFeF3UM0w', '49259282'], // Image Optimization: feature /features/images-api
  ['fPltg-XRRZmGI0DY0sRTlg', '49259282'], // Images API: feature /features/images-api
  ['dfm7RDtKR1SOJMvMhlDw7w', '50266609'], // Internationalization (i18n): feature /features/headless-cms-multi-language
  ['R3rHdm1IQ5CRFjRaiWWnAg', 'W_-AXfgeTjKaRzNN8mc_oA'], // Islands Architecture: academy_chapter /academy/ancillary-concepts/astro-concepts
  ['ETp4_VySRie8vcNixPOj9A', 'cj9TIyokR96-qqPb5EjpYg'], // ISR (Incremental Static Regeneration): academy_chapter /academy/modern-web-development/modern-web-development-concepts
  ['Cjcqvg9RRpS5Rjkkrw7OCw', 'WQPb3qGVQpC6jYL8lfcpsw'], // Jamstack: academy_chapter /academy/modern-web-development/frameworks-and-technologies
  ['SjZL5a5NQDqIuY8YWbxNZg', '49259282'], // Lazy Loading: feature /features/images-api
  ['WpwAX4SfR0iea-44xkdOlw', '39832336'], // Links: doc_page /docs/content-modelling
  ['ArYHayDYQ-eY-i5qu3qT9A', 'dJupuGOUSCW2DCQkOoJxng'], // llms.txt: blog_post /blog/llms-txt
  ['bzUM3R-VSZaIJFidf97hVA', '50266609'], // Locale Fallback: feature /features/headless-cms-multi-language
  ['anNXJfGlS_2BLtT-d4XzOg', '50266609'], // Localization (l10n): feature /features/headless-cms-multi-language
  ['RTrhWQELRsSM9y4HwI41ww', '123958573'], // MACH: blog_post /blog/why-you-need-a-headless-cms-for-mach-architecture
  ['avmJ8HAzRWOvdSp9k3aCoQ', 'IGmLsqPSSk2ysljUb_dXGw'], // MCP (Model Context Protocol): doc_page /docs/mcp-server
  ['Sjm4vA76TIujGODaAXku3Q', '39832382'], // Media Area: doc_page /docs/general-concepts/media-area
  ['JUKk3LzGQMSqXH6uO3r_pA', '39832446'], // Migrations: doc_page /docs/scripting-migrations/scripting-migrations-with-the-datocms-cli
  ['U5VbYQ0xRdG6vd20bqjGLw', '49259282'], // Modern Image Formats (WebP / AVIF): feature /features/images-api
  ['KWKLRfWbT6OIzfxw4Xg3oA', '39832390'], // Modular Content: doc_page /docs/content-modelling/modular-content
  ['YsFtw4RaTYORErjZ_O4Fiw', '111906720'], // Omnichannel: blog_post /blog/omnichannel-cms
  ['GtRkqPIWQYGJ7BIRB36a-w', '146218526'], // Organization: doc_page /docs/general-concepts/organizations-and-accounts
  ['Jvv7ThfnQJeRpVT_SAoztw', '50266609'], // Per-locale Publishing: feature /features/headless-cms-multi-language
  ['IzlP7YCrRnS9aoqMIkitEA', 'TerLGdaqSKSomokBkD5aoQ'], // RAG (Retrieval-Augmented Generation): blog_post /blog/headless-cms-for-llms
  ['SdlgICbXQKiH2EEhysfdag', '39832455'], // Real-time Updates API: doc_page /docs/real-time-updates-api
  ['KPlgEGQSRCuQIz_rV-tLpw', '39832336'], // Reference Field: doc_page /docs/content-modelling
  ['C14Ek0y0RHiPu8et60390A', '49259282'], // Responsive Images: feature /features/images-api
  ['AibV60s_QBCTwGUTnC92-w', '39832520'], // Rich Text: doc_page /docs/content-modelling/structured-text
  ['SLO1iRjFQLyxl6XzygfheQ', '39832459'], // Scheduled Publishing: doc_page /docs/general-concepts/scheduled-publishing-unpublishing
  ['ZgTIWHWDRSiU3ooNQzwdlw', '39832332'], // Schema: doc_page /docs/general-concepts/data-modelling
  ['AOnHwR8QS0yNnbjAcZWW9A', '39832337'], // Single-instance Models: doc_page /docs/content-modelling/single-instance
  ['Jf3Oy4_QS7Kki_pwe8vdTg', 'V8xQ4hzhTziM3z8DvH0EXw'], // Site Search: doc_page /docs/site-search
  ['Cw8MZw86QV6zXpg7OoleMQ', 'cj9TIyokR96-qqPb5EjpYg'], // SSG (Static Site Generation): academy_chapter /academy/modern-web-development/modern-web-development-concepts
  ['ctDsCV7YQ2KmXJED44oGPQ', 'cj9TIyokR96-qqPb5EjpYg'], // SSR (Server-Side Rendering): academy_chapter /academy/modern-web-development/modern-web-development-concepts
  ['eFZxNWqnRzqI38OqZ1KbjQ', '39832520'], // Structured Text: doc_page /docs/content-modelling/structured-text
  ['eBDJagI3TXKhr29w8MKpLA', '39832338'], // Taxonomy: doc_page /docs/content-modelling/trees
  ['TQt_-fohSG2y0FH_q_vrNw', '39832338'], // Tree-like Models: doc_page /docs/content-modelling/trees
  ['E88V_8liTuGJr1k7r3fbbQ', '49453740'], // Video API: feature /features/video-api
  ['cqrEVFcuQRKST2zuIvh1Kw', '39832384'], // Webhooks: doc_page /docs/general-concepts/webhooks
];

export default async function (client: Client): Promise<void> {
  const fields = await client.fields.list(MODEL);

  // Skip the field when it exists, thus a second run does not fail.
  if (fields.some((field) => field.api_key === FIELD)) {
    console.log(`Skip ${MODEL}::${FIELD}: the field exists`);
  } else {
    await client.fields.create(MODEL, {
      label: 'Link',
      api_key: FIELD,
      field_type: 'link',
      hint: 'The page that explains the term. The site shows a link to it under the description',
      position: 3,
      validators: {
        item_item_type: {
          item_types: Object.values(TARGETS),
          on_publish_with_unpublished_references_strategy: 'fail',
          on_reference_unpublish_strategy: 'delete_references',
          on_reference_delete_strategy: 'delete_references',
        },
      },
      appearance: { editor: 'link_select', parameters: {}, addons: [] },
    });
    console.log(`${MODEL}::${FIELD}: the field is created`);
  }

  for (const [entryId, recordId] of LINKS) {
    const entry = await client.items.find(entryId);

    // Skip the entry when the link is set, thus a second run changes nothing.
    if (entry[FIELD] === recordId) continue;

    // An entry with no changes in draft gets the link published at once.
    // An entry with changes in draft gets the link in draft only: the
    // migration does not publish the changes of an editor.
    const wasPublished = entry.meta.status === 'published';

    await client.items.update(entryId, { [FIELD]: recordId });
    if (wasPublished) await client.items.publish(entryId);

    console.log(`${entryId}: link to ${recordId}${wasPublished ? '' : ' (in draft)'}`);
  }
}
