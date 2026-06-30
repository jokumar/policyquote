import { processQuote, QuoteValidationError } from '../src/quoteService';

const validInput = {
  customerName: 'Jane Doe',
  age: 35,
  propertyType: 'House',
  propertyValue: 350_000,
  postcode: 'D04 X2N1',
  previousClaims: 0,
};

describe('processQuote — happy path', () => {
  test('returns a complete QuoteResult shape for valid input', () => {
    const result = processQuote(validInput);

    expect(result).toMatchObject({
      riskBand: 'STANDARD',
      riskScore: 0,
    });
    expect(result.monthlyPremium).toBeGreaterThan(0);
    expect(result.annualPremium).toBeCloseTo(result.monthlyPremium * 12, 2);
    expect(result.riskSummary).toContain('standard risk band');
    expect(result.coverageDetails.propertyType).toBe('House');
  });
});

describe('processQuote — validation failures', () => {
  test('throws QuoteValidationError for age outside 18-99', () => {
    expect(() => processQuote({ ...validInput, age: 12 })).toThrow(QuoteValidationError);
  });

  test('throws QuoteValidationError for invalid propertyType', () => {
    expect(() => processQuote({ ...validInput, propertyType: 'Castle' })).toThrow(QuoteValidationError);
  });

  test('throws QuoteValidationError for negative propertyValue', () => {
    expect(() => processQuote({ ...validInput, propertyValue: -100 })).toThrow(QuoteValidationError);
  });

  test('throws QuoteValidationError for missing customerName', () => {
    const { customerName, ...rest } = validInput;
    expect(() => processQuote(rest)).toThrow(QuoteValidationError);
  });

  test('validation error includes issue details for debugging', () => {
    try {
      processQuote({ ...validInput, age: 200 });
      fail('expected processQuote to throw');
    } catch (error) {
      expect(error).toBeInstanceOf(QuoteValidationError);
      expect((error as QuoteValidationError).issues.length).toBeGreaterThan(0);
    }
  });
});
