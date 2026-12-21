import { buildClient, type RawApiTypes } from '@datocms/dashboard-client';
import { DASHBOARD_API_BASE_URL } from 'astro:env/server';
import { dataSource } from '~/lib/dataSource';

export const [fetchPerOwnerPricingPlans, maybeInvalidatePerOwnerPricingPlans] = dataSource(
  'per-owner-pricing-plans',
  async () => {
    // Without DASHBOARD_API_BASE_URL, the client uses the production API.
    const client = buildClient({ apiToken: undefined, baseUrl: DASHBOARD_API_BASE_URL } as any);
    const { data } = await client.perOwnerPricingPlans.rawList();

    return data;
  },
);

/**
 * A limit whose value is a list of names. `null` means "no restriction".
 * The API sends this type, but the types of `@datocms/dashboard-client` do
 * not have it yet. When the client has it, remove this type, set `Limit` to
 * the item type of `limits` again, and remove the cast in `planLimits`.
 */
export type AllowlistSystemLimit = {
  id: string;
  type: 'allowlist_system_limit';
  allowed_values: string[] | null;
};

export type Limit = RawApiTypes.PerOwnerPricingPlanAttributes['limits'][0] | AllowlistSystemLimit;

/** The limits of a plan, with the types that the client does not know yet. */
export function planLimits(plan: RawApiTypes.PerOwnerPricingPlan): Limit[] {
  return plan.attributes.limits as Limit[];
}
