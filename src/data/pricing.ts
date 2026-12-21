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
    'The Free, Professional, and Enterprise plans of DatoCMS, with their limits and features side by side.',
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
  price: string;
  button: ButtonData;
  features: string[];
}

/** The plans of the API come first. The last plan is on the accent surface. */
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
   * The label of a switch next to the search. When it is on, the table
   * hides the rows that have the same value on all the plans.
   * Without a label, there is no switch.
   */
  differencesLabel?: string;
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
  subheadline: 'Count on us for flexible pricing that meets you halfway',
  face: 'money',
};

/**
 * The card of the Enterprise plan. The cards of the other plans come from
 * the pricing plans of the dashboard API (src/pages/pricing/_sub/plans.ts).
 */
export const enterprisePlan: PricingPlan = {
  name: 'Enterprise',
  tagline: 'Premium features, high-touch support, and advanced compliance.',
  price: 'Custom pricing',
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

/** One offer of PricingOffers: a headline with a muted run, and its buttons. */
export interface PricingOfferData {
  headline: string;
  muted: string;
  buttons: ButtonData[];
}

/** The two offers under the plans: the Free plan and the Agency Partner Program. */
export interface PricingOffersData {
  offers: PricingOfferData[];
}

const freeOffer: PricingOfferData = {
  headline: 'Just getting started?',
  muted: 'Try DatoCMS out for free, forever (yes really).',
  buttons: [
    {
      label: 'Get started',
      href: signupHref,
      arrow: false,
    },
  ],
};

const partnerOffer: PricingOfferData = {
  headline: 'Working on many client projects?',
  muted: 'Our Agency Partner Program starts at €39/month.',
  buttons: [
    {
      label: 'Discover the program',
      href: '/partner-program',
      contact: 'partners',
      variant: 'soft',
    },
  ],
};

// The second offer is on the accent surface, and from 1152 it is on the
// left half (src/components/PricingOffers/style.module.css).
export const offers: PricingOffersData = { offers: [partnerOffer, freeOffer] };

/** The columns of the plans of the API come from the page. */
export const comparison: Omit<PlanComparisonData, 'columns'> = {
  headline: 'Compare plans',
  differencesLabel: 'Only show differences',
};

/** The last column of the comparison table. */
export const enterpriseColumn: PlanColumn = {
  name: 'Enterprise',
  price: 'Custom',
  button: { label: 'Contact', href: '/contact', variant: 'soft' },
};

export const aiBanner: CtaBannerData = {
  variant: 'plain',
  headline: 'AI at no extra cost',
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
