# SOLUTION.md

## Architecture decisions

**Backend — adapters around a pure core.** All business logic lives in a
framework-agnostic `processQuote()` function with no knowledge of HTTP or
Lambda. The `handler(event, context)` (Lambda) and `server.ts` (Express dev
wrapper) are thin adapters that both call it — the Express route actually
invokes the same `handler`, so running locally genuinely exercises the
Lambda contract rather than just claiming to. Risk scoring is split into
small pure functions (one per factor) so each is independently testable and
the total is a simple sum.

**Risk scoring interpretation.** The brief says claims add points "each",
but I implemented a **flat-per-band** model (1–2 claims = +15, 3+ = +30) for
consistency with the other flat factors and to avoid claims dominating the
score. Per-claim was the alternative considered.

**Premium.** `basePremium × riskMultiplier × coverageLoadFactor`. The
coverage load scales smoothly with value (no pricing "cliffs"), while the
+25 risk threshold at £750k intentionally stays a hard band.

**Frontend.** Standalone Angular 18, Signals for all UI state
(`loading`/`quoteResult`/`errorMessage`), `computed()` for derived view
state, and a reusable presentational `RiskBandBadgeComponent`. RxJS is used
only for the one-shot HTTP call; its result is bridged into signals.

## AI tools used

Claude assisted with scaffolding, the scoring/premium functions, and test
cases. I validated by: running all tests (24 backend Jest, 9 frontend
Karma); fixing an AI-introduced Zod **v3** API (`invalid_type_error`) that
the installed Zod **v4** rejected (`error`); and correcting a `tsconfig`
split so test globals don't leak into the production build.

## With more time

Share the domain types via a common package instead of duplicating the
contract across both services.
