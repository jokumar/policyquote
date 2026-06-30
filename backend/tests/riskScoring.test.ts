import {
  calculateAgeRiskPoints,
  calculateClaimsRiskPoints,
  calculatePropertyTypeRiskPoints,
  calculatePropertyValueRiskPoints,
  calculateRiskScore,
  determineRiskBand,
} from '../src/risk/riskScoring';

describe('calculateRiskScore — full integration across risk bands', () => {
  test('STANDARD band: mid-age, no claims, house, modest value -> 0 points', () => {
    const result = calculateRiskScore({
      age: 40,
      propertyType: 'House',
      propertyValue: 300_000,
      previousClaims: 0,
    });

    expect(result.totalRiskScore).toBe(0);
    expect(result.riskBand).toBe('STANDARD');
  });

  test('ELEVATED band: young driver + flat + 1 claim -> 20 + 10 + 15 = 45', () => {
    const result = calculateRiskScore({
      age: 22,
      propertyType: 'Flat',
      propertyValue: 250_000,
      previousClaims: 1,
    });

    expect(result.ageRiskPoints).toBe(20);
    expect(result.propertyTypeRiskPoints).toBe(10);
    expect(result.claimsRiskPoints).toBe(15);
    expect(result.totalRiskScore).toBe(45);
    expect(result.riskBand).toBe('ELEVATED');
  });

  test('HIGH RISK band: over-75, high value flat, 3+ claims -> 20 + 10 + 25 + 30 = 85', () => {
    const result = calculateRiskScore({
      age: 80,
      propertyType: 'Flat',
      propertyValue: 900_000,
      previousClaims: 4,
    });

    expect(result.totalRiskScore).toBe(85);
    expect(result.riskBand).toBe('HIGH RISK');
  });

  test('boundary: exactly age 25 and age 75 are inside the standard range (no risk points)', () => {
    expect(calculateAgeRiskPoints(25)).toBe(0);
    expect(calculateAgeRiskPoints(75)).toBe(0);
    expect(calculateAgeRiskPoints(24)).toBe(20);
    expect(calculateAgeRiskPoints(76)).toBe(20);
  });

  test('boundary: risk band thresholds at 25/26 and 60/61', () => {
    expect(determineRiskBand(25)).toBe('STANDARD');
    expect(determineRiskBand(26)).toBe('ELEVATED');
    expect(determineRiskBand(60)).toBe('ELEVATED');
    expect(determineRiskBand(61)).toBe('HIGH RISK');
  });
});

describe('calculateClaimsRiskPoints — flat-per-band interpretation', () => {
  test('0 claims contributes 0 points', () => {
    expect(calculateClaimsRiskPoints(0)).toBe(0);
  });

  test('1 or 2 claims contributes a flat 15 points (not per-claim)', () => {
    expect(calculateClaimsRiskPoints(1)).toBe(15);
    expect(calculateClaimsRiskPoints(2)).toBe(15);
  });

  test('3 or more claims contributes a flat 30 points', () => {
    expect(calculateClaimsRiskPoints(3)).toBe(30);
    expect(calculateClaimsRiskPoints(7)).toBe(30);
  });
});

describe('calculatePropertyTypeRiskPoints', () => {
  test('Flat adds 10 risk points', () => {
    expect(calculatePropertyTypeRiskPoints('Flat')).toBe(10);
  });

  test('House and Bungalow add no risk points', () => {
    expect(calculatePropertyTypeRiskPoints('House')).toBe(0);
    expect(calculatePropertyTypeRiskPoints('Bungalow')).toBe(0);
  });
});

describe('calculatePropertyValueRiskPoints', () => {
  test('values at or below £750,000 add no risk points', () => {
    expect(calculatePropertyValueRiskPoints(750_000)).toBe(0);
    expect(calculatePropertyValueRiskPoints(100_000)).toBe(0);
  });

  test('values above £750,000 add 25 risk points', () => {
    expect(calculatePropertyValueRiskPoints(750_001)).toBe(25);
    expect(calculatePropertyValueRiskPoints(1_500_000)).toBe(25);
  });
});
