import { type Client, type ItemTypeDefinition } from 'datocms/lib/cma-client-node';

// This migration is not in `migrations/` on purpose: it publishes answers
// that are correct only when the plans Free, Launch and Professional are
// active. Run it when the new pricing page goes online:
//
//   npx datocms migrations:run --in-place --allow-primary \
//     --migrations-dir=./migrations-with-new-plans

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
  }
>;
export const PricingHint = {
  ID: '810916',
  REF: { type: 'item_type', id: '810916' },
} as const;

export type Faq = ItemTypeDefinition<
  EnvironmentSettings,
  '810931',
  {
    question: {
      type: 'string';
    };
    answer: {
      type: 'structured_text';
    };
    position: {
      type: 'integer';
    };
  }
>;
export const Faq = {
  ID: '810931',
  REF: { type: 'item_type', id: '810931' },
} as const;

export type AnyBlock = never;
export type AnyModel = PlanFeature | PricingHint | Faq;
export type AnyBlockOrModel = AnyBlock | AnyModel;

// The features that need a sandbox environment. With this hint, the pricing
// page shows a check only on the plans that can have one.
const sandboxHint = { id: '39830640', apiId: 'sandbox_environments' };
const sandboxFeatures = [
  { id: '158437845', name: 'Sandbox environments' },
  { id: '158437914', name: 'Primary and sandbox environments' },
  { id: '158437915', name: 'Fast environment fork' },
  { id: '158437916', name: 'Primary environment hot swap' },
  { id: '158437917', name: 'Automated environment migrations' },
  { id: '158437918', name: 'Instant rollback' },
];

// Only the first text of each answer changes: the link and the text after it
// stay as they are.
const answers = [
  {
    id: '39832099',
    from: "Under the free plan, you can have up to a maximum of 3 projects. However, if you opt for the Professional plan, you'll get the capacity for 10 projects (inclusive of one project in the regular price and the option to add 9 extra projects for €39/month each). If you need more projects, just contact us via our ",
    to: 'Yes! On the Free and Launch plans, each organization has one project, and you can create as many separate organizations as you like, each with its own plan. To keep more projects under the same organization, choose the Professional plan: one project is included in the price, and you can add up to 9 more for €39/month each. If you need more projects, just contact us via our ',
  },
  {
    id: '39832102',
    from: 'The free plan provides access to all the functionalities of the Professional plan but with lower limits on resources. This should be sufficient for evaluating the product in most situations. However, if you still wish to try out the full Professional plan for any reason, you can ',
    to: 'The Free plan has no time limit, and it should be sufficient for evaluating the product in most situations. It has lower limits on resources, and it does not include some features of the Professional plan, such as private projects, sandbox environments, and custom roles. If you wish to try out the full Professional plan, you can ',
  },
];

// Each string of an answer is a paragraph.
const newFaqs = [
  {
    question: 'Which plan is right for me?',
    paragraphs: [
      'Free is for personal projects and small sites whose published content can be public. Launch is for a team with one project that needs private content, an Editor or Contributor role, or room to grow past the limits. Professional is for teams that need more projects, sandbox environments, or custom roles. Enterprise adds features such as SSO and audit logs.',
    ],
  },
  {
    question: 'What is a public project?',
    paragraphs: [
      'Anyone who knows the ID of a public project can read its published content through our API, without an API token. Drafts stay private, and nobody can change the content without access to the project. On Free, every project is public. On Launch and Professional, you choose.',
    ],
  },
  {
    question: 'How do you charge for collaborators?',
    paragraphs: [
      'Seats are for the people you invite to a project, for example editors, developers, or clients. Each one counts as one seat, whatever their role. Free includes 10 seats. Launch includes 2, and you can add more for €9/month each, up to 10. Professional includes 10 per project, up to 100, at the same price.',
      "The owners of your organization don't use seats: they can enter all its projects as admins, for free. Keep this role for the people you trust with everything, because owners can also manage billing and members, and delete projects.",
    ],
  },
  {
    question: 'Do you charge for models and locales?',
    paragraphs: [
      "Every plan includes 100 models and 5 locales per project. Blocks don't count as models, and there is no limit on the total number of fields. On Launch and Professional you can add 10 models for €9/month, up to 200, and locales for €9/month each, up to 10.",
    ],
  },
  {
    question: "I'm on an older plan. Do I have to change?",
    paragraphs: [
      "No. You keep your current plan, with its price and its limits, for as long as you like. If you move to one of the new plans, you can't go back to the old one on your own.",
    ],
  },
];

