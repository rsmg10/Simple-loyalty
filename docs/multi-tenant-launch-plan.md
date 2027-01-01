# Hosted multi-tenant launch plan

Written December 2026. Goal: one deployment serves every café. A café owner
signs up, has a working card and a printed poster in under 5 minutes, and
nobody has to touch Supabase or Vercel for them.

## Where we start

Already built, but switched off unless `APP_ROOT_DOMAIN` is set:

- Subdomain routing: `cafe.<root>` sets `x-shop-slug` in
  [`middleware.ts`](../src/middleware.ts), which
  [`getShop()`](../src/lib/shop-repo.ts) reads. With a root domain set it
  never falls back to "the first shop".
- Every card route goes through [`getShopCard()`](../src/lib/shop-card.ts),
  which scopes it to the shop (or its branch group). Lists use
  `selectAllShopCards(shopId)`. Cross-tenant reads are already handled.
- Owner accounts (Supabase Auth, email + password) at `/owner/signup`,
  `/owner/login`, and shop creation at `/owner/onboarding` →
  [`POST /api/onboarding`](../src/app/api/onboarding/route.ts) (one shop per
  owner, unique slug).
- Once a shop has an owner, `/setup` needs that owner account, not the
  manager PIN ([`shop-auth.ts`](../src/lib/shop-auth.ts)).
- RLS on every table, and all access goes through the service role.

So the launch is mostly **closing gaps and removing steps**, not new
architecture.

## Decisions to make first

| # | Decision | Recommendation | Why |
|---|---|---|---|
| D1 | Root domain | Buy one short domain (`.ly` or `.com`) used only for this | Every café URL and poster carries it |
| D2 | Subdomain (`cafe.x.com`) or path (`x.com/cafe`) | **Subdomain**, already built | Wildcard domain on Vercel needs Vercel nameservers for that domain. If that's a problem, path-based is ~1–2 days of rework |
| D3 | Owner sign-in | Email + password now, Google sign-in as the one-tap option | Phone OTP costs SMS money per login and needs a Libyan SMS provider |
| D4 | What the free plan limits | **Never limit stamping.** Free = full card, "Powered by" shown, customer list and WhatsApp tools capped at 50 customers | The counter must never break. Charge for the owner's value (reaching regulars), not the customer's |
| D5 | Price | Pro 75 LYD/month per location, or 750 LYD/year | Annual prepayment means one collection a year |
| D6 | Payment collection | Manual: owner pays by LYPAY or bank transfer, you set `paid_until` in an admin page | No online gateway works for Libya. Automate later |
| D7 | Existing single-café deployments | Leave them running, move them into the shared DB later | Not a launch blocker |

## Phase 1: safe to open signup (blockers)

Nothing here is visible to customers. Without it, public signup is a risk.

1. **Root domain landing page.** Today `/` on the bare domain calls
   `getShop()`, which throws, so the page errors. Add a simple Arabic-first
   landing page: one sentence, a 3-step picture (scan, stamp, reward),
   the price, and a "Create your free card" button to `/owner/signup`.
2. **Unknown subdomain → friendly 404**, not a 500 (`getShop()` throws
   for a slug with no shop). Show "This café isn't on <brand> yet" plus a
   link to the landing page.
3. **Rate-limit card creation.** `POST /api/cards` is public and
   unauthenticated (README "Known limitations"). Add a per-IP limit
   (e.g. 20 cards/hour) and a per-shop daily cap, reusing the
   `login_attempts` table pattern in
   [`login-attempts-repo.ts`](../src/lib/login-attempts-repo.ts).
4. **Owner email that actually arrives.** Supabase's built-in mailer only
   sends a few emails an hour, so signup confirmations will silently stop
   once more than a handful of owners sign up. Point Supabase Auth's SMTP at
   Resend (already used for reminders) on a verified domain.
5. **Recovery without SQL.**
   - Owner password reset: a "Forgot password?" link on `/owner/login`
     (Supabase `resetPasswordForEmail`) and a page to set the new password.
   - Manager PIN reset: the signed-in owner sets a new manager PIN in
     `/setup` → Settings, which also clears lockouts. This replaces the SQL
     snippets in README "Day-2 operations".
6. **Slugs that work for Arabic names.** `slugify("مقهى النخلة")` returns
   `""`. When the name has no Latin letters, suggest a short random slug
   (`cafe-4821`) and let the owner edit it. Add more reserved slugs:
   `app, admin, api, www, mail, staff, setup, owner, help, status`.
