"use client";

import { useState } from "react";
import { useI18n } from "@/components/I18nProvider";
import { BottomSheet, Button, ListGroup, ListRow, TextField } from "@/components/ds";
import { OwnerScreen, PageTitle } from "./parts";

export type MoreProps = {
  shopName: string;
  saving: boolean;
  error: string | null;
  onSaveName: (name: string) => Promise<boolean>;
  onSavePin: (pin: string) => Promise<boolean>;
  /** Sign out, for owners with an account. */
  footer?: React.ReactNode;
};

/** More (Settings artboard): shop name, manager PIN, language, privacy, sign out. */
export function MoreScreen(p: MoreProps) {
  const { t, locale, setLocale } = useI18n();
  const m = t.ownerApp.more;
  const [sheet, setSheet] = useState<"name" | "pin" | null>(null);
  const [name, setName] = useState(p.shopName);
  const [pin, setPin] = useState("");
  const pinValid = /^\d{4,8}$/.test(pin);

  return (
    <OwnerScreen>
      <PageTitle>{m.title}</PageTitle>
      <ListGroup>
        <ListRow
          title={m.shopName}
          value={p.shopName}
          onClick={() => {
            setName(p.shopName);
            setSheet("name");
          }}
        />
        <ListRow
          title={m.managerPin}
          value={m.change}
          onClick={() => {
            setPin("");
            setSheet("pin");
          }}
        />
      </ListGroup>
      <ListGroup>
        <ListRow title={m.language} value={t.common.switchLanguage} onClick={() => setLocale(locale === "ar" ? "en" : "ar")} />
        <ListRow title={m.privacy} href="/privacy" />
      </ListGroup>
      {p.footer && <div className="flex justify-center">{p.footer}</div>}

      <BottomSheet open={sheet === "name"} onClose={() => setSheet(null)} title={m.shopName} closeLabel={t.ds.close}>
        <TextField label={m.shopName} value={name} onChange={(e) => setName(e.target.value)} error={p.error} />
        <Button
          variant="primary"
          disabled={p.saving || !name.trim()}
          onClick={async () => {
            if (await p.onSaveName(name.trim())) setSheet(null);
          }}
        >
          {m.save}
        </Button>
      </BottomSheet>

      <BottomSheet open={sheet === "pin"} onClose={() => setSheet(null)} title={m.managerPin} closeLabel={t.ds.close}>
        <TextField
          label={m.managerPin}
          hint={m.managerPinHint}
          error={p.error}
          value={pin}
          onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
          inputMode="numeric"
          autoComplete="new-password"
          mono
        />
        <Button
          variant="primary"
          disabled={p.saving || !pinValid}
          onClick={async () => {
            if (await p.onSavePin(pin)) setSheet(null);
          }}
        >
          {m.save}
        </Button>
      </BottomSheet>
    </OwnerScreen>
  );
}
