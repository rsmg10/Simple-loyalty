"use client";

import { useId, useState } from "react";
import { useI18n } from "@/components/I18nProvider";
import { Badge, Button, InkStampGrid, Ticket, TicketRow, shopInitial } from "@/components/ds";
import { motion } from "@/design/tokens";
import { LanguageButton, ShopHeader } from "./ShopHeader";
import { PhoneField } from "./PhoneField";
import type { CustomerCard, CustomerShop } from "./types";

export type SavePhoneResult = { ok: true } | { ok: false; reason: "invalid" | "taken" | "failed" };

/**
 * First visit (Main artboard): the new card with its welcome stamps inking
 * in, then the phone number, so the card can be found again.
 */
export function JoinScreen({
  shop,
  card,
  onSavePhone,
  onLater,
}: {
  shop: CustomerShop;
  card: CustomerCard;
  onSavePhone: (phone: string) => Promise<SavePhoneResult>;
  onLater: () => void;
}) {
  const { t } = useI18n();
  const j = t.customer.join;
  const reward = shop.rewardName ?? t.defaults.reward;
  const fieldId = useId();
  const errorId = useId();
  const [phone, setPhone] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!phone.trim()) {
      setError(t.phone.invalid);
      return;
    }
    setSaving(true);
    setError(null);
    const result = await onSavePhone(phone.trim());
    setSaving(false);
    if (!result.ok) setError(t.phone[result.reason]);
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-phone flex-col overflow-hidden bg-canvas text-ink">
      <ShopHeader name={shop.name} logoUrl={shop.logoUrl} trailing={<LanguageButton />} className="px-5 pt-14" />

      <Ticket
        size="join"
        perforated
        patternTicks
        className="mx-6.5 mt-5.5 motion-safe:animate-ticket-in"
        style={{ rotate: `${motion.joinTicketTiltDeg}deg` }}
        stub={
          <>
            <span>
              <b className="font-display">{reward}</b>
              {j.rewardAtSuffix(card.stampsRequired)}
            </span>
            <span dir="ltr" className="font-display font-bold">
              {card.stampsEarned} / {card.stampsRequired}
            </span>
          </>
        }
      >
        <TicketRow className="flex items-center justify-between">
          <span className="text-note font-semibold opacity-85">{j.newCard}</span>
          {card.stampsEarned > 0 && <Badge tone="reward">{j.welcomeBadge(card.stampsEarned)}</Badge>}
        </TicketRow>
        <InkStampGrid
          total={card.stampsRequired}
          have={card.stampsEarned}
          initial={shopInitial(shop.name)}
          gap="ms"
          stagger={{ delayMs: motion.joinStampDelayMs, stepMs: motion.joinStampStaggerMs }}
          label={t.ds.stampsOf(card.stampsEarned, card.stampsRequired)}
        />
      </Ticket>

      <div className="flex flex-col gap-1.5 px-5.5 pt-6.5">
        <h2 className="text-balance font-display text-title-xl font-bold">{j.title(card.stampsEarned)}</h2>
        <p className="text-body-base text-muted">{j.body}</p>
      </div>

      <form onSubmit={submit} noValidate className="flex flex-col gap-2.5 px-5.5 pt-4">
        <label htmlFor={fieldId} className="text-small font-semibold text-muted">
          {j.phoneLabel}
        </label>
        <PhoneField id={fieldId} value={phone} onChange={setPhone} invalid={Boolean(error)} describedBy={error ? errorId : undefined} />
        {error && (
          <p id={errorId} role="alert" className="text-small font-semibold text-error">
            {error}
          </p>
        )}
        <Button type="submit" variant="dark" size="xl" disabled={saving}>
          {j.save}
        </Button>
      </form>

      <div className="mt-auto flex items-center justify-between gap-2 px-5.5 pb-6.5 pt-4">
        <button type="button" onClick={onLater} className="flex h-touch items-center text-ui font-medium text-muted">
          {j.later}
        </button>
      </div>
    </main>
  );
}
