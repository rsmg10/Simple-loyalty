"use client";

import { useId, useState } from "react";
import { useI18n } from "@/components/I18nProvider";
import EmailReminderOptIn from "@/components/EmailReminderOptIn";
import { BottomSheet, Button, ListGroup, ListRow } from "@/components/ds";
import { PhoneField } from "./PhoneField";
import type { SavePhoneResult } from "./JoinScreen";
import type { CustomerCard } from "./types";

/**
 * Everything about the card that isn't needed at the counter: saving it to
 * the phone, the phone number, email reminders, language, the typed code for
 * staff without a camera, and privacy.
 */
export function CardOptionsSheet({
  open,
  onClose,
  cardId,
  card,
  emailRemindersEnabled,
  canSave,
  onOpenSave,
  onSavePhone,
  onRemovePhone,
}: {
  open: boolean;
  onClose: () => void;
  cardId: string;
  card: CustomerCard;
  emailRemindersEnabled: boolean;
  canSave: boolean;
  onOpenSave: () => void;
  onSavePhone: (phone: string) => Promise<SavePhoneResult>;
  onRemovePhone: () => Promise<void>;
}) {
  const { t, locale, setLocale } = useI18n();
  const rows = t.customer.rows;
  const fieldId = useId();
  const [editingPhone, setEditingPhone] = useState(false);
  const [phone, setPhone] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [showCode, setShowCode] = useState(false);

  async function savePhone(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const result = await onSavePhone(phone.trim());
    setBusy(false);
    if (result.ok) {
      setEditingPhone(false);
      setPhone("");
    } else {
      setError(t.phone[result.reason]);
    }
  }

  return (
    <BottomSheet open={open} onClose={onClose} title={t.customer.optionsTitle} closeLabel={t.ds.close}>
      <ListGroup className="bg-canvas">
        {canSave && <ListRow title={rows.save} onClick={onOpenSave} />}
        <ListRow
          title={rows.phone}
          value={card.phoneHint ? <bdi dir="ltr">{card.phoneHint}</bdi> : rows.addPhone}
          onClick={() => setEditingPhone((v) => !v)}
        />
        {editingPhone && (
          <form onSubmit={savePhone} noValidate className="flex flex-col gap-2 pb-3">
            <label htmlFor={fieldId} className="text-small font-semibold text-muted">
              {t.customer.join.phoneLabel}
            </label>
            <PhoneField id={fieldId} value={phone} onChange={setPhone} invalid={Boolean(error)} />
            {error && (
              <p role="alert" className="text-small font-semibold text-error">
                {error}
              </p>
            )}
            <p className="text-small text-muted">{t.phone.hint}</p>
            <Button type="submit" variant="dark" disabled={busy || !phone.trim()}>
              {t.phone.save}
            </Button>
            {card.phoneHint && (
              <button type="button" onClick={() => onRemovePhone().then(() => setEditingPhone(false))} className="min-h-touch text-ui font-semibold text-error">
                {t.phone.remove}
              </button>
            )}
          </form>
        )}
        <ListRow
          title={rows.language}
          value={t.common.switchLanguage}
          onClick={() => setLocale(locale === "ar" ? "en" : "ar")}
        />
        <ListRow title={rows.code} onClick={() => setShowCode((v) => !v)} />
        {showCode && (
          <div className="pb-3">
            <p className="text-small text-muted">{t.card.noCamera}</p>
            <p dir="ltr" className="select-all break-all font-mono text-small text-ink">
              {cardId}
            </p>
          </div>
        )}
        <ListRow title={rows.privacy} href="/privacy" />
      </ListGroup>
      {emailRemindersEnabled && <EmailReminderOptIn cardId={cardId} emailHint={card.emailHint} />}
    </BottomSheet>
  );
}