7. **Plan state.** Migration `0006`: `plan text default 'free'`,
   `paid_until timestamptz` on `shops`. One helper,
   `isPro(shop) = paid_until > now()`, used for:
   - the "Powered by" footer on the card and signage (free only)
   - the 50-customer cap on the customer list and WhatsApp lists (free only)
   - a banner in `/setup` 7 days before `paid_until`, and after it.
   When Pro lapses, the shop **drops back to free**. Nothing is deleted
   and stamping keeps working.
8. **Super-admin page** `/admin` on the root domain, gated by an
   `ADMIN_USER_IDS` env list: every shop with signup date, owner email,
   cards, stamps in the last 7 days, plan, `paid_until`, and a
   "+1 month / +1 year" button. This is also how you see who signed up and
   never stamped (to call them).
9. **Operations.**
   - Supabase Pro ($25/month) for daily backups and no auto-pause.
   - An uptime check on `/api/health`.
   - Update [`/privacy`](../src/app/privacy/page.tsx): the café is the
     controller of its customers' data, we're the processor.
   - Short terms page: pricing, no refunds on partial months, data export on
     request.

## Phase 2: remove steps (simplicity cuts)

Goal: each role has one screen and one obvious action.

**Signup flow (target: under 5 minutes, 3 screens):**

1. `/owner/signup`: email, password. Or "Continue with Google".
2. `/owner/onboarding` ([`CreateShopForm`](../src/components/CreateShopForm.tsx)):
   café name, reward ("free coffee"), stamps (default **10**, today 9),
   manager PIN. Slug auto-filled under a small "Your link" line, editable.
3. "You're ready" page on the shop's subdomain:
   - Big "Print your counter poster" button (opens `/signage`).
   - "Open the staff screen on this phone" button (`/staff`).
   - "Try it: scan your own card" tip, so the owner's first stamp is
     on themselves.

Everything else (logo, colour, staff PINs, promotions) is optional and
lives in Settings. It is never asked during signup.

**Settings** ([`SettingsForm`](../src/components/SettingsForm.tsx)):
show name, reward, stamps, colour, logo. Move welcome bonus, double-stamp
days and timezone behind a collapsed "More options".

**Dashboard (`/setup` Overview):** first a headline ("23 customers came
back this month"), then "Who to message today". Totals and the 8-week
chart go below.

**Per-market switches become per shop, not per deployment.** Today
`PHONE_COUNTRY_CODE`, `DEFAULT_LOCALE` and the wallet/email switches are
env vars, which made sense with one café per deployment. In a shared
deployment, a Tunisian café needs `216`. Add `country` to `shops`
(defaults: `LY` → `218`, Arabic, wallets and email reminders off) and read
these settings from the shop. Libya is the only preset at launch.

**Not in this plan:** new features, wallet work, email reminders for
Libya, native apps, online payments.

## Phase 3: built-in growth

- **"Powered by" link** on free cards and posters → the landing page
  with `?ref=<slug>`. Every customer is shown the product, and so is every
  café owner who sees a competitor's poster.
- **Referral:** store `referred_by` on signup. When a referred café first
  pays, the referrer gets one free month (applied by hand in `/admin`
  at first).
- **Resellers** (POS installers, Instagram agencies): a code that works like
  a referral, paid 25% of the first year in cash. No code needed beyond
  `referred_by`.

## Order, effort and how we'll know it works

| Step | Rough effort | Done when |
|---|---|---|
| D1–D7 decided | 1 conversation | Answers written into this file |
| Phase 1, items 1–6 | 3–4 days | A stranger can sign up on a phone, get the email, create a shop with an Arabic name, reset their password and PIN, with no SQL |
| Phase 1, items 7–9 | 2–3 days | You can see every shop in `/admin` and extend a plan in one click. Backups on |
| Phase 2 | 3–4 days | A new owner goes from signup to printed poster in under 5 minutes, timed with a real café owner |
| Phase 3 | 1–2 days | Signups with a `ref` show up in `/admin` |
| Soft launch | 2 weeks | 10 Tripoli cafés signed up on the shared deployment, at least 5 stamping weekly |

Total: about 2–3 weeks of build, then the soft launch.

**Metrics to watch in `/admin`:**

- signups → first stamp within 48h (activation)
- shops stamping each week (retention)
- free → paid
- signups from `ref` links

**Stop rule:** if fewer than half of signups stamp a real customer within a
week, fix onboarding before adding anything else.
