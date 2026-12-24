// The static copy of the pricing page. The rows of the comparison and the
// questions of the FAQ come from the dashboard API and from the CMS.

import type { ButtonData } from '~/components/Button';
import type { CtaBannerData, HeroData } from '~/data/home';
import { clientLogos as c } from '~/data/clientLogos';
import { dashboardUrl } from '~/lib/datocms/dashboardUrl';

// The SEO tags of the page. The title gets the suffix of the site.
export const seo = {
  title: 'Pricing',
  description:
    'The Free, Launch, Professional, and Enterprise plans of DatoCMS, with their limits and features side by side.',
};

/** The plan change in the dashboard: it buys the plan with this ID. */
export const purchaseHref = (planId: string) =>
  dashboardUrl(`/personal-account/plan-billing/change?plan_id=${planId}`);

/** The signup in the dashboard: it starts on the free plan. */
export const signupHref = dashboardUrl('/signup');

export interface PricingPlan {
  name: string;
  /** Without a tagline, the card shows only the name. */
  tagline?: string;
  /** The price of the plan: one amount in large type, and a note under it. */
  price: PlanPrice;
  /**
   * The lead plan: it is on the accent surface, with this label next to its
   * name.
   */
  highlight?: string;
  button: ButtonData;
  features: string[];
}

/** The price of a plan: the amount in large type, the note under it. */
export interface PlanPrice {
  /** For example "€25". */
  amount: string;
  /** A unit after the amount, in small type. For example "/month". */
  unit?: string;
  /** For example "Billed yearly, or €29 monthly". */
  note: string;
}

/** The words of the card of a plan of the API. */
export type PlanCopy = Pick<PricingPlan, 'tagline' | 'features' | 'highlight'>;

/** The plans of the API come first, then Enterprise. */
export interface PricingPlansData {
  plans: PricingPlan[];
}

/**
 * `true` shows a check, `false` shows a dash, a string shows the text.
 * In the text, `\n` starts a new line in the muted colour.
 */
export type PlanValue = boolean | string;

export interface ComparisonRow {
  feature: string;
  info?: string;
  /** More words that the search finds (for example a description or tags). */
  keywords?: string;
  /** One value for each column of the table, in the order of the columns. */
  values: PlanValue[];
  /** A sub-row of the row before it: it shows indented under that row. */
  sub?: boolean;
}

export interface ComparisonCategory {
  title: string;
  /** The design shows the first four categories open. */
  open?: boolean;
  rows: ComparisonRow[];
}

export interface PlanColumn {
  name: string;
  price: string;
  button: ButtonData;
}

export interface PlanComparisonData {
  headline: string;
  /**
   * The label of a switch next to the search. The switch is off at first,
   * and the table hides the rows that have the same value on all the plans.
   * When it is on, the table shows all the rows. Without a label, there is
   * no switch, and the table shows all the rows.
   */
  showAllLabel?: string;
  /** The plans of the API, then Enterprise. */
  columns: PlanColumn[];
}

export interface FaqItem {
  question: string;
  /** The answer as plain text. */
  answer: string;
}

export interface FaqData {
  headline: string;
  items: FaqItem[];
}

export const hero: HeroData = {
  label: 'Pricing',
  headline: 'Honest pricing for ambitious products.',
  subheadline: 'Start free. Paid plans from €25/month.',
  face: 'money',
};

/**
 * The words of the cards of the plans of the API, by the name of the plan.
 * The name and the prices come from the API (src/pages/pricing/_sub/plans.ts).
 * A plan with no entry here has a card with only its name, price, and button.
 * The cards say what makes each plan different. The Free card also gives
 * the amounts that show what the plan can do. The prices of the extras are
 * in the comparison table. The limits in the features are static copy: change them
 * when the plans change.
 */
export const planCopy: Record<string, PlanCopy> = {
  Free: {
    tagline: 'For personal projects and small sites: a\u00a0real plan, not a trial.',
    features: [
      '1 public project: anyone can read its content',
      '10 user seats',
      '100 models and 5 locales',
      '1M API calls and 100 GB of traffic a month',
      'Admin and Viewer roles',
      '3 days of history',
      'The project stops at the limits: when the traffic runs out, your site goes offline',
    ],
  },
  Launch: {
    tagline: 'For a growing team, with the right role for each person.',
    highlight: 'Our pick',
    features: [
      '1 private project',
      'Same amounts as Free: 100 models, 5 locales, 1M API calls, 100 GB of traffic',
      'No stop at the limits: add user seats, records, traffic, and more from €9/month',
      'Admin, Editor, Contributor, and Viewer roles',
      '2 user seats, up to 10',
      '90 days of history',
    ],
  },
  Professional: {
    tagline: 'For teams that ship with care: sandboxes and custom permissions.',
    features: [
      '5× the user seats and 10× the records and traffic, for less than half of what they would cost on Launch',
      'Custom roles and API token permissions',
      '3 sandbox environments',
      'Up to 100 user seats',
      'Up to 10 private projects',
      '90 days of history',
      'Support Mon–Fri, response in 24h',
    ],
  },
};

/** The card of the Enterprise plan. It comes after the plans of the API. */
export const enterprisePlan: PricingPlan = {
  name: 'Enterprise',
  tagline: 'Premium features, high-touch support, and advanced compliance.',
  price: { amount: 'Custom', note: 'A quote for your needs' },
  button: { label: 'Contact', href: '/contact', contact: 'sales' },
  features: [
    'Guaranteed support and uptime SLAs',
    'SSO, audit logs, and static webhook IPs',
    'Fully customizable roles and tasks',
    'Support via shared Slack channel',
    'Editorial onboarding',
    'Access to our solution architects',
  ],
};

/** The columns of the plans of the API come from the page. */
export const comparison: Omit<PlanComparisonData, 'columns'> = {
  headline: 'Compare plans',
  showAllLabel: 'Show what every plan includes',
};

/** The last column of the comparison table. */
export const enterpriseColumn: PlanColumn = {
  name: 'Enterprise',
  price: 'Custom',
  button: { label: 'Contact', href: '/contact', variant: 'soft' },
};

export const aiBanner: CtaBannerData = {
  variant: 'plain',
  headline: 'AI at no extra cost.',
  muted: 'Bring your own tools and pay your provider directly.',
};

export const trustedBy: HeroData = {
  label: 'Trusted by teams',
  headline:
    'We’ve worked with our customers long enough that they tell our story better than we do.',
  buttons: [{ label: 'Read their stories', href: '/case-studies', arrow: false }],
  logos: [c.telekom, c.hashicorp, c.verizon, c.polestar, c.vercel],
};

/** The questions of the FAQ come from the CMS. */
export const faq: Omit<FaqData, 'items'> = {
  headline: 'FAQ',
};

export const ctaStart: CtaBannerData = {
  variant: 'light',
  theme: 'blue',
  headline: 'Start building.',
  muted: 'Explore DatoCMS and never look back.',
  buttons: [
    {
      label: 'Get started',
      href: dashboardUrl('/signup'),
      arrow: false,
    },
    { label: 'Talk to sales', href: '/contact', variant: 'soft', contact: 'sales' },
  ],
};
