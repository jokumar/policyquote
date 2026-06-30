# PolicyQuote — Policy Risk & Premium Engine

A single-page home-insurance quoting tool. Customers enter their details and
receive an instant premium estimate with a risk-band assessment.

- **Frontend:** Angular 18 (standalone components, Signals)
- **Backend:** Node.js + TypeScript, AWS Lambda-style `handler`, Express dev wrapper
- **Validation:** Zod · **Tests:** Jest (backend) + Karma/Jasmine (frontend)

---

## Quick start (5 commands)

Run the backend and frontend in two terminals.

**Terminal 1 — backend (http://localhost:3000):**

```bash
cd backend && npm install && npm start
```

**Terminal 2 — frontend (http://localhost:4200):**

```bash
cd frontend && npm install && npm start
```

Then open **http://localhost:4200** in your browser.

> The frontend calls the backend at `http://localhost:3000`, so start the
> backend first (or just start both — the UI shows a friendly error if the
> backend isn't reachable yet).

---

## Testing

**Backend (24 tests):**

```bash
cd backend && npm test
```

**Frontend (9 tests):**

```bash
cd frontend && npm test
```

> The frontend tests use the Angular CLI's default Karma + Chrome runner, so
> a local Chrome/Chromium install is required (standard for `ng test`).

---

## API

### `POST /policy/quote`

Request body:

```json
{
  "customerName": "Jane Doe",
  "age": 35,
  "propertyType": "House",
  "propertyValue": 350000,
  "postcode": "D04 X2N1",
  "previousClaims": 0
}
```

Response:

```json
{
  "monthlyPremium": 28.13,
  "annualPremium": 337.56,
  "riskBand": "STANDARD",
  "riskScore": 0,
  "riskSummary": "This policy qualifies for our standard risk band...",
  "coverageDetails": {
    "propertyType": "House",
    "propertyValue": 350000,
    "coverageLoadFactor": 1.125
  }
}
```

There is also a `GET /health` endpoint returning `{ "status": "ok" }`.

---

## Project structure

```
backend/
  src/
    handler.ts          # AWS Lambda-compatible handler(event, context)
    server.ts           # Express wrapper for local dev (calls the same handler)
    quoteService.ts     # processQuote(): framework-agnostic core logic
    risk/               # pure scoring + premium functions
    validation/         # Zod request schema
    types/              # shared domain types (no `any`)
  tests/                # Jest unit + integration tests
  Dockerfile            # multi-stage, non-root, Fargate-ready (bonus)

frontend/
  src/app/
    app.component.*     # form + Signals UI state
    components/
      risk-band-badge/  # reusable presentational component
    services/           # HttpClient call to the backend
    models/             # typed domain models
```

---

## Risk model (summary)

| Factor          | Rule                         | Points |
| --------------- | ---------------------------- | ------ |
| Age             | under 25 or over 75          | +20    |
| Previous claims | 1–2 claims                   | +15    |
| Previous claims | 3+ claims                    | +30    |
| Property type   | Flat                         | +10    |
| Property value  | over £750,000                | +25    |

Bands: **0–25** STANDARD · **26–60** ELEVATED · **61+** HIGH RISK.
See `SOLUTION.md` for the reasoning behind the claims interpretation.

---

## Docker (bonus)

The backend ships a multi-stage, non-root, health-checked Dockerfile:

```bash
cd backend
docker build -t policyquote-backend .
docker run -p 3000:3000 policyquote-backend
```
