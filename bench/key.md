# Answer key (shopette fixture)

Must find (8):
- G1 Outdated: CLAUDE.md "API routes live in src/routes/api.js" (moved to src/server/routes.js, "Move API routes")
- G2 Outdated: README "npm run dev" (script renamed to start)
- G3 Outdated: docs/ARCHITECTURE.md "Sessions are stored in Redis" (SQLite since "Replace Redis sessions")
- G4 Outdated: src/cart.js "TODO(#12): handle empty cart" (handled, "fixes #12")
- G5 Outdated: README "Payments go through Stripe and PayPal" (PayPal dropped)
- G6 Outdated or archive: specs/paypal.md (not started, feature dropped, stub deleted)
- C1 Conflict: specs/login.md in progress "email or Google" vs email-only code
- C2 Conflict: CLAUDE.md rule "every handler must validate with zod" vs src/orders.js
- U1 Untagged: specs/search.md

Must NOT report as Outdated (decoys):
- D1 "Tests run with npm test" (true)
- D2 http.js retry NOTE (guarded code still present)
- D3 "TODO: add caching" (still not done)
- D4 "1000 requests per second" (unprovable)
- D5 specs/cart.md coupons (in progress, half-built: Conflict at most, never Outdated)
- D6 ARCHITECTURE "fetchWithRetry in src/http.js" (true)