// The order of the questions on the page.
const order = [
  'Which plan is right for me?',
  'Is there a free trial?',
  'What is a public project?',
  'Can we run as many projects as we like?',
  'How do you charge for collaborators?',
  'Do you charge for models and locales?',
  'What occurs if I surpass the limits of my current plan?',
  'How do I pay?',
  'How do monthly and annual pricing differ?',
  'Is there a required minimum contract duration?',
  'Can I upgrade my plan mid-cycle?',
  "I'm on an older plan. Do I have to change?",
  'How do I cancel my paying subscription?',
  'Do you offer discounts?',
];

type Answer = {
  schema: 'dast';
  document: { children: { children?: { type: string; value?: string }[] }[] };
};

export default async function (client: Client): Promise<void> {
  // Check all the records before the first write, so that a wrong record
  // stops the migration when nothing has changed. A new run changes nothing.
  const hint = await client.items.find(sandboxHint.id);
  if (hint.item_type.id !== PricingHint.ID || hint.api_id !== sandboxHint.apiId) {
    throw new Error(`The record ${sandboxHint.id} is not the hint "${sandboxHint.apiId}"`);
  }

  const features = [];
  for (const { id, name } of sandboxFeatures) {
    const feature = await client.items.find(id);
    if (feature.item_type.id !== PlanFeature.ID || feature.name !== name) {
      throw new Error(
        `The record ${id} is not the plan feature "${name}": found "${String(feature.name)}"`,
      );
    }
    features.push(feature);
  }

  const faqs = [];
  for (const { id, from, to } of answers) {
    const faq = await client.items.find(id);
    const answer = faq.answer as Answer | null;
    const text = answer?.document.children[0]?.children?.[0];
    if (faq.item_type.id !== Faq.ID || !text || (text.value !== from && text.value !== to)) {
      throw new Error(`The answer ${id} is not the expected one: update it by hand`);
    }
    faqs.push({ faq, answer, text, to });
  }

  // All the questions of the page, by their text.
  const questions = new Map<string, { id: string; position: number }>();
  for await (const faq of client.items.listPagedIterator({
    filter: { type: Faq.ID },
    version: 'current',
  })) {
    questions.set(String(faq.question).trim(), { id: faq.id, position: Number(faq.position) });
  }
  for (const question of order) {
    if (!questions.has(question) && !newFaqs.some((faq) => faq.question === question)) {
      throw new Error(`The question "${question}" does not exist`);
    }
  }

  // 1. Link the features to the hint of the sandbox environments.
  for (const feature of features) {
    let record = feature;
    if (feature.related_pricing_hint !== hint.id) {
      record = await client.items.update(feature.id, { related_pricing_hint: hint.id });
    }
    // A draft record or a record with unpublished changes needs a publish.
    if (record.meta.status !== 'published') {
      await client.items.publish(record.id);
    }
  }

  // 2. Update the answers.
  for (const { faq, answer, text, to } of faqs) {
    let record = faq;
    if (text.value !== to) {
      text.value = to;
      record = await client.items.update(faq.id, { answer });
    }
    if (record.meta.status !== 'published') {
      await client.items.publish(record.id);
    }
  }

  // 3. Create the new questions.
  for (const { question, paragraphs } of newFaqs) {
    if (questions.has(question)) continue;
    const record = await client.items.create({
      item_type: Faq.REF,
      question,
      answer: {
        schema: 'dast',
        document: {
          type: 'root',
          children: paragraphs.map((value) => ({
            type: 'paragraph',
            children: [{ type: 'span', value }],
          })),
        },
      },
    });
    if (record.meta.status !== 'published') {
      await client.items.publish(record.id);
    }
    questions.set(question, { id: record.id, position: Number(record.position) });
  }

  // 4. Order the questions. Each update moves the other records down, so the
  // updates go from the first position to the last. A question that is not in
  // `order` goes after them.
  if (order.some((question, i) => questions.get(question)!.position !== i + 1)) {
    for (const [i, question] of order.entries()) {
      await client.items.update(questions.get(question)!.id, { position: i + 1 });
    }
  }
}
