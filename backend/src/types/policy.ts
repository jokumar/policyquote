/**
 * Domain types for the PolicyQuote risk & premium engine.
 * Shared shape between the Lambda handler, the Express dev wrapper,
 * and (conceptually) the Angular frontend's TypeScript interfaces.
 */

export type PropertyType = 'House' | 'Flat' | 'Bungalow';

export type RiskBand = 'STANDARD' | 'ELEVATED' | 'HIGH RISK';

/** Raw request body shape, as received over HTTP (pre-validation). */
export interface QuoteRequest {
  customerName: string;
  age: number;
  propertyType: PropertyType;
  propertyValue: number;
  postcode: string;
  previousClaims: number;
}

/** Breakdown of how the risk score was assembled — useful for transparency/debugging. */
export interface RiskScoreBreakdown {
  ageRiskPoints: number;
  claimsRiskPoints: number;
  propertyTypeRiskPoints: number;
  propertyValueRiskPoints: number;
  totalRiskScore: number;
  riskBand: RiskBand;
}

export interface CoverageDetails {
  propertyType: PropertyType;
  propertyValue: number;
  coverageLoadFactor: number;
}

/** The full response shape returned by POST /policy/quote */
export interface QuoteResult {
  monthlyPremium: number;
  annualPremium: number;
  riskBand: RiskBand;
  riskScore: number;
  riskSummary: string;
  coverageDetails: CoverageDetails;
}

/** Generic Lambda-style event/context, kept minimal to avoid an aws-lambda dependency. */
export interface LambdaEvent {
  body: string | null;
  httpMethod?: string;
  path?: string;
  headers?: Record<string, string>;
}

export interface LambdaContext {
  functionName?: string;
  awsRequestId?: string;
}

export interface LambdaResponse {
  statusCode: number;
  headers: Record<string, string>;
  body: string;
}
