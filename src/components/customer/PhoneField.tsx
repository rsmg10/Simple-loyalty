import { DEFAULT_COUNTRY_CODE } from "@/lib/phone";

/**
 * Phone number input with the country code in front, digits set in the
 * monospaced face, left to right, as people read them aloud.
 */
export function PhoneField({
  id,
  value,
  onChange,
  invalid,
  describedBy,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  invalid?: boolean;
  describedBy?: string;
}) {
  return (
    <div
      dir="ltr"
      className="flex h-button items-center gap-2.5 rounded-field border-2 border-brand bg-surface px-4 focus-within:shadow-field-focus"
    >
      <span className="font-mono font-semibold text-muted">+{DEFAULT_COUNTRY_CODE}</span>
      <input
        id={id}
        type="tel"
        inputMode="tel"
        autoComplete="tel-national"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        className="min-w-0 flex-grow border-0 bg-transparent font-mono text-phone font-semibold tracking-phone text-ink outline-none"
      />
    </div>
  );
}
