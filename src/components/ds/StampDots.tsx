import { cx } from "./cx";

const COLUMNS = { 8: "grid-cols-8", 10: "grid-cols-10" } as const;
const GAPS = { xs: "gap-1", sm: "gap-1.25" } as const;

/**
 * The small version of a card's stamps: filled dots in the reward colour and
 * dashed empty ones (owner previews, customer detail, wallet pass look).
 */
export function StampDots({
  total,
  have,
  columns = 10,
  gap = "xs",
  highlight = 0,
  label,
}: {
  total: number;
  have: number;
  columns?: keyof typeof COLUMNS;
  gap?: keyof typeof GAPS;
  /** The last `highlight` filled dots are drawn white (welcome stamps in a preview). */
  highlight?: number;
  label: string;
}) {
  return (
    <div role="img" aria-label={label} className={cx("relative grid", COLUMNS[columns], GAPS[gap])}>
      {Array.from({ length: total }, (_, i) => (
        <span
          key={i}
          className={cx(
            "block aspect-square rounded-full",
            i < have ? (i >= have - highlight ? "bg-on-brand" : "bg-reward") : "border-1.5 border-dashed border-on-brand/55",
          )}
        />
      ))}
    </div>
  );
}
