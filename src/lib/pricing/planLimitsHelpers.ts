import { formatNumberInBytes, formatNumberInMetricSystem } from '~/lib/formatters';
import type { Limit } from './perOwnerPricingPlans';

/**
 * Formats seconds into a human-readable time string with optional precision.
 *
 * @param num - The number of seconds to format
 * @param precision - Decimal places for values >= 60k seconds (default: 2)
 *
 * Examples:
 *   formatSeconds(1) → "1 sec"
 *   formatSeconds(45) → "45 secs"
 *   formatSeconds(60) → "1 min"
 *   formatSeconds(90) → "2 mins"
 *   formatSeconds(3661) → "61 mins"
 *   formatSeconds(65000) → "1.08k mins"
 *   formatSeconds(65000, 0) → "1k mins"
 *   formatSeconds(65000, 2) → "1.08k mins"
 */
export function formatSeconds(num: number | null, precision = 2) {
  if (!num) {
    return '-';
  }

  if (num >= 60 * 1000) {
    let formattedNumber = (num / (60 * 1000)).toFixed(precision);
    if (/\.0+$/.test(formattedNumber)) {
      formattedNumber = parseFloat(formattedNumber).toFixed(0);
    }
    return `${formattedNumber}k mins`;
  }

  if (num >= 60) {
    const formattedNumber = (num / 60).toFixed(0);
    return formattedNumber === '1' ? `${formattedNumber} min` : `${formattedNumber} mins`;
  }

  const rounded = num.toFixed(0);
  return rounded === '1' ? `${rounded} sec` : `${rounded} secs`;
}

export const hasUnit = (limitId: string) => {
  return limitId.endsWith('days') || limitId.endsWith('seconds') || limitId.endsWith('bytes');
};

export const limitLabel = (limitId: string) => {
  if (limitId === 'item_types') {
    return 'models';
  }

  if (limitId === 'build_triggers') {
    return 'build triggers';
  }

  if (limitId === 'traffic_bytes') {
    return 'traffic';
  }

  if (limitId === 'cda_api_calls') {
    return 'CDA API calls';
  }

  if (limitId === 'cma_api_calls') {
    return 'CMA API calls';
  }

  if (limitId === 'mux_encoding_seconds') {
    return 'uploaded footage';
  }

  if (limitId === 'mux_streaming_seconds') {
    return 'streaming';
  }

  if (limitId === 'roles') {
    return 'role';
  }

  if (limitId === 'access_tokens') {
    return 'API token';
  }

  if (limitId === 'items') {
    return 'records';
  }

  if (limitId === 'uploadable_bytes') {
    return 'storage';
  }

  if (limitId === 'users') {
    return 'collaborator';
  }

  if (limitId === 'locales') {
    return 'locale';
  }

  if (limitId === 'sites') {
    return 'project';
  }

  if (limitId === 'sandbox_environments') {
    return 'sandbox environment';
  }

  return limitId;
};

export const formatValue = (limitId: string, value: number): string => {
  if (limitId === 'support_level') {
    return value === 1 ? 'Community-based' : 'Mon–Fri, response in 24h';
  }

  if (limitId.endsWith('days')) {
    return `${value} days`;
  }

  if (limitId.endsWith('minutes')) {
    return `${value} minutes`;
  }

  if (limitId.endsWith('seconds')) {
    return formatSeconds(value);
  }

  if (limitId.endsWith('bytes')) {
    return formatNumberInBytes(value);
  }

  return formatNumberInMetricSystem(value);
};

export const perMonth = (name: string, value: string) => {
  if (
    [
      'cda_api_calls',
      'cma_api_calls',
      'mux_encoding_seconds',
      'mux_streaming_seconds',
      'traffic_bytes',
    ].includes(name)
  ) {
    return `${value}/mo`;
  }

  return value;
};

export const formatLimit = (limit: Limit) => {
  if (
    limit.type === 'activable_feature' ||
    limit.type === 'boolean_system_limit' ||
    limit.type === 'countable_system_limit' ||
    limit.type === 'possibly_incompatible_countable_system_limit'
  ) {
    return formatLimitRaw(limit);
  }

  if (
    limit.type === 'per_site_quota_managed_site_resource' ||
    limit.type === 'per_environment_quota_managed_site_resource'
  ) {
    return `${formatLimitRaw(limit)} per project`;
  }

  if (limit.type === 'allowlist_system_limit') {
    return formatLimitRaw(limit);
  }

  if (
    limit.type === 'owner_managed_resource' ||
    limit.type === 'shared_quota_managed_site_resource' ||
    limit.type === 'shared_quota_metered_site_resource'
  ) {
    return `${formatLimitRaw(limit)}`;
  }

  return unknownLimitType(limit);
};

