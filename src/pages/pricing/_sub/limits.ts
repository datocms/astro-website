// The rows of the limits of the plans: the limits come from the pricing
// plans of the dashboard API, the names and the descriptions from the CMS
// (plain strings).
import type { RawApiTypes } from '@datocms/dashboard-client';
import type { ComparisonCategory, ComparisonRow, PlanValue } from '~/data/pricing';
import type { FragmentOf } from '~/lib/datocms/graphql';
import { planLimits, type Limit } from '~/lib/pricing/perOwnerPricingPlans';
import {
  allowlistValueNames,
  formatExtra,
  formatLimit,
  formatUpperBoundLimitRaw,
} from '~/lib/pricing/planLimitsHelpers';
import type { HintFragment } from '../_graphql';

type Plan = RawApiTypes.PerOwnerPricingPlan;
type Hint = FragmentOf<typeof HintFragment>;

/**
 * A limit of a group. With `allowlist`, the row of the limit has sub-rows:
 * one for each value of the allowlist limit, then one for the plans with
 * no list. With `countList`, the value of a plan with a list is the number
 * of values in the list, not the value of the limit.
 */
type GroupLimit = string | { id: string; allowlist: string; countList?: boolean };

// If you change one of these arrays, change them on the dashboard too
// (src/utils/websiteLimitsGrouping.ts).
const limitGroups: { title: string; limits: GroupLimit[] }[] = [
  {
    // Who can read and change the content.
    title: 'Access to the content',
    limits: [
      'private_sites',
      { id: 'roles', allowlist: 'hardcoded_role_types', countList: true },
      { id: 'access_tokens', allowlist: 'hardcoded_access_token_roles_and_api_access' },
    ],
  },
  {
    title: 'Plan limits & overages',
    limits: ['sites', 'sandbox_environments', 'users', 'item_types', 'locales', 'items'],
  },
  {
    title: 'Usage-based limits',
    limits: ['traffic_bytes', 'cda_api_calls', 'cma_api_calls', 'mux_streaming_seconds'],
  },
  {
    title: 'Non-extendable limits',
    limits: ['support_level', 'uploadable_bytes', 'history_retention_days'],
  },
];

// "Records" gives "records", and "CDA API Calls" keeps its acronym.
function lowerFirst(name: string) {
  return /^.[a-z]/.test(name) ? name[0]!.toLowerCase() + name.slice(1) : name;
}

/**
 * True when the plan can have more than one project. On a plan with one
 * project, "per project" says nothing, and the values leave it out.
 */
function hasManyProjects(plan: Plan) {
  const sites = findLimit(plan, 'sites');
  return Number(sites && formatUpperBoundLimitRaw(sites)) > 1;
}

function withoutPerProject(value: PlanValue): PlanValue {
  return typeof value === 'string' ? value.replace(/ per project$/, '') : value;
}

function findLimit(plan: Plan, limitId: string) {
  return planLimits(plan).find((limit) => limit.id === limitId);
}

/**
 * The list of an allowlist limit of a plan. `null` when the plan has no
 * list: the limit is `null` (no restriction), or the plan does not send
 * the limit.
 */
function allowedValues(plan: Plan, allowlistId: string): string[] | null {
  const limit = findLimit(plan, allowlistId);
  return limit?.type === 'allowlist_system_limit' ? limit.allowed_values : null;
}

/**
 * The value of a limit in a column of the comparison table: what the plan
 * includes. A plan that does not send the limit, or that includes none and
 * cannot buy more, shows a dash.
 */
export function limitValue(limit: Limit | undefined): PlanValue {
  if (!limit) return false;

  const included = formatLimit(limit);
  if (!formatExtra(limit) && typeof included === 'string' && /^0(\D|$)/.test(included)) {
    return false;
  }
  return included;
}

/**
 * The value of a limit in the row of its extra: the price of an extra
 * packet and the upper bound. A plan that cannot buy more shows a dash.
 */
export function extraValue(limit: Limit | undefined): PlanValue {
  const extra = limit && formatExtra(limit);
  if (!extra) return false;

  const upTo =
    'max_extra_packets' in limit && limit.max_extra_packets
      ? `, up to ${formatUpperBoundLimitRaw(limit)}`
      : '';
  return `${extra}${upTo}`;
}

/**
 * The values of an allowlist limit that the sub-rows show: the values in
 * the lists of the plans, the value in the most lists first. Values in the
 * same number of lists keep the order of `allowlistValueNames`, and a value
 * with no name comes after them.
 */
