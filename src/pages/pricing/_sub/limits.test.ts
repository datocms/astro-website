import type { RawApiTypes } from '@datocms/dashboard-client';
import { describe, expect, it } from 'vitest';
import type { Limit } from '~/lib/pricing/perOwnerPricingPlans';
import { allowlistSubRowValues, extraValue, limitCategories, limitValue } from './limits';

// A plan of the tests can have up to 10 projects, unless it sends its own
// limit of projects.
const plan = (limits: Limit[]) =>
  ({
    attributes: {
      limits: limits.some((limit) => limit.id === 'sites')
        ? limits
        : [...limits, quota('sites', 10)],
    },
  }) as unknown as RawApiTypes.PerOwnerPricingPlan;

const hint = (apiId: string, name: string) => ({
  apiId,
  name,
  description: `About ${name}`,
  position: 1,
});

const privateSites = (available: boolean): Limit =>
  ({ id: 'private_sites', type: 'activable_feature', available }) as Limit;

const roleTypes = (allowed_values: string[] | null): Limit => ({
  id: 'hardcoded_role_types',
  type: 'allowlist_system_limit',
  allowed_values,
});

const tokenTypes = (allowed_values: string[] | null): Limit => ({
  id: 'hardcoded_access_token_roles_and_api_access',
  type: 'allowlist_system_limit',
  allowed_values,
});

const quota = (id: string, included: number): Limit =>
  ({
    id,
    type: 'per_site_quota_managed_site_resource',
    free_of_charge_per_site_usage: included,
  }) as Limit;

const roles = quota('roles', 15);
const accessTokens = quota('access_tokens', 15);

describe('limitValue', () => {
  it('shows a dash when the plan does not send the limit', () => {
    expect(limitValue(undefined)).toBe(false);
  });

  it('shows a boolean for an activable feature', () => {
    expect(limitValue(privateSites(true))).toBe(true);
    expect(limitValue(privateSites(false))).toBe(false);
  });

  it('shows a dash for an allowlist with a list, or a check when there is no list', () => {
    expect(limitValue(roleTypes(['admin', 'viewer']))).toBe(false);
    expect(limitValue(roleTypes(null))).toBe(true);
  });

  it('shows a dash when the plan includes none and cannot buy more', () => {
    expect(limitValue(quota('sandbox_environments', 0))).toBe(false);
  });

  it('gives the included value, and the extra packets in their own value', () => {
    const users = {
      id: 'users',
      type: 'per_site_quota_managed_site_resource',
      free_of_charge_per_site_usage: 2,
      max_extra_packets: 8,
      extra_packet_amount: 1,
      extra_packet_price: 9,
    } as Limit;
    expect(limitValue(users)).toBe('2 per project');
    expect(extraValue(users)).toBe('€9 each, up to 10');
  });
});

describe('limitCategories', () => {
  const hints = [
    hint('private_sites', 'Private projects'),
    hint('roles', 'Roles'),
    hint('hardcoded_role_types', 'Custom roles'),
    hint('access_tokens', 'API tokens'),
    hint('hardcoded_access_token_roles_and_api_access', 'Custom API token permissions'),
  ];

  const access = (plans: RawApiTypes.PerOwnerPricingPlan[], someHints = hints) =>
    limitCategories(plans, someHints).find((c) => c.title === 'Access to the content');

  const rows = (plans: RawApiTypes.PerOwnerPricingPlan[]) =>
    access(plans)?.rows.map((row) => [row.sub ? `  ${row.feature}` : row.feature, ...row.values]);

  it('puts the access to the content first', () => {
    expect(limitCategories([plan([])], hints)[0]?.title).toBe('Access to the content');
  });

  it('gives each type of a list a sub-row, then the sub-row of the plans with no list', () => {
    const plans = [
      plan([roles, roleTypes(['admin', 'viewer']), accessTokens, tokenTypes(['readonly'])]),
      plan([roles, roleTypes(['admin', 'editor', 'viewer']), accessTokens, tokenTypes(null)]),
      plan([roles, roleTypes(null), accessTokens]),
    ];
    expect(rows(plans)).toEqual([
      ['Roles', '2 per project', '3 per project', '15 per project', 'Custom'],
      ['  Admin', true, true, true, true],
      ['  Viewer', true, true, true, true],
      ['  Editor', false, true, true, true],
      ['  Custom roles', false, false, true, true],
      ['API tokens', '15 per project', '15 per project', '15 per project', 'Custom'],
      ['  Content read-only', true, true, true, true],
      ['  Custom API token permissions', false, true, true, true],
    ]);
  });

  it('gives the tooltip of the hint to the last sub-row, and the name of the parent to the search', () => {
    const [, admin, custom] =
      access([plan([roles, roleTypes(['admin'])]), plan([roles, roleTypes(null)])])?.rows ?? [];
    expect(admin).toMatchObject({ feature: 'Admin', info: undefined, keywords: 'Roles' });
    expect(custom).toMatchObject({
      feature: 'Custom roles',
      info: 'About Custom roles',
      keywords: 'Roles About Custom roles',
    });
  });

  it('orders the sub-rows by the number of lists, then by the order of the names', () => {
    const plans = [
      plan([roleTypes(['contributor', 'viewer', 'admin'])]),
      plan([roleTypes(['viewer', 'admin', 'editor'])]),
      plan([roleTypes(['custom_type', 'viewer'])]),
    ];
    expect(allowlistSubRowValues(plans, 'hardcoded_role_types')).toEqual([
      'viewer',
      'admin',
      'editor',
      'contributor',
      'custom_type',
    ]);
  });

  it('shows no sub-rows when no plan has a list', () => {
    const plans = [plan([roles, roleTypes(null), accessTokens]), plan([roles, accessTokens])];
    expect(rows(plans)).toEqual([
      ['Roles', '15 per project', '15 per project', 'Custom'],
      ['API tokens', '15 per project', '15 per project', 'Custom'],
    ]);
  });

  it('gives a check to a plan that does not send the allowlist limit', () => {
    const plans = [plan([roles, roleTypes(['admin'])]), plan([roles])];
    expect(rows(plans)).toEqual([
      ['Roles', '1 per project', '15 per project', 'Custom'],
      ['  Admin', true, true, true],
      ['  Custom roles', false, true, true],
    ]);
  });

  it('leaves out "per project" on a plan with one project', () => {
    const plans = [plan([roles, quota('sites', 1)]), plan([roles])];
    expect(rows(plans)).toEqual([['Roles', '15', '15 per project', 'Custom']]);
  });

  it('gives the allowlist limits no rows of their own', () => {
    const plans = [plan([privateSites(false), roleTypes(['admin'])]), plan([privateSites(true)])];
    expect(rows(plans)).toEqual([['Private projects', false, true, true]]);
  });

  it('hides a row when no plan sends the limit, or when it has no hint', () => {
    expect(
      access([plan([roles, roleTypes(null)])], [hint('private_sites', 'Private projects')])?.rows,
    ).toEqual([]);
  });
});
