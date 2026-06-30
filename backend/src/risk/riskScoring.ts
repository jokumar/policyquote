import type { RiskBand, RiskScoreBreakdown, ValidatedRiskInput } from './riskTypes';

/**
 * Deterministic, side-effect-free risk scoring logic.
 *
 * Design note: each "rule" is implemented as its own small pure function so
 * that (a) each one is independently unit-testable, and (b) the overall
 * score is just a sum — easy to reason about and easy to extend with new
 * factors later without touching existing logic (open/closed-ish).
 *
 * Scoring table implemented (see SOLUTION.md for the claims-band reasoning):
 *  - Age <25 or >75:           +20
 *  - Age 25-75:                 +0
 *  - Previous claims 0:          +0
 *  - Previous claims 1-2:       +15 (flat per band, not per claim)
 *  - Previous claims 3+:        +30 (flat per band, not per claim)
 *  - Property type Flat:       +10
 *  - Property value > £750k:   +25
 *
 * Risk bands:
 *  - 0-25:   STANDARD
 *  - 26-60:  ELEVATED
 *  - 61+:    HIGH RISK
 */

const AGE_RISK_POINTS = 20;
const AGE_LOW_THRESHOLD = 25;
const AGE_HIGH_THRESHOLD = 75;

const CLAIMS_BAND_1_2_POINTS = 15;
const CLAIMS_BAND_3_PLUS_POINTS = 30;

const FLAT_PROPERTY_RISK_POINTS = 10;

const HIGH_VALUE_THRESHOLD = 750_000;
const HIGH_VALUE_RISK_POINTS = 25;

const STANDARD_MAX_SCORE = 25;
const ELEVATED_MAX_SCORE = 60;

export function calculateAgeRiskPoints(age: number): number {
  const isOutsideStandardRange = age < AGE_LOW_THRESHOLD || age > AGE_HIGH_THRESHOLD;
  return isOutsideStandardRange ? AGE_RISK_POINTS : 0;
}

export function calculateClaimsRiskPoints(previousClaims: number): number {
  if (previousClaims === 0) return 0;
  if (previousClaims <= 2) return CLAIMS_BAND_1_2_POINTS;
  return CLAIMS_BAND_3_PLUS_POINTS;
}

export function calculatePropertyTypeRiskPoints(propertyType: ValidatedRiskInput['propertyType']): number {
  return propertyType === 'Flat' ? FLAT_PROPERTY_RISK_POINTS : 0;
}

export function calculatePropertyValueRiskPoints(propertyValue: number): number {
  return propertyValue > HIGH_VALUE_THRESHOLD ? HIGH_VALUE_RISK_POINTS : 0;
}

export function determineRiskBand(totalRiskScore: number): RiskBand {
  if (totalRiskScore <= STANDARD_MAX_SCORE) return 'STANDARD';
  if (totalRiskScore <= ELEVATED_MAX_SCORE) return 'ELEVATED';
  return 'HIGH RISK';
}

/**
 * Combines all individual risk factors into a full breakdown.
 * This is the single function the handler/tests call to get a risk score.
 */
export function calculateRiskScore(input: ValidatedRiskInput): RiskScoreBreakdown {
  const ageRiskPoints = calculateAgeRiskPoints(input.age);
  const claimsRiskPoints = calculateClaimsRiskPoints(input.previousClaims);
  const propertyTypeRiskPoints = calculatePropertyTypeRiskPoints(input.propertyType);
  const propertyValueRiskPoints = calculatePropertyValueRiskPoints(input.propertyValue);

  const totalRiskScore =
    ageRiskPoints + claimsRiskPoints + propertyTypeRiskPoints + propertyValueRiskPoints;

  return {
    ageRiskPoints,
    claimsRiskPoints,
    propertyTypeRiskPoints,
    propertyValueRiskPoints,
    totalRiskScore,
    riskBand: determineRiskBand(totalRiskScore),
  };
}

/**
 * Generates a plain-English summary of the risk assessment.
 * Pulled out as its own function so wording can be unit-tested and
 * iterated on independently of the scoring maths.
 */
export function buildRiskSummary(breakdown: RiskScoreBreakdown, input: ValidatedRiskInput): string {
  const reasons: string[] = [];

  if (breakdown.ageRiskPoints > 0) {
    reasons.push('the policyholder\'s age falls outside the standard 25-75 range');
  }
  if (breakdown.claimsRiskPoints > 0) {
    reasons.push(
      input.previousClaims >= 3
        ? 'a history of 3 or more previous claims'
        : 'one or two previous claims on record'
    );
  }
  if (breakdown.propertyTypeRiskPoints > 0) {
    reasons.push('the property being a flat, which carries higher shared-building risk');
  }
  if (breakdown.propertyValueRiskPoints > 0) {
    reasons.push('the property value exceeding £750,000');
  }

  if (reasons.length === 0) {
    return 'This policy qualifies for our standard risk band, with no significant risk factors identified.';
  }

  const reasonText =
    reasons.length === 1 ? reasons[0] : `${reasons.slice(0, -1).join(', ')} and ${reasons[reasons.length - 1]}`;

  return `This policy has been placed in the ${breakdown.riskBand} band due to ${reasonText}.`;
}
