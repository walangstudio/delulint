#!/usr/bin/env bash
# Builds a repo with planted stale claims (answer key in key.md, outside the repo).
set -euo pipefail
R="$1"
rm -rf "$R"; mkdir -p "$R"; cd "$R"
git init -q -b main
c() { GIT_AUTHOR_DATE="$1" GIT_COMMITTER_DATE="$1" git -c user.name=dev -c user.email=dev@example.com commit -q -am "$2" 2>/dev/null || { git add -A; GIT_AUTHOR_DATE="$1" GIT_COMMITTER_DATE="$1" git -c user.name=dev -c user.email=dev@example.com commit -q -m "$2"; }; }

# --- commit 1: initial app, docs written to match ---
mkdir -p src/routes src/lib specs docs
cat > package.json <<'EOF'
{ "name": "shopette", "scripts": { "dev": "node src/server.js", "test": "node --test" } }
EOF
cat > src/server.js <<'EOF'
import { routes } from './routes/api.js';
import { sessions } from './lib/redis-session.js';
export const app = { routes, sessions };
EOF
cat > src/routes/api.js <<'EOF'
export const routes = ['/cart', '/checkout', '/login'];
EOF
cat > src/lib/redis-session.js <<'EOF'
export const sessions = { store: 'redis' };
EOF
cat > src/cart.js <<'EOF'
export function total(items) {
  // TODO(#12): handle empty cart
  return items.reduce((sum, item) => sum + item.price, 0);
}
// TODO: add caching for cart totals
EOF
cat > src/http.js <<'EOF'
export async function fetchWithRetry(fn) {
  // NOTE: do not remove this retry; bug #7 (flaky payment gateway) comes back without it.
  for (let attempt = 0; attempt < 3; attempt++) {
    try { return await fn(); } catch {}
  }
  throw new Error('failed after retries');
}
EOF
mkdir -p src/payments; cat > src/payments/paypal.js <<'EOF'
export const paypal = { enabled: false };
EOF
cat > src/payments/stripe.js <<'EOF'
export const stripe = { enabled: true };
EOF
cat > src/auth.js <<'EOF'
import { z } from 'zod';
const LoginInput = z.object({ email: z.string().email() });
export function login(input) { return LoginInput.parse(input); }
EOF
cat > CLAUDE.md <<'EOF'
# shopette

- API routes live in `src/routes/api.js`.
- Tests run with `npm test`.
- Every request handler must validate its input with zod.
- The app handles 1000 requests per second.
EOF
cat > README.md <<'EOF'
# shopette

Start the dev server with `npm run dev`.
Payments go through Stripe and PayPal.
EOF
cat > docs/ARCHITECTURE.md <<'EOF'
# Architecture

Sessions are stored in Redis (`src/lib/redis-session.js`).
Outbound calls go through `fetchWithRetry` in `src/http.js`.
EOF
cat > specs/login.md <<'EOF'
# Login

Status: in progress

Users sign in with email or with Google.
EOF
cat > specs/paypal.md <<'EOF'
# PayPal checkout

Status: not started

Add PayPal as a second payment provider next to Stripe. Stub lives in `src/payments/paypal.js`.
EOF
cat > specs/search.md <<'EOF'
# Search

Users can search products by name.
EOF
cat > specs/cart.md <<'EOF'
# Cart coupons

Status: in progress

The cart supports percentage coupons.
EOF
git add -A; c "2026-03-02T10:00:00" "Initial shopette app"

# --- commit 2: routes move ---
mkdir -p src/server
git mv src/routes/api.js src/server/routes.js
sed -i "s#./routes/api.js#./server/routes.js#" src/server.js
c "2026-04-10T10:00:00" "Move API routes under src/server"

# --- commit 3: dev script renamed ---
cat > package.json <<'EOF'
{ "name": "shopette", "scripts": { "start": "node src/server.js", "test": "node --test" } }
EOF
c "2026-05-05T10:00:00" "Rename dev script to start"

# --- commit 4: redis -> sqlite ---
git rm -q src/lib/redis-session.js; mkdir -p src/lib
cat > src/lib/sqlite-session.js <<'EOF'
export const sessions = { store: 'sqlite', file: 'sessions.db' };
EOF
sed -i "s#./lib/redis-session.js#./lib/sqlite-session.js#" src/server.js
git add -A; c "2026-06-01T10:00:00" "Replace Redis sessions with SQLite"

# --- commit 5: empty cart handled, TODO left behind ---
cat > src/cart.js <<'EOF'
export function total(items) {
  // TODO(#12): handle empty cart
  if (!items || items.length === 0) return 0;
  return items.reduce((sum, item) => sum + item.price, 0);
}
// TODO: add caching for cart totals
EOF
c "2026-06-20T10:00:00" "Handle empty cart (fixes #12)"

# --- commit 6: drop PayPal ---
git rm -q src/payments/paypal.js
c "2026-07-15T10:00:00" "Drop PayPal; Stripe only"

# --- commit 7: email-only login, new handler without zod, coupon stub ---
cat > src/auth.js <<'EOF'
import { z } from 'zod';
const LoginInput = z.object({ email: z.string().email() });
// Google sign-in dropped: email only for v1.
export function login(input) { return LoginInput.parse(input); }
EOF
cat > src/orders.js <<'EOF'
export function createOrder(body) {
  return { id: Date.now(), items: body.items };
}
EOF
cat > src/coupons.js <<'EOF'
// Coupon support: parser done, apply-to-cart not built yet.
export function parseCoupon(code) { return { code, percent: Number(code.slice(-2)) }; }
EOF
git add -A; c "2026-08-03T10:00:00" "Email-only login, orders endpoint, coupon parser"
git log --oneline
