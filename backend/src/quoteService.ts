import { quoteRequestSchema } from './validation/quoteSchema';
import { calculateRiskScore, buildRiskSummary } from './risk/riskScoring';
import {
  calculateCoverageLoadFactor,
  calculateMonthlyPremium,
  calculateAnnualPremium,
} from './risk/premium';
import type { QuoteResult } from './types/policy';

/**
 * The single source of truth for turning a raw request body into a
 * QuoteResult. Deliberately framework-agnostic: no knowledge of HTTP,
 * Express, or Lambda event shapes. Both the Lambda handler and the local
 * Express wrapper call this same function, which is what makes the two
 * environments behave identically.
 */

export class QuoteValidationError extends Error {
  constructor(public readonly issues: string[]) {
    super('Quote request validation failed');
    this.name = 'QuoteValidationError';
  }
}

export function processQuote(rawInput: unknown): QuoteResult {
  const parseResult = quoteRequestSchema.safeParse(rawInput);

  if (!parseResult.success) {
    const issues = parseResult.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`);
    throw new QuoteValidationError(issues);
  }

  const input = parseResult.data;

  const riskBreakdown = calculateRiskScore({
    age: input.age,
    propertyType: input.propertyType,
    propertyValue: input.propertyValue,
    previousClaims: input.previousClaims,
  });

  const coverageLoadFactor = calculateCoverageLoadFactor(input.propertyType, input.propertyValue);
  const monthlyPremium = calculateMonthlyPremium(riskBreakdown.riskBand, coverageLoadFactor);
  const annualPremium = calculateAnnualPremium(monthlyPremium);
  const riskSummary = buildRiskSummary(riskBreakdown, input);

  return {
    monthlyPremium,
    annualPremium,
    riskBand: riskBreakdown.riskBand,
    riskScore: riskBreakdown.totalRiskScore,
    riskSummary,
    coverageDetails: {
      propertyType: input.propertyType,
      propertyValue: input.propertyValue,
      coverageLoadFactor: Math.round(coverageLoadFactor * 1000) / 1000,
    },
  };
}
