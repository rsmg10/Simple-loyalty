# Redesign: backend work the designs need

Written January 2027, after phases 0–3 of the redesign (branch
`design/redesign-implementation`). The screens now match the Design canvas
(link in [`design.md`](../design.md)), but some of what the canvas shows has
no data or backend yet. Those parts are hidden or shown as "coming soon".
This is the list of that work, with estimates. **Plan only: nothing here is
built.**

## How to read the estimates

- Days are one developer's working days, including tests and the screen
  wiring. The screens themselves already exist (hidden or disabled) unless
  the item says otherwise.
- Estimates assume the current stack: Next.js route handlers and Supabase
  Postgres, with a migration in `supabase/migrations/`.
- **Open decision:** the backend may move to a .NET API on the owner's VPS.
  If it does, that rewrite comes first (about 15–20 days for today's 26
  routes, owner login and the migrations). Each item below then costs about
  the same in .NET, because the work is mostly data design and rules, not
  framework code.
- Size: **S** up to 2 days, **M** 3–5 days, **L** 6–10 days, **XL** more
  than 10 days.

## Summary

| # | Feature | Size | Days | Depends on |
|---|---|---|---|---|
| 1 | Short card code and last-4-digit lookup | M | 3 | — |
| 2 | Staff names and daily numbers at the till | S | 2 | — |
| 3 | Visits, last visit and daily stats | M | 3 | — |
| 4 | Invite a friend | L | 6 | 1 |
| 5 | Birthday offer | M | 4 | 9 |
| 6 | Surprise stamp | S | 2 | 9 |
| 7 | Customer notes | S | 1 | — |
| 8 | Week streak ("3 visits this week") | S | 2 | 3 |
| 9 | Offer templates and schedules | L | 8 | — |
| 10 | All-cards hub with a WhatsApp login code | XL | 12 | 1 |
| 11 | WhatsApp campaigns ("come back to us") | L | 7 | 3, 10 (sender) |
| 12 | Monthly report | M | 5 | 3 |
| 13 | Plans and billing | L | 8 | — |
| 14 | NFC card reading | M | 5 | 1 |
| 15 | Live Apple Wallet updates | L | 6 | — |
| 16 | Wallet pass and home-screen icon in the shop's look | S | 2 | — |
| 17 | Story image to share a reward | M | 3 | 4 (optional) |
| 18 | Logo during setup | S | 1 | — |
| | **Total** | | **≈ 80** | |

