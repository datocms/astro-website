// The cards and the columns of the plans of the dashboard API. The name and
// the prices come from the API. The buttons are static copy: a plan with a
// monthly price of zero gets the signup, each other plan gets its purchase
// in the dashboard.
import type { RawApiTypes } from '@datocms/dashboard-client';
import { sortBy } from 'lodash-es';
import { purchaseHref, signupHref, type PlanColumn, type PricingPlan } from '~/data/pricing';

type Plan = RawApiTypes.PerOwnerPricingPlan;

/** The plans from the cheapest to the most expensive (by monthly price). */
export function sortPlans(plans: Plan[]): Plan[] {
  return sortBy(plans, 'attributes.monthly_price');
}

function isFree(plan: Plan) {
  return plan.attributes.monthly_price === 0;
}

// A price in euros: no decimals when the price is a whole number.
function euros(amount: number) {
  return `€${Number.isInteger(amount) ? amount : amount.toFixed(2)}`;
}

// The monthly cost of the yearly billing. `null` when the plan has no
// yearly price.
function yearlyPerMonth(plan: Plan) {
  return plan.attributes.yearly_price ? plan.attributes.yearly_price / 12 : null;
}

/** The price of the card of a plan. */
export function formatPlanPrice(plan: Plan): string {
  if (isFree(plan)) return 'Free';

  const monthly = `${euros(plan.attributes.monthly_price)}/month`;
  const yearly = yearlyPerMonth(plan);

  return yearly === null
    ? `${monthly} billed monthly`
    : `From ${euros(yearly)}/month billed yearly, or ${monthly} billed monthly`;
}

/** The price under the name of a plan in the comparison table. */
export function formatPlanColumnPrice(plan: Plan): string {
  if (isFree(plan)) return 'Free';

  const yearly = yearlyPerMonth(plan);
  const lowest = yearly === null ? plan.attributes.monthly_price : yearly;

  return `From ${euros(lowest)}/month`;
}

export function planCard(plan: Plan): PricingPlan {
  return {
    name: plan.attributes.name,
    price: formatPlanPrice(plan),
    button: isFree(plan)
      ? { label: 'Get started', href: signupHref, arrow: false }
      : { label: 'Purchase', href: purchaseHref(plan.id) },
    features: [],
  };
}

export function planColumn(plan: Plan): PlanColumn {
  return {
    name: plan.attributes.name,
    price: formatPlanColumnPrice(plan),
    button: isFree(plan)
      ? { label: 'Get started', href: signupHref, variant: 'soft' }
      : { label: 'Purchase', href: purchaseHref(plan.id), variant: 'soft' },
  };
}
