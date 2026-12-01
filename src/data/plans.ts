import { SubscriptionPlan, PlanId } from '../types';

export const YEARLY_DISCOUNT_RATE = 0.2; // 20% discount

export function calculateYearlyTotal(monthlyPrice: number): number {
  return Math.round(monthlyPrice * 12 * (1 - YEARLY_DISCOUNT_RATE));
}

export function calculateYearlyMonthlyEquivalent(monthlyPrice: number): number {
  return Math.round(monthlyPrice * (1 - YEARLY_DISCOUNT_RATE));
}

export const SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
  {
    id: 'FREE',
    name: 'Free Plan',
    tagline: 'Essential endpoint protection for a single personal device.',
    monthlyPrice: 0,
    yearlyMonthlyEquivalent: 0,
    yearlyTotal: 0,
    maxProfiles: 1,
    badgeColor: 'slate',
    features: [
      'Essential system scan',
      'Recent scan history (last 5 scans)',
      'Security status dashboard',
      'Real-time threat alerts',
      'Knowledge base access',
    ],
  },
  {
    id: 'PERSONAL',
    name: 'Personal Plan',
    tagline: 'Complete malware defense & telemetry for everyday browsing.',
    monthlyPrice: 199,
    yearlyMonthlyEquivalent: calculateYearlyMonthlyEquivalent(199),
    yearlyTotal: calculateYearlyTotal(199),
    maxProfiles: 1,
    badgeColor: 'blue',
    features: [
      'Unlimited system & custom scans',
      'Full scan history archive',
      'Detailed security reports',
      'Custom folder scan selector',
      'Email & ticket support',
    ],
  },
  {
    id: 'PREMIUM',
    name: 'Premium Plan',
    tagline: 'Advanced heuristics, multi-profile telemetry & priority support.',
    monthlyPrice: 399,
    yearlyMonthlyEquivalent: calculateYearlyMonthlyEquivalent(399),
    yearlyTotal: calculateYearlyTotal(399),
    recommended: true,
    maxProfiles: 3,
    badgeColor: 'indigo',
    features: [
      'Everything in Personal',
      'Advanced threat analytics & reports',
      'Priority 24/7 support response',
      'Multiple protection profiles',
      'Ransomware vault & web shield',
    ],
  },
  {
    id: 'FAMILY',
    name: 'Family Plan',
    tagline: 'Centralized cloud security for up to 5 household profiles.',
    monthlyPrice: 699,
    yearlyMonthlyEquivalent: calculateYearlyMonthlyEquivalent(699),
    yearlyTotal: calculateYearlyTotal(699),
    maxProfiles: 5,
    badgeColor: 'emerald',
    features: [
      'Up to 5 user profiles',
      'Family security dashboard',
      'Advanced threat analytics & reports',
      'Priority 24/7 support',
      'Unlimited scans across all devices',
    ],
  },
];

export const PLAN_MAP: Record<PlanId, SubscriptionPlan> = SUBSCRIPTION_PLANS.reduce(
  (acc, plan) => {
    acc[plan.id] = plan;
    return acc;
  },
  {} as Record<PlanId, SubscriptionPlan>
);

export const PLAN_COMPARISON_ROWS: Array<{
  feature: string;
  FREE: string | boolean;
  PERSONAL: string | boolean;
  PREMIUM: string | boolean;
  FAMILY: string | boolean;
}> = [
  {
    feature: 'Quick & Full System Scans',
    FREE: 'Basic',
    PERSONAL: 'Unlimited',
    PREMIUM: 'Unlimited',
    FAMILY: 'Unlimited',
  },
  {
    feature: 'Custom Folder Scan Selector',
    FREE: false,
    PERSONAL: true,
    PREMIUM: true,
    FAMILY: true,
  },
  {
    feature: 'Scan History Retention',
    FREE: 'Up to 5 records',
    PERSONAL: 'Unlimited',
    PREMIUM: 'Unlimited',
    FAMILY: 'Unlimited',
  },
  {
    feature: 'Security Reports & Telemetry',
    FREE: false,
    PERSONAL: 'Standard',
    PREMIUM: 'Advanced',
    FAMILY: 'Advanced',
  },
  {
    feature: 'Protected Device Profiles',
    FREE: '1 Profile',
    PERSONAL: '1 Profile',
    PREMIUM: 'Multiple Profiles',
    FAMILY: 'Up to 5 Profiles',
  },
  {
    feature: 'Family Dashboard Overview',
    FREE: false,
    PERSONAL: false,
    PREMIUM: false,
    FAMILY: true,
  },
  {
    feature: 'Priority 24/7 Support',
    FREE: false,
    PERSONAL: false,
    PREMIUM: true,
    FAMILY: true,
  },
];

export const DEMO_COUPONS: Record<string, { discountPercent: number; label: string }> = {
  SHIELD20: { discountPercent: 20, label: '20% Launch Offer' },
  WELCOME50: { discountPercent: 50, label: '50% Welcome Discount' },
  FREE100: { discountPercent: 100, label: '100% Promotional Credit' },
};
