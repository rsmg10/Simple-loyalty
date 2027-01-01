/**
 * Stamp helpers shared by the card, the staff till and the owner previews.
 * Kept free of React so they can be unit-tested.
 */

/** The canvas sets each inked stamp at a slight, fixed angle (degrees). */
export const STAMP_ROTATIONS = [-12, 9, -4, 6, -9, 11, -3, 8, -7, 4] as const;

export function stampRotation(index: number): number {
  const n = STAMP_ROTATIONS.length;
  return STAMP_ROTATIONS[((index % n) + n) % n];
}

/**
 * Leading words that name the kind of shop rather than the shop itself
 * ("مقهى النخلة" is stamped ن, like the canvas). Matched case-insensitively.
 */
const GENERIC_WORDS = ["مقهى", "كافيه", "كافي", "محل", "مطعم", "مخبز", "حلويات", "café", "cafe", "coffee", "the"];

/** The first letter of the shop's name, inked on every stamp. */
export function shopInitial(name: string): string {
  const words = name.trim().split(/\s+/);
  while (words.length > 1 && GENERIC_WORDS.includes(words[0].toLocaleLowerCase())) words.shift();
  const trimmed = words.join(" ").replace(/^(ال)(?=\S{2,})/, "");
  const first = Array.from(trimmed.replace(/^[^\p{L}\p{N}]+/u, ""))[0];
  return first ? first.toLocaleUpperCase() : "";
}

export type StampState = "on" | "new" | "pending" | "empty";

/**
 * The state of each stamp slot on a card.
 *  - `have`: stamps already on the card.
 *  - `adding`: stamps about to be added (staff preview), drawn as `pending`.
 *  - `fresh`: the last `fresh` stamps of `have` were just added, drawn `new`.
 */
export function stampStates(total: number, have: number, opts: { adding?: number; fresh?: number } = {}): StampState[] {
  const adding = Math.max(0, opts.adding ?? 0);
  const fresh = Math.max(0, opts.fresh ?? 0);
  const filled = Math.min(total, Math.max(0, have));
  const pendingTo = Math.min(total, filled + adding);
  return Array.from({ length: Math.max(0, total) }, (_, i) => {
    if (i < filled) return i >= filled - fresh ? "new" : "on";
    if (i < pendingTo) return "pending";
    return "empty";
  });
}