// The names of the values of the allowlist limits, in the order of the
// comparison table. A value with no name shows as it is.
export const allowlistValueNames: Record<string, Record<string, string>> = {
  hardcoded_role_types: {
    admin: 'Admin',
    editor: 'Editor',
    contributor: 'Contributor',
    viewer: 'Viewer',
  },
  hardcoded_access_token_roles_and_api_access: {
    readonly: 'Content read-only',
    content_editor: 'Content editor',
    site_search: 'Site Search',
  },
};

// The name of an allowlist row says that the plan has the feature (for
// example "Custom roles"). A null value means no restriction: the plan has
// the feature, like an activable feature that is available. A list means
// that the plan has only the values in it, thus not the feature. The
// sub-rows of the comparison table show the values of the list.
export const formatAllowlist = (allowedValues: string[] | null): boolean => allowedValues === null;

// TypeScript fails on the call to this function when a type of limit has no
// branch. The API can send a new type before this code knows it: then the
// value is a dash, and the page does not fail.
function unknownLimitType(_limit: never): string {
  return '-';
}

export const formatLimitRaw = (limit: Limit): string | boolean => {
  if (limit.type === 'activable_feature' || limit.type === 'boolean_system_limit') {
    return limit.available;
  }

  if (
    limit.type === 'countable_system_limit' ||
    limit.type === 'possibly_incompatible_countable_system_limit'
  ) {
    return formatValue(limit.id, limit.limit);
  }

  if (limit.type === 'per_site_quota_managed_site_resource') {
    return perMonth(limit.id, formatValue(limit.id, limit.free_of_charge_per_site_usage));
  }

  if (limit.type === 'per_environment_quota_managed_site_resource') {
    return perMonth(limit.id, formatValue(limit.id, limit.free_of_charge_per_environment_usage));
  }

  if (
    limit.type === 'owner_managed_resource' ||
    limit.type === 'shared_quota_managed_site_resource' ||
    limit.type === 'shared_quota_metered_site_resource'
  ) {
    return perMonth(limit.id, formatValue(limit.id, limit.free_of_charge_usage));
  }

  if (limit.type === 'allowlist_system_limit') {
    return formatAllowlist(limit.allowed_values);
  }

  return unknownLimitType(limit);
};

export const formatUpperBoundLimitRaw = (limit: Limit) => {
  if (
    limit.type !== 'owner_managed_resource' &&
    limit.type !== 'shared_quota_managed_site_resource' &&
    limit.type !== 'per_site_quota_managed_site_resource' &&
    limit.type !== 'per_environment_quota_managed_site_resource'
  ) {
    return undefined;
  }

  const includedUsage =
    limit.type === 'per_site_quota_managed_site_resource'
      ? limit.free_of_charge_per_site_usage
      : limit.type === 'per_environment_quota_managed_site_resource'
        ? limit.free_of_charge_per_environment_usage
        : limit.free_of_charge_usage;

  return formatValue(
    limit.id,
    includedUsage + (limit.max_extra_packets || 0) * (limit.extra_packet_amount || 0),
  );
};

export const formatExtra = (limit: Limit) => {
  if (!('extra_packet_amount' in limit) || !limit.extra_packet_amount) {
    return null;
  }

  const amount = formatValue(limit.id, limit.extra_packet_amount);

  // The row of the extra names what the packet adds: the value gives only
  // the price and the size of the packet. Each price on the page is a price
  // per month, thus the value does not say "/mo".
  return limit.extra_packet_amount === 1
    ? `€${limit.extra_packet_price} each`
    : `€${limit.extra_packet_price} per ${amount}`;
};

/**
 * True when a plan has the feature that a limit describes. A quota (for
 * example the sandbox environments) gives the feature when the plan
 * includes one or more, or can buy more.
 */
export const limitGivesFeature = (limit: Limit): boolean => {
  const included = formatLimitRaw(limit);
  if (typeof included === 'boolean') return included;
  return formatExtra(limit) !== null || !/^(0(\D|$)|-$)/.test(included);
};
