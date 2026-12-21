import type { RawApiTypes } from '@datocms/dashboard-client';
import { describe, expect, it } from 'vitest';
import { formatPlanColumnPrice, formatPlanPrice, planCard, sortPlans } from './plans';

const plan = (id: string, name: string, monthly: number, yearly: number) =>
  ({
    id,
    type: 'per_owner_pricing_plan',
    attributes: { name, monthly_price: monthly, yearly_price: yearly, limits: [] },
  }) as unknown as RawApiTypes.PerOwnerPricingPlan;

const free = plan('1', 'Free', 0, 0);
const launch = plan('2', 'Launch', 29, 300);
const pro = plan('3', 'Professional', 199, 1788);

describe('sortPlans', () => {
  it('sorts the plans by monthly price', () => {
    expect(sortPlans([pro, free, launch]).map((p) => p.id)).toEqual(['1', '2', '3']);
  });
});

describe('formatPlanPrice', () => {
  it('shows "Free" for a plan with no monthly price', () => {
    expect(formatPlanPrice(free)).toBe('Free');
  });

  it('shows the yearly price per month and the monthly price', () => {
    expect(formatPlanPrice(launch)).toBe(
      'From €25/month billed yearly, or €29/month billed monthly',
    );
    expect(formatPlanPrice(pro)).toBe(
      'From €149/month billed yearly, or €199/month billed monthly',
    );
  });

  it('shows only the monthly price when there is no yearly price', () => {
    expect(formatPlanPrice(plan('4', 'X', 10, 0))).toBe('€10/month billed monthly');
  });

  it('shows two decimals when the price per month is not a whole number', () => {
    expect(formatPlanPrice(plan('4', 'X', 10, 100))).toBe(
      'From €8.33/month billed yearly, or €10/month billed monthly',
    );
  });
});

describe('formatPlanColumnPrice', () => {
  it('shows the lowest price per month', () => {
    expect(formatPlanColumnPrice(free)).toBe('Free');
    expect(formatPlanColumnPrice(launch)).toBe('From €25/month');
    expect(formatPlanColumnPrice(plan('4', 'X', 10, 0))).toBe('From €10/month');
  });
});

describe('planCard', () => {
  it('links a paid plan to its purchase, and the free plan to the signup', () => {
    expect(planCard(launch).button.href).toContain('plan_id=2');
    expect(planCard(free).button.href).toMatch(/\/signup$/);
  });
});
