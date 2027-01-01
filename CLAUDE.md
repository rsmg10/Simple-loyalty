# Simple Loyalty (working name: Khatm)

Digital stamp cards for cafés and small shops. Next.js App Router + Supabase.
Arabic first (RTL), English as a toggle.

## Nothing is hardcoded: every decision has one home

| Decision | Lives in | Never |
|---|---|---|
| Colours, fonts, type sizes, radii, spacing, shadows, motion timings, the owner theme presets | `src/design/tokens.ts` (theme building: `src/design/theme.ts`) | A `#hex`, `rgb()` or `hsl()` in any other file. `src/design/no-hardcoded-design.test.ts` fails if one appears. |
| Tailwind theme | Generated from the tokens in `tailwind.config.ts` | Adding values directly to the Tailwind config |
| Product rules: stamp defaults and limits, undo window, "gone quiet" days, plan limits, prices | `src/config/product.ts` | Repeating one of these numbers in a route, screen or lib file |
| Words the user reads, in Arabic and English | `src/lib/i18n/messages.ts` | Literal UI text in a component |
| Per-shop settings (reward, stamps, promotions, theme colours) | The `shops` table, edited from the owner app | Defaults other than the ones in `product.ts` |
| Shared components from the canvas (Ticket, InkStamp, Button…) | `src/components/ds/` (gallery at `/dev/components`) | Rebuilding a canvas control inside a screen |
| Shared class strings for older controls | `src/components/ui.ts` | Copy-pasting long class lists across screens |

To change the look: edit `src/design/tokens.ts`, then mirror the change on the
"Design system" page of the Design canvas (link in `design.md`).
To change a rule: edit `src/config/product.ts` only.

## Design

- Source of truth for the redesign: the Design canvas in `design.md`. Local copy of
  its files: `docs/design/canvas/`.
- Principles: one main action per screen; preview anything the customer will see
  while the owner edits it; touch targets at least 44px; never colour alone
  (always a word, chip or stripe too); every animation stops under reduced motion.
- Old token names (`primary`, `hairline`, `surface-*`…) are aliases that point at
  the new roles. Use the new names (`brand`, `line`, `surface`…) in new code and
  remove an alias when its last use is gone.

## Checks

- `npm test` runs the unit tests, including the no-hardcoded-design guard.
- `npx tsc --noEmit -p .` type-checks.
- Lib files under `src/lib` import with relative paths (`../config/product`);
  the test runner has no `@/` alias.
