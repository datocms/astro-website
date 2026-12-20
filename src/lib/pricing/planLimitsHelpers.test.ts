import { describe, expect, it } from 'vitest';
import type { Limit } from './perOwnerPricingPlans';
import {
  formatExtra,
  formatLimit,
  formatLimitRaw,
  formatUpperBoundLimitRaw,
} from './planLimitsHelpers';

const roles = 'hardcoded_role_types';
const tokens = 'hardcoded_access_token_roles_and_api_access';

const allowlist = (id: string, allowed_values: string[] | null): Limit => ({
  id,
  type: 'allowlist_system_limit',
  allowed_values,
});

describe('allowlist limits', () => {
  it('lists the built-in roles in the order of the API', () => {
    expect(formatLimitRaw(allowlist(roles, ['admin', 'viewer']))).toBe('Only Admin and Viewer');
    expect(formatLimitRaw(allowlist(roles, ['admin', 'editor', 'contributor', 'viewer']))).toBe(
      'Only Admin, Editor, Contributor, and Viewer',
    );
  });

  it('lists the built-in API token types', () => {
    expect(formatLimitRaw(allowlist(tokens, ['readonly', 'content_editor', 'site_search']))).toBe(
      'Only Content read-only, Content editor, and Site Search',
    );
  });

  it('writes a list of one name with no "and"', () => {
    expect(formatLimitRaw(allowlist(roles, ['admin']))).toBe('Only Admin');
  });

  it('shows a dash for an empty list', () => {
    expect(formatLimitRaw(allowlist(roles, []))).toBe('-');
  });

  it('shows the feature as present for null, like an activable feature', () => {
    expect(formatLimitRaw(allowlist(roles, null))).toBe(true);
    expect(formatLimitRaw(allowlist(tokens, null))).toBe(true);
    expect(formatLimitRaw(allowlist('other', null))).toBe(true);
    expect(formatLimit(allowlist(roles, null))).toBe(true);
  });

  it('shows an unknown value as it is', () => {
    expect(formatLimitRaw(allowlist(roles, ['admin', 'owner']))).toBe('Only Admin and owner');
  });

  it('is not a quota', () => {
    const limit = allowlist(roles, ['admin', 'viewer']);
    expect(formatLimit(limit)).toBe('Only Admin and Viewer');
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
