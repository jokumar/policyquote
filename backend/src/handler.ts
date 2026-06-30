import { processQuote, QuoteValidationError } from './quoteService';
import type { LambdaEvent, LambdaContext, LambdaResponse } from './types/policy';

/**
 * AWS Lambda-compatible handler for POST /policy/quote.
 *
 * Note this function does NOT contain any business logic itself — it only
 * adapts a Lambda event into a plain object, delegates to processQuote(),
 * and adapts the result back into a Lambda-shaped HTTP response. This is
 * what allows the exact same logic to run identically behind API Gateway
 * in AWS and behind a local Express server (see server.ts) without
 * duplicating or diverging behaviour between the two.
 */
export async function handler(event: LambdaEvent, _context: LambdaContext): Promise<LambdaResponse> {
  const headers = {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
  };

  let rawBody: unknown;
  try {
    rawBody = event.body ? JSON.parse(event.body) : {};
  } catch {
    return {
      statusCode: 400,
      headers,
      body: JSON.stringify({ error: 'Request body must be valid JSON' }),
    };
  }

  try {
    const result = processQuote(rawBody);
    return {
      statusCode: 200,
      headers,
      body: JSON.stringify(result),
    };
  } catch (error) {
    if (error instanceof QuoteValidationError) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ error: 'Validation failed', issues: error.issues }),
      };
    }

    // Unexpected error — log for diagnostics, don't leak internals to the client.
    console.error('Unexpected error processing quote:', error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: 'Internal server error' }),
    };
  }
}
