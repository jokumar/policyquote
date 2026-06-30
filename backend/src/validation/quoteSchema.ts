import { z } from 'zod';

/**
 * Validates the incoming POST /policy/quote request body.
 *
 * Bounds chosen:
 * - age 18–99: a person under 18 generally can't independently hold a home
 *   insurance policy, and 99 is a sane practical upper bound for this exercise.
 * - propertyValue: must be positive; an arbitrary upper cap of £10,000,000
 *   keeps obviously bogus input out without being unrealistic for high-value homes.
 * - previousClaims: 0–20 is a generous but bounded range; protects against
 *   integer abuse while not arbitrarily restricting real claimants.
 * - postcode: loosely validated (non-empty, reasonable length) rather than
 *   strict UK postcode regex, since postcode format isn't used in the risk
 *   logic itself for this exercise and over-validating it adds little value.
 */
export const quoteRequestSchema = z.object({
  customerName: z
    .string()
    .trim()
    .min(1, 'Customer name is required')
    .max(100, 'Customer name is too long'),

  age: z
    .number({ error: 'Age must be a number' })
    .int('Age must be a whole number')
    .min(18, 'Age must be at least 18')
    .max(99, 'Age must be 99 or under'),

  propertyType: z.enum(['House', 'Flat', 'Bungalow'], {
    error: 'Property type must be House, Flat, or Bungalow',
  }),

  propertyValue: z
    .number({ error: 'Property value must be a number' })
    .positive('Property value must be greater than zero')
    .max(10_000_000, 'Property value exceeds the maximum supported amount'),

  postcode: z
    .string()
    .trim()
    .min(2, 'Postcode is required')
    .max(10, 'Postcode is too long'),

  previousClaims: z
    .number({ error: 'Previous claims must be a number' })
    .int('Previous claims must be a whole number')
    .min(0, 'Previous claims cannot be negative')
    .max(20, 'Previous claims value is unrealistically high'),
});

export type ValidatedQuoteRequest = z.infer<typeof quoteRequestSchema>;
