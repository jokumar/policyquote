/**
 * Frontend domain models. These intentionally mirror the backend's response
 * contract (see backend/src/types/policy.ts) so the data flowing back from
 * POST /policy/quote is fully typed end-to-end — no `any` anywhere.
 *
 * In a larger real-world setup these types might live in a shared package
 * imported by both frontend and backend; for a two-service exercise,
 * duplicating the small contract here is the pragmatic choice (noted in
 * SOLUTION.md as something to improve with more time).
 */

export type PropertyType = 'House' | 'Flat' | 'Bungalow';

export type RiskBand = 'STANDARD' | 'ELEVATED' | 'HIGH RISK';

/** Shape of the form data the user fills in. */
export interface QuoteFormValue {
  customerName: string;
  age: number;
  propertyType: PropertyType;
  propertyValue: number;
  postcode: string;
  previousClaims: number;
}

export interface CoverageDetails {
  propertyType: PropertyType;
  propertyValue: number;
  coverageLoadFactor: number;
}

/** Successful response shape from POST /policy/quote. */
export interface QuoteResult {
  monthlyPremium: number;
  annualPremium: number;
  riskBand: RiskBand;
  riskScore: number;
  riskSummary: string;
  coverageDetails: CoverageDetails;
}

/** Error response shape returned by the backend on validation failure. */
export interface QuoteErrorResponse {
  error: string;
  issues?: string[];
}
