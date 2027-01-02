import Link from "next/link";
import { Icon } from "./icons";
import { cx } from "./cx";

type ProgressStepsProps = {
  /** 1-based current step. */
  step: number;
  total: number;
  /** "Step 3 of 5". */
  label: string;
  /** Back link (or button) above the bars. */
  back?: { href: string; label: string } | { onClick: () => void; label: string };
  /** Shown opposite the step count when there is no back control. */
  aside?: string;
  className?: string;
};

/** Setup progress: back link, "Step n of N", and one bar per step. */
export function ProgressSteps({ step, total, label, back, aside, className }: ProgressStepsProps) {
  const backBody = back && (
    <>
      <Icon name="chevronBack" strokeWidth={2.2} className="size-4" />
      {back.label}
    </>
  );
  return (
    <div className={cx("flex flex-col gap-2.5", className)}>
      <div className="flex items-center justify-between text-small font-semibold text-muted">
        {back && "href" in back ? (
          <Link href={back.href} className="flex min-h-touch items-center gap-1 text-muted no-underline">
            {backBody}
          </Link>
        ) : back ? (
          <button type="button" onClick={back.onClick} className="flex min-h-touch items-center gap-1 text-muted">
            {backBody}
          </button>
        ) : (
          <span className="flex min-h-touch items-center">{label}</span>
        )}
        <span>{back ? label : aside}</span>
      </div>
      <div
        role="progressbar"
        aria-valuemin={1}
        aria-valuemax={total}
        aria-valuenow={step}
        aria-valuetext={label}
        className="grid gap-1.5"
        style={{ gridTemplateColumns: `repeat(${total}, minmax(0, 1fr))` }}
      >
        {Array.from({ length: total }, (_, i) => (
          <span key={i} className={cx("block h-progress rounded-bar", i < step ? "bg-brand" : "bg-line")} />
        ))}
      </div>
    </div>
  );
}
