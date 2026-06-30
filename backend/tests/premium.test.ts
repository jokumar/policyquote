import { calculateCoverageLoadFactor, calculateMonthlyPremium, calculateAnnualPremium } from '../src/risk/premium';

describe('calculateCoverageLoadFactor', () => {
  test('a House at the £100k floor has a load factor of 1.0', () => {
    expect(calculateCoverageLoadFactor('House', 100_000)).toBeCloseTo(1.0, 5);
  });

  test('Flat has a lower type load than House at the same value', () => {
    const flatLoad = calculateCoverageLoadFactor('Flat', 300_000);
    const houseLoad = calculateCoverageLoadFactor('House', 300_000);
    expect(flatLoad).toBeLessThan(houseLoad);
  });

  test('higher property value increases the load factor', () => {
    const lowValueLoad = calculateCoverageLoadFactor('House', 200_000);
    const highValueLoad = calculateCoverageLoadFactor('House', 800_000);
    expect(highValueLoad).toBeGreaterThan(lowValueLoad);
  });
});

describe('calculateMonthlyPremium / calculateAnnualPremium', () => {
  test('STANDARD band premium equals base premium times coverage load (multiplier 1.0)', () => {
    const monthly = calculateMonthlyPremium('STANDARD', 1.0);
    expect(monthly).toBeCloseTo(25, 2);
  });

  test('HIGH RISK band premium is higher than STANDARD for the same coverage load', () => {
    const standard = calculateMonthlyPremium('STANDARD', 1.2);
    const highRisk = calculateMonthlyPremium('HIGH RISK', 1.2);
    expect(highRisk).toBeGreaterThan(standard);
  });

  test('annual premium is exactly 12x the monthly premium', () => {
    const monthly = calculateMonthlyPremium('ELEVATED', 1.3);
    const annual = calculateAnnualPremium(monthly);
    expect(annual).toBeCloseTo(monthly * 12, 2);
  });
});
