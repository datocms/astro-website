import { describe, expect, it } from 'vitest';
import type { Limit } from './perOwnerPricingPlans';
import {
  formatExtra,
  formatLimit,
  formatLimitRaw,
  formatUpperBoundLimitRaw,
  limitGivesFeature,
} from './planLimitsHelpers';

const roles = 'hardcoded_role_types';
const tokens = 'hardcoded_access_token_roles_and_api_access';

const allowlist = (id: string, allowed_values: string[] | null): Limit => ({
  id,
  type: 'allowlist_system_limit',
  allowed_values,
});

describe('allowlist limits', () => {
  it('shows the feature as missing when the plan has a list', () => {
    expect(formatLimitRaw(allowlist(roles, ['admin', 'viewer']))).toBe(false);
    expect(formatLimitRaw(allowlist(tokens, ['readonly', 'content_editor', 'site_search']))).toBe(
      false,
    );
  });

  it('shows the feature as present for null, like an activable feature', () => {
    expect(formatLimitRaw(allowlist(roles, null))).toBe(true);
    expect(formatLimitRaw(allowlist(tokens, null))).toBe(true);
    expect(formatLimitRaw(allowlist('other', null))).toBe(true);
    expect(formatLimit(allowlist(roles, null))).toBe(true);
  });

  it('is not a quota', () => {
    const limit = allowlist(roles, ['admin', 'viewer']);
    expect(formatLimit(limit)).toBe(false);
    expect(formatExtra(limit)).toBeNull();
    expect(formatUpperBoundLimitRaw(limit)).toBeUndefined();
  });
});

describe('an unknown type of limit', () => {
  it('shows a dash, not NaN', () => {
    const limit = { id: 'future', type: 'future_limit' } as unknown as Limit;
    expect(formatLimitRaw(limit)).toBe('-');
    expect(formatLimit(limit)).toBe('-');
    expect(formatExtra(limit)).toBeNull();
  });
});

describe('the private projects limit', () => {
  it('is an activable feature', () => {
    const limit: Limit = { id: 'private_sites', type: 'activable_feature', available: false };
    expect(formatLimitRaw(limit)).toBe(false);
  });
});

describe('limitGivesFeature', () => {
  const sandboxes = (included: number, extra = {}): Limit =>
    ({
      id: 'sandbox_environments',
      type: 'per_site_quota_managed_site_resource',
      free_of_charge_per_site_usage: included,
      ...extra,
    }) as Limit;

  it('is false for a quota of zero that the plan cannot extend', () => {
    expect(limitGivesFeature(sandboxes(0))).toBe(false);
  });

  it('is true for a quota that the plan includes or can buy', () => {
    expect(limitGivesFeature(sandboxes(3))).toBe(true);
    expect(limitGivesFeature(sandboxes(10))).toBe(true);
    expect(
      limitGivesFeature(
        sandboxes(0, { extra_packet_amount: 1, extra_packet_price: 39, max_extra_packets: 5 }),
      ),
    ).toBe(true);
  });

  it('keeps the value of a feature with a boolean or an allowlist limit', () => {
    const sso = (available: boolean) =>
      ({ id: 'sso', type: 'activable_feature', available }) as Limit;
    expect(limitGivesFeature(sso(true))).toBe(true);
    expect(limitGivesFeature(sso(false))).toBe(false);
    expect(limitGivesFeature(allowlist(roles, ['admin']))).toBe(false);
    expect(limitGivesFeature(allowlist(roles, null))).toBe(true);
  });
});
