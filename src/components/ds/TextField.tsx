import { useId } from "react";
import { cx } from "./cx";

type TextFieldProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, "id"> & {
  label: string;
  hint?: string;
  error?: string | null;
  /** Codes and PINs: monospaced, left to right. */
  mono?: boolean;
};

/** Label, input and a hint or error line (setup, staff and settings forms). */
export function TextField({ label, hint, error, mono, className, ...input }: TextFieldProps) {
  const id = useId();
  const noteId = `${id}-note`;
  return (
    <div className={cx("flex flex-col gap-2", className)}>
      <label htmlFor={id} className="text-small font-semibold text-muted">
        {label}
      </label>
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={hint || error ? noteId : undefined}
        dir={mono ? "ltr" : undefined}
        className={cx(
          "h-field rounded-md border-1.5 bg-surface px-3.5 text-lead text-ink outline-none focus:border-brand focus:shadow-field-focus",
          error ? "border-error" : "border-line",
          mono && "font-mono tracking-code",
        )}
        {...input}
      />
      {(error || hint) && (
        <span id={noteId} role={error ? "alert" : undefined} className={cx("text-note", error ? "font-semibold text-error" : "text-muted")}>
          {error ?? hint}
        </span>
      )}
    </div>
  );
}
