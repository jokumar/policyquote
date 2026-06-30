import express, { Request, Response } from 'express';
import cors from 'cors';
import { handler } from './handler';
import type { LambdaEvent, LambdaContext } from './types/policy';

/**
 * Local development server. This is a thin adapter, same philosophy as
 * handler.ts: it does not duplicate any business logic. It converts the
 * incoming Express request into a Lambda-shaped event, calls the *exact
 * same* handler() function that would run in AWS Lambda, then writes the
 * Lambda-shaped response back out over Express.
 *
 * This proves the Lambda-compatibility requirement rather than just
 * asserting it: running `npm start` locally genuinely exercises the same
 * handler(event, context) signature the brief asks for.
 */

const app = express();
const PORT = process.env.PORT ?? 3000;

app.use(cors());
app.use(express.json());

app.get('/health', (_req: Request, res: Response) => {
  res.status(200).json({ status: 'ok' });
});

app.post('/policy/quote', async (req: Request, res: Response) => {
  const event: LambdaEvent = {
    body: JSON.stringify(req.body),
    httpMethod: 'POST',
    path: '/policy/quote',
    headers: req.headers as Record<string, string>,
  };
  const context: LambdaContext = { functionName: 'policy-quote-local' };

  const result = await handler(event, context);

  res.status(result.statusCode);
  Object.entries(result.headers).forEach(([key, value]) => {
    if (key.toLowerCase() !== 'content-type') res.setHeader(key, value);
  });
  res.type('application/json').send(result.body);
});

app.listen(PORT, () => {
  console.log(`PolicyQuote backend listening on http://localhost:${PORT}`);
  console.log(`POST http://localhost:${PORT}/policy/quote`);
});
