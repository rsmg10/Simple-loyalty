-- A shop's theme is two colours: brand_color (card, main buttons; since 0005)
-- and accent_color (stamps, reward stub, till button). Null means the default
-- theme (the first preset in src/design/tokens.ts). Everything else a screen
-- needs is derived from these two in src/design/theme.ts.
alter table shops add column if not exists accent_color text; -- #rrggbb, null = default