A sensible order is in [Suggested order](#suggested-order) at the end.

## The features

### 1. Short card code and last-4-digit lookup — M, 3 days

**Designs:** Card (code panel "482 917"), Reward stub, Pass, StaffScan and
Till ("last 4 digits of the phone").
**Today:** cards are found by UUID (QR) or by the full phone number. The card
page shows the masked phone where the code should be.

- Add a 6-digit `short_code` to `cards`, unique per shop group, made at
  creation and backfilled for existing cards.
- Lookup API: accept a short code, or the last 4 digits of the phone. Four
  digits can match several customers, so return up to 5 matches (masked
  phone, stamps, last visit) and let staff pick one.
- Rate-limit lookups per staff session, the same way PIN attempts are
  limited, so the 4-digit search can't be used to list customers.
- Screens: show the code on the card, reward stub and pass. Add a pick-one
  list to the till when several cards match.

### 2. Staff names and daily numbers at the till — S, 2 days

**Designs:** StaffScan and Till header (staff name, "switch"), Till header
("today: 46 stamps · 5 rewards"), Staff list (stamps today per person).
**Today:** the staff session only says whether it's staff or the manager.

- `POST /api/staff/session` and a new `GET /api/staff/me` return the staff
  member's name.
- `GET /api/staff/today`: the shop's stamps and rewards today, in the shop's
  time zone, for the till.
- Owner staff list: add each member's stamps today and last stamp time.
- "Switch" on the till ends the session and returns to the PIN screen.

### 3. Visits, last visit and daily stats — M, 3 days

**Designs:** StaffStamp ("visit 14 · last visit 2 days ago", "regular"
badge), Till info row, OwnerToday tiles ("stamps today", "new customers
today", "rewards today"), Customers filter "regulars".
**Today:** visits exist in the customer detail. Owner stats are all-time
totals plus weekly trends.

- Put visits and last visit in the card JSON the till receives (staff-safe:
  no phone number).
- A `regular` rule in `src/config/product.ts` (for example 5+ visits in 60
  days) and the "regulars" filter.
- `GET /api/shop/today`: stamps, new cards and rewards today, in the shop's
  time zone. Move the Today tiles from weekly to daily.

### 4. Invite a friend — L, 6 days

**Designs:** Card (invite row), Invite screen, Main (banner "Salem invited
you"), Offers (invite offer and its count), CustomerDetail ("friends
invited"), Till ("came through an invite").

- `invites` table: inviter card, invite code, the card it created, reward
  state. The link is `/?invite=<code>`.
- Rule: both get a stamp when the new customer's **first real stamp** is
  added (not on sign-up), once per new customer. Shop setting to turn it on
  and off, in the offers data (see 9).
- Abuse limits: a cap on rewarded invites per card per month, and no reward
  when both cards share a phone number.
- Screens: turn on the invite row, the Invite screen and the Main banner.
  Show invite counts in Offers and the customer detail.

### 5. Birthday offer — M, 4 days

**Designs:** Surprise screen (birthday prompt), StaffStamp (birthday banner
and "serve birthday drink"), CustomerDetail ("birthday 14 March"),
OwnerToday ("birthday tomorrow").

- Store day and month only (no year) on the card, with the customer's
  consent, set from the card's options.
- Rule: one birthday reward per card per year, usable from a few days
  before to a few days after. The window goes in `product.ts`.
- Till: a banner and a separate "serve birthday drink" action, logged and
  undoable like a reward.
- Owner: "birthday coming up" in the Today list and the customer detail.

### 6. Surprise stamp — S, 2 days

**Designs:** Surprise screen, Offers ("1 visit in 20 gets an extra stamp").

- Shop setting: on or off, and the odds. Decided on the server inside the
  stamp transaction, recorded as a bonus on the stamp event so undo removes
  it too.
- Card page: show the surprise animation when the last stamp event had one.

### 7. Customer notes — S, 1 day

**Designs:** CustomerDetail ("add a note").

- A `note` column on `cards` (short text), owner-only, never sent to the
  customer or staff. PATCH on the existing card route.

### 8. Week streak — S, 2 days

**Designs:** Card ("this week: a third visit before Friday = extra stamp",
seven day dots).

- Rule in `product.ts`: N visits in a calendar week give a bonus stamp,
  given inside the stamp transaction like the surprise.
- Card JSON: visit days this week, for the dots. Needs visit dates from 3.

### 9. Offer templates and schedules — L, 8 days

**Designs:** Offers (list and "new offer"), OfferNew (templates), OfferEdit
(multiplier ×2/×3, hours, duration, "tell customers on WhatsApp").
**Today:** two fixed settings on the shop: `welcome_bonus` and
`double_stamp_weekdays`.

- `offers` table: type (welcome, multiplier, invite, birthday, surprise,
  streak), settings as JSON, active flag, start and end dates, weekdays, and
  hours in the shop's time zone.
- Move the two existing settings into offers with a migration. Keep reading
  the old columns until every shop has been moved.
- One function decides the bonus for a stamp from the active offers, used
  inside the stamp transaction, with tests for overlaps (for example double
  day plus surprise).
- Screens: the "new offer" button and templates, multiplier and hours in the
  editor, and the quiet-days tip once 3 gives per-day numbers.

### 10. All-cards hub with a WhatsApp login code — XL, 12 days

**Designs:** Hub ("my cards" across shops), Card header ("my cards · 3"),
Save ("one icon holds all your cards"), Pass (home-screen menu of shops).

- A customer identity across shops, keyed on the verified phone number.
  This is new: today a card belongs to one shop and lives in the browser.
- Login by a one-time code sent on WhatsApp. This needs a WhatsApp Business
  API account and message templates, which is an outside dependency with
  approval lead time. Codes expire quickly and attempts are limited.
- A root-domain hub page that lists the phone's cards in every shop and
  links to each one. Privacy: a shop still sees only its own customers.
- One home-screen icon for the hub instead of one per card.
- The biggest item, and the one with outside risk (WhatsApp approval, code
  costs per message).

### 11. WhatsApp campaigns — L, 7 days

**Designs:** Campaign screen, OwnerToday ("come back to us" campaign).
**Today:** owners message customers one by one with wa.me links and can copy
all numbers for a broadcast.

- Pick an audience (gone quiet, reward waiting, near a reward), write or pick
  a message, and see the count.
- Sending options: (a) keep wa.me, one tap per customer, free and no
  approval; (b) send through the WhatsApp Business API from 10, which is
  faster but costs per message and needs approved templates and opt-in.
  Start with (a).
- Keep a record of campaigns and who came back afterwards (this feeds 12).

### 12. Monthly report — M, 5 days

**Designs:** Report screen, OwnerToday banner ("December report: about
1,150 LYD in extra sales").

- A monthly summary: returning customers, return rate compared with the
  month before, rewards, busiest and quietest days, top staff.
- "Extra sales" needs a price per visit from the owner (a new shop setting)
  times the extra visits. Show it as an estimate.
- Worked out on request and cached per month. It could also be sent on
  WhatsApp (via 10 or 11) on the first of the month.
- Brings back a trend chart, which phase 3 removed from the old owner tabs.

### 13. Plans and billing — L, 8 days

**Designs:** Settings ("free plan · 38 of 50 customers", "Pro · 75 LYD a
month", "how do I pay?"), OwnerToday plan chip.
**Today:** plan limits and the price are in `product.ts`; nothing enforces or
collects them.

- Plan on the shop, and a customer count against the free limit. Rule from
  `design.md`: limits touch the owner's tools (seeing and messaging
  customers), never stamping.
- Payment in Libya: card payment gateways are limited, so start with manual
  payment (bank transfer or a local wallet), with a receipt uploaded and
  approved by an admin. Add an online gateway later.
- An admin page to mark shops as paid, with renewal reminders.
- Earlier decision: billing was put on hold until after the pilot. Check it's
  wanted before starting.

### 14. NFC card reading — M, 5 days

**Designs:** StaffScan and Till NFC key, PrintKit (NFC stickers), SetupReady
(NFC stickers).
**Earlier decision:** QR is the main method; NFC only if cafés report regulars
without smartphones.

- Two uses: (a) a table sticker that opens the shop's join page (plain NDEF
  URL, no backend); (b) keyring tags for customers without phones, linked to
  a card and read at the till.
- (b) needs Web NFC, which works only in Chrome on Android. So the till's NFC
  key only works on Android phones, not iPhones or most tablets.
- Backend: an `nfc_tags` table linking tag IDs to cards, and lookup by tag.

### 15. Live Apple Wallet updates — L, 6 days

**Designs:** Pass, Save ("shows on the lock screen near the café").
**Today:** the Apple pass is generated once. It doesn't change when stamps
are added. Wallet passes are off for Libya.

- Apple's pass web service: register and unregister devices, list updated
  passes, serve the latest pass. Send push updates over APNs after each stamp.
- Needs an Apple Developer account, a pass type certificate and APNs keys.
- Location on the pass (lock screen near the café) needs the shop's
  coordinates, a new shop setting.
- Google Wallet already updates objects through its API. Add an update call
  after each stamp.
- Only worth doing if wallet passes are turned on for a market.

### 16. Wallet pass and home-screen icon in the shop's look — S, 2 days

**Designs:** Pass (the pass and the home-screen icon).

- Wallet passes use the shop's theme colours (`buildTheme`) instead of the
  fixed default. The pass also shows the short code from 1 when it exists.
- The per-card manifest gets an icon drawn from the shop's initial or logo
  on its colour, made by an image route instead of the fixed PNGs.

### 17. Story image to share a reward — M, 3 days

**Designs:** Reward screen ("share your joy" story card, "share to story",
"save image only").

- An image route (next/og) that draws the story card in the shop's colours,
  with the shop name and an invite link (from 4) when invites are on.
- Share through the Web Share API with the image file, or download it.

### 18. Logo during setup — S, 1 day

**Designs:** SetupBrand (logo picker).
**Today:** setup says to add the logo later, because the shop doesn't exist
until step 4 and the logo API needs it.

- Keep the resized image in memory and upload it on `/setup/welcome`, after
  the shop exists. It's too big for the URL hash, so send it through a
  short-lived upload token from `/api/onboarding`.

## Also decided in the redesign

- **Story sharing, streaks, invites, birthday and the surprise stamp** are
  hidden or shown as "coming soon" until their items above are built.
- **The till's action list** shows this session's actions only. A shared
  shop-wide feed for staff would come with 2.
- **The owner's recent activity** (Shop tab) keeps the old all-actions list,
  because the canvas has no equivalent.

## Suggested order

1. **1, 2, 3, 7, 16, 18** (about 12 days). Small items that make the till and
   owner screens match the designs fully, and that other items depend on.
2. **9, then 4, 6, 8, 5** (about 22 days). The offers model first, then each
   offer on top of it.
3. **12, 11** (about 12 days). The report and campaigns, once there's daily
   data and the offers model.
4. **13** (about 8 days), when billing is approved.
5. **10, 15, 14, 17** (about 26 days), as the market needs them. 10 and 15
   depend on outside accounts (WhatsApp Business API, Apple Developer), so
   start those applications early.
