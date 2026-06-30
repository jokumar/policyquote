import type { PropertyType, RiskBand } from '../types/policy';

/**
 * Premium formula: basePremium × riskMultiplier × coverageLoadFactor
 *
 * - basePremium: a flat starting monthly figure before any risk or coverage
 *   adjustment. Chosen as a plausible UK home-insurance starting point for
 *   this exercise (not based on real actuarial data).
 * - riskMultiplier: scales with risk band — STANDARD customers pay the base
 *   rate, ELEVATED and HIGH RISK pay progressively more.
 * - coverageLoadFactor: scales gently with the property's value band and
 *   type, since insuring a higher-value or higher-risk-type property costs
 *   more to underwrite regardless of the policyholder's personal risk score.
 */

const BASE_MONTHLY_PREMIUM = 25;

const RISK_MULTIPLIER: Record<RiskBand, number> = {
  STANDARD: 1.0,
  ELEVATED: 1.4,
  'HIGH RISK': 1.9,
};

const PROPERTY_TYPE_LOAD: Record<PropertyType, number> = {
  House: 1.0,
  Bungalow: 1.05,
  Flat: 0.95,
};

export function calculateCoverageLoadFactor(propertyType: PropertyType, propertyValue: number): number {
  const typeLoad = PROPERTY_TYPE_LOAD[propertyType];

  // Value load scales smoothly per £100k of property value above a £100k
  // floor, rather than in hard bands, to avoid premium "cliffs" just above
  // a threshold (e.g. £749,999 vs £750,001 paying very different amounts
  // purely from coverage size, independent of the +25 risk-score effect
  // which intentionally *does* apply a hard threshold at £750k).
  const valueLoad = 1 + Math.max(0, propertyValue - 100_000) / 100_000 / 20;

  return typeLoad * valueLoad;
}

export function calculateMonthlyPremium(riskBand: RiskBand, coverageLoadFactor: number): number {
  const raw = BASE_MONTHLY_PREMIUM * RISK_MULTIPLIER[riskBand] * coverageLoadFactor;
  return roundToTwoDecimalPlaces(raw);
}

export function calculateAnnualPremium(monthlyPremium: number): number {
  return roundToTwoDecimalPlaces(monthlyPremium * 12);
}

function roundToTwoDecimalPlaces(value: number): number {
  return Math.round(value * 100) / 100;
}
