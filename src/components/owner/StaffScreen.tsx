"use client";

import { useState } from "react";
import { useI18n } from "@/components/I18nProvider";
import { BottomSheet, Button, TextField, Toggle, cx, focusRing, shopInitial } from "@/components/ds";
import { randomPin } from "@/lib/owner-offers";
import type { StaffMember } from "@/lib/staff-repo";
import { OwnerScreen, SubHeader } from "./parts";

const NEW_PIN_LENGTH = 4;

export type StaffScreenProps = {
  shopName: string;
  staff: StaffMember[];
  busy: boolean;
  /** Resolves to an error message, or null when added. */
  onAdd: (name: string, pin: string) => Promise<string | null>;
  onSetActive: (member: StaffMember, active: boolean) => void;
  onBack: () => void;
};

/** Staff (Staff artboard): each person's own PIN, pause to turn it off, and what each role can do. */
export function StaffScreen(p: StaffScreenProps) {
  const { t } = useI18n();
  const s = t.ownerApp.staff;
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState("");
  const [pin, setPin] = useState(() => randomPin(NEW_PIN_LENGTH));
  const [error, setError] = useState<string | null>(null);

  function open() {
    setName("");
    setPin(randomPin(NEW_PIN_LENGTH));
    setError(null);
    setAdding(true);
  }

  async function add() {
    const trimmed = name.trim();
    const problem = await p.onAdd(trimmed, pin);
    if (problem) return setError(problem);
    setAdding(false);
    // WhatsApp opens with the message ready; the owner picks who gets it.
    window.open(`https://wa.me/?text=${encodeURIComponent(s.pinMessage(p.shopName, trimmed, pin))}`, "_blank", "noreferrer");
  }

  const avatar = "grid size-avatar flex-none place-items-center rounded-full font-bold";

  return (
    <OwnerScreen className="pb-5">
      <SubHeader
        title={s.title}
        onBack={p.onBack}
        backLabel={t.ds.back}
        aside={
          <button type="button" onClick={open} className={cx("flex h-touch items-center rounded-md bg-brand px-3.5 text-ui font-semibold text-on-brand", focusRing)}>
            + {s.add}
          </button>
        }
      />

      <div className="flex flex-col rounded-panel bg-surface px-3.5">
        <div className="flex min-h-18 items-center gap-3">
          <span aria-hidden="true" className={cx(avatar, "bg-brand text-on-brand")}>
            {shopInitial(s.you)}
          </span>
          <div className="flex min-w-0 flex-grow flex-col">
            <span className="flex items-center gap-1.5">
              <b className="text-body-base">{s.you}</b>
              <span className="rounded-pill bg-canvas px-2 text-micro font-bold text-muted">{s.manager}</span>
            </span>
            <span className="text-note text-muted">{s.managerMeta}</span>
          </div>
        </div>
        {p.staff.map((m) => (
          <div key={m.id} className="flex min-h-18 items-center gap-3 border-t border-canvas">
            <span aria-hidden="true" className={cx(avatar, m.active ? "bg-reward-soft text-reward-soft-ink" : "bg-canvas text-muted")}>
              {shopInitial(m.name)}
            </span>
            <div className={cx("flex min-w-0 flex-grow flex-col", !m.active && "opacity-55")}>
              <span className="flex items-center gap-1.5">
                <b className="truncate text-body-base">{m.name}</b>
                <span className="rounded-pill bg-canvas px-2 text-micro font-bold text-muted">{m.active ? s.staffRole : s.paused}</span>
              </span>
              <span className="text-note text-muted">{m.active ? s.activeMeta : s.pausedMeta}</span>
            </div>
            <Toggle checked={m.active} disabled={p.busy} onChange={(on) => p.onSetActive(m, on)} label={m.active ? t.staffMgmt.turnOff : t.staffMgmt.turnOn} />
          </div>
        ))}
      </div>
      <span className="px-1 text-note text-muted">{s.note}</span>

      <section className="flex flex-col gap-2 rounded-panel bg-surface p-3.5">
        <h2 className="text-body-base font-semibold">{s.permsTitle}</h2>
        <table className="w-full text-small">
          <thead>
            <tr>
              <th className="w-3/5" />
              <th className="pb-1 text-center font-bold">{s.staffRole}</th>
              <th className="pb-1 text-center font-bold">{s.manager}</th>
            </tr>
          </thead>
          <tbody>
            {s.perms.map((label, i) => (
              <tr key={label}>
                <td className="py-1 text-body">{label}</td>
                <td className={cx("text-center font-bold", s.staffCan[i] ? "text-success" : "text-subtle")}>{s.staffCan[i] ? "✓" : "—"}</td>
                <td className="text-center font-bold text-success">✓</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <BottomSheet open={adding} onClose={() => setAdding(false)} title={s.newTitle} closeLabel={t.ds.close}>
        <TextField label={t.staffMgmt.name} value={name} onChange={(e) => setName(e.target.value)} autoFocus error={error} />
        <div className="flex items-center gap-2.5 rounded-md bg-canvas p-3">
          <span className="flex-grow text-small">
            {s.pin}:{" "}
            <b dir="ltr" className="font-mono text-button-lg tracking-code">
              {pin}
            </b>
          </span>
          <button type="button" onClick={() => setPin(randomPin(NEW_PIN_LENGTH))} className="min-h-touch text-note font-semibold text-brand">
            {s.anotherPin}
          </button>
        </div>
        <Button variant="whatsapp" className="h-button-md" disabled={p.busy || !name.trim()} onClick={add}>
          {s.addSend}
        </Button>
        <button type="button" onClick={() => setAdding(false)} className="min-h-touch text-ui text-muted">
          {s.cancel}
        </button>
      </BottomSheet>
    </OwnerScreen>
  );
}
