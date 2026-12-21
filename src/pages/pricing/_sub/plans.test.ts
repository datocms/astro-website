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
  it('shows €0 forever for a plan with no monthly price', () => {
    expect(formatPlanPrice(free)).toEqual({ amount: '€0', note: 'Forever' });
  });

  it('shows the yearly price per month, with the monthly price in the note', () => {
    expect(formatPlanPrice(launch)).toEqual({
      amount: '€25',
      unit: '/month',
      note: 'Billed yearly, or €29 monthly',
    });
    expect(formatPlanPrice(pro).amount).toBe('€149');
  });

  it('shows only the monthly price when there is no yearly price', () => {
    expect(formatPlanPrice(plan('4', 'X', 10, 0))).toEqual({
      amount: '€10',
      unit: '/month',
      note: 'Billed monthly',
    });
  });

  it('shows two decimals when the price per month is not a whole number', () => {
    expect(formatPlanPrice(plan('4', 'X', 10, 100)).amount).toBe('€8.33');
  });
});

describe('formatPlanColumnPrice', () => {
  it('shows the lowest price per month', () => {
    expect(formatPlanColumnPrice(free)).toBe('€0');
    expect(formatPlanColumnPrice(launch)).toBe('From €25/month');
    expect(formatPlanColumnPrice(plan('4', 'X', 10, 0))).toBe('From €10/month');
  });
});

describe('planCard', () => {
  it('links a paid plan to its purchase, and the free plan to the signup', () => {
    expect(planCard(launch).button.href).toContain('plan_id=2');
    expect(planCard(free).button.href).toMatch(/\/signup$/);
  });

  it('takes the tagline, the highlight, and the features from the copy', () => {
    const copy = { tagline: 'For teams.', highlight: 'Our pick', features: ['10 collaborators'] };
    expect(planCard(launch, copy)).toMatchObject(copy);
    expect(planCard(launch).features).toEqual([]);
  });
});