export function allowlistSubRowValues(plans: Plan[], allowlistId: string): string[] {
  const lists = plans.flatMap((plan) => allowedValues(plan, allowlistId) ?? []);
  const known = Object.keys(allowlistValueNames[allowlistId] ?? {});
  const position = (value: string) => (known.includes(value) ? known.indexOf(value) : known.length);
  const count = (value: string) => lists.filter((v) => v === value).length;

  return [...new Set(lists)].sort(
    (a, b) => count(b) - count(a) || position(a) - position(b) || a.localeCompare(b),
  );
}

/**
 * The rows of a limit with an allowlist: the row of the limit, then one
 * sub-row for each value of the lists, with a check when the plan has the
 * value or has no list. The last sub-row, from the pricing hint of the
 * allowlist limit, has a check only when the plan has no list. Enterprise
 * has a check on each sub-row. When no plan has a list, the limit has no
 * sub-rows.
 */
function rowsWithAllowlist(
  plans: Plan[],
  hints: Hint[],
  parent: ComparisonRow,
  allowlistId: string,
): ComparisonRow[] {
  const lists = plans.map((plan) => allowedValues(plan, allowlistId));
  if (lists.every((list) => !list)) return [parent];

  const subRow = (feature: string, values: boolean[], info?: string): ComparisonRow => ({
    feature,
    info,
    // The search finds a sub-row also by the name of its parent.
    keywords: [parent.feature, info].filter(Boolean).join(' '),
    values: [...values, true],
    sub: true,
  });

  const valueRows = allowlistSubRowValues(plans, allowlistId).map((value) =>
    subRow(
      allowlistValueNames[allowlistId]?.[value] ?? value,
      lists.map((list) => !list || list.includes(value)),
    ),
  );

  const hint = hints.find((h) => h.apiId === allowlistId);
  const customRow = hint?.name
    ? [
        subRow(
          hint.name,
          lists.map((list) => !list),
          hint.description || undefined,
        ),
      ]
    : [];

  return [parent, ...valueRows, ...customRow];
}

/**
 * The value of a plan in the row of a limit. With `countList`, a plan with
 * a list shows the number of values in the list.
 */
function rowValue(plan: Plan, groupLimit: Exclude<GroupLimit, string>): PlanValue {
  const list = groupLimit.countList ? allowedValues(plan, groupLimit.allowlist) : null;
  return list ? `${list.length} per project` : limitValue(findLimit(plan, groupLimit.id));
}

/**
 * The categories of the limits: one value for each plan, in the order of
 * `plans`, then the value of Enterprise. Enterprise has a check on a row
 * where each plan has a check or a dash (a feature), and "Custom" on the
 * other rows. A limit with no pricing hint in the CMS, or that no plan
 * sends, has no row.
 */
export function limitCategories(plans: Plan[], hints: Hint[]): ComparisonCategory[] {
  return limitGroups.map((group) => ({
    title: group.title,
    open: true,
    rows: group.limits.flatMap((groupLimit): ComparisonRow[] => {
      const limitId = typeof groupLimit === 'string' ? groupLimit : groupLimit.id;
      const hint = hints.find((h) => h.apiId === limitId);
      const limits = plans.map((plan) => findLimit(plan, limitId));
      if (!hint?.name || limits.every((limit) => !limit)) return [];

      const values = plans.map((plan, i) => {
        const value =
          typeof groupLimit === 'string' ? limitValue(limits[i]) : rowValue(plan, groupLimit);
        return hasManyProjects(plan) ? value : withoutPerProject(value);
      });
      const feature = values.every((value) => typeof value === 'boolean');

      const row: ComparisonRow = {
        feature: hint.name,
        info: hint.description || undefined,
        keywords: hint.description || undefined,
        values: [...values, feature ? true : 'Custom'],
      };

      // The prices of the extra packets are in a sub-row after the row of
      // the limit. A limit that no plan can extend has no such sub-row.
      const extras = limits.map(extraValue);
      const extraRow: ComparisonRow[] = extras.some(Boolean)
        ? [
            {
              feature: `Additional ${lowerFirst(hint.name)}`,
              keywords: hint.name,
              values: [...extras, 'Custom'],
              sub: true,
            },
          ]
        : [];

      if (typeof groupLimit === 'string') return [row, ...extraRow];
      const [parent, ...subRows] = rowsWithAllowlist(plans, hints, row, groupLimit.allowlist);
      return [parent!, ...extraRow, ...subRows];
    }),
  }));
}
