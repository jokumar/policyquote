import type { PropertyType, RiskBand, RiskScoreBreakdown } from '../types/policy';

/**
 * The subset of the validated quote request that's actually relevant to
 * risk scoring. Deliberately narrower than the full QuoteRequest/
 * ValidatedQuoteRequest type — customerName and postcode don't participate
 * in the scoring maths, so keeping risk functions typed against only what
 * they use makes their signatures self-documenting and easier to unit test
 * in isolation (no need to fabricate a fake customerName in every test).
 */
export interface ValidatedRiskInput {
  age: number;
  propertyType: PropertyType;
  propertyValue: number;
  previousClaims: number;
}

export type { RiskBand, RiskScoreBreakdown };
