# Khatm design system

The visual identity for the app. It replaces the earlier guide, which was
copied from another company's brand.

- **Canvas (source of truth for screens):** https://claude.ai/artifact/7JPKdimRpnnAFGFvagD7UZ.
  It has these pages: Win customers, Store side, Owner app, Win cafés, Design system.
- **Code (source of truth for values):** `src/design/tokens.ts`. Tailwind is
  generated from it. Product rules are in `src/config/product.ts`.
- **Local copy of the canvas files:** `docs/design/canvas/`.

Change a value in the tokens file and on the canvas "Design system" page.
Never in a component.

## Identity: Palm night

Chosen after comparing the market. Green belongs to Starbucks and Careem,
orange and yellow to delivery apps, and purple and pink to Loopy Loyalty. A
near-black olive with date gold sits where no competitor is. It also lets each
shop's own card colour lead. The options compared are kept on the canvas
"Design system" page.

- **The card is a ticket.** A near-black olive card (or the shop's own colour)
  with a faint eight-point star pattern from medina tilework, a perforated line,
  and a gold reward stub that tears off when the card is full.
- **Stamps are inked in date gold.** Each is a gold disc with a dashed inner
  ring and the shop's initial, set at a slight angle. The newest has a white
  ring and animates in.
- **The till button is gold**, so staff find it instantly.
- **"Done" is sea blue**, so it never competes with olive.
- **Arabic first.** Layouts are designed right to left. Numbers people read
  aloud (codes, phone digits) are set in a monospaced face, left to right.

## Colour roles

| Token | Value | Use |
|---|---|---|
| `brand` | #1F2A22 | Default card, main buttons |
| `brand-deep` | #141B16 | Reward screen |
| `brand-soft` | #E1E5DE | Selected rows, info chips |
| `reward` | #E0A43A | Stamps, reward stub, till button, offers |
| `reward-ink` | #241500 | Text on `reward` |
| `reward-soft` / `reward-soft-ink` | #F8ECD4 / #5C3D00 | Offer and tip banners |
| `ink` | #1A221C | Text, dark screens (staff, report) |
| `body` | #3F483F | Running text |
| `muted` | #545D52 | Secondary text |
| `subtle` | #9AA396 | Inactive, "gone quiet" |
| `canvas` | #EEEFEA | Screen background (stone) |
| `surface` | #FFFFFF | Cards, sheets, fields |
| `line` / `line-strong` | #DCDFD6 / #B9BFB2 | Borders / switch off, empty stamps |
| `night-raised` / `night-text` | #2A362D / #C5CCC2 | Panels and text on dark screens |
| `success` / `success-soft` | #1F6F86 / #DCEEF2 | Done, on |
| `error` | #B42318 | Delete, errors |

## Owner colours

These are the default theme. In Settings, an owner picks one of the presets in
`themePresets` or sets two colours of their own: **card and buttons** (`brand`)
and **stamps and rewards** (`reward`). `src/design/theme.ts` derives everything
else from those two (text on each, soft tints, a deeper shade), with contrast
checked. The root layout applies the result as CSS variables, and Tailwind's
`brand-*` and `reward-*` classes read them, so every themed screen follows the
shop. Stored per shop as `brand_color` and `accent_color`; null means the
default, so shops that never change it follow any future default.

The presets are Palm night (default), Olive grove, Medina cobalt, Sea and coral,
Indigo and date, and Wine and gold.

## Type

Readex Pro for headings and numbers. IBM Plex Sans Arabic for text. IBM Plex Mono
for codes. Until these faces are loaded, the system fallbacks in `fonts` render.

| Token | Size | Use |
|---|---|---|
| `display` | 34 | Celebrations |
| `title-1` | 28 | Screen titles |
| `title-2` | 22 | Sheet and editor titles |
| `title-3` | 17 | Shop name, row titles |
| `body-base` | 15 | Text |
| `small` | 13 | Secondary text, chips |
| `code` | 22 mono | Card codes |

## Shape, space, motion

- Radius: `sm` 10, `md` 14, `lg` 18, `xl` 24, `sheet` 30, `pill`.
- Space: 4, 8, 12, 16, 20, 24, 32. Screens use 16px side padding and 12px
  between blocks.
- Control heights: 44 minimum, 52 fields, 58 main button, 84 till button.
- Motion: stamp ink 450ms, celebration 2.2s. Everything stops under reduced motion.

## Rules

1. One main action per screen. Everything else is quieter.
2. Preview before saving: anything a customer will see is shown live while the
   owner edits it (card colour, reward, offers).
3. Arabic first.
4. Never colour alone: every state also has a word, chip or stripe.
5. The counter never breaks: plan limits touch the owner's tools, never stamping.
