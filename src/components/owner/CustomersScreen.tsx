"use client";

import { useState } from "react";
import { useI18n } from "@/components/I18nProvider";
import { Button, Chip, cx, focusRing } from "@/components/ds";
import type { CustomerJson } from "@/lib/customer-list";
import { formatPhone } from "@/lib/phone";
import { customerReason, filterCustomers, type CustomerFilter, type ReminderListsJson } from "@/lib/owner-today";
import { OwnerScreen, PageTitle } from "./parts";

const FILTERS: CustomerFilter[] = ["recent", "waiting", "near", "quiet"];
const STRIPE = { waiting: "bg-success", near: "bg-reward", quiet: "bg-subtle" } as const;

export type CustomersProps = {
  customers: CustomerJson[];
  lists: ReminderListsJson;
  formatDate: (iso: string) => string;
  onOpen: (phoneOrCode: string) => void;
  searchError: boolean;
  copied: boolean;
  onCopyAll: () => void;
};

/** Everyone with a phone number (Customers artboard): search, filter chips, rows, copy for broadcast. */
export function CustomersScreen(p: CustomersProps) {
  const { t } = useI18n();
  const c = t.ownerApp.customers;
  const [filter, setFilter] = useState<CustomerFilter>("recent");
  const [query, setQuery] = useState("");
  const rows = filterCustomers(p.customers, p.lists, filter);

  return (
    <OwnerScreen>
      <PageTitle aside={c.count(p.customers.length)}>{c.title}</PageTitle>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (query.trim()) p.onOpen(query.trim());
        }}
        className="flex h-search items-center gap-2.5 rounded-field bg-surface px-3.5 text-muted focus-within:ring-2 focus-within:ring-ink"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5 flex-none">
          <path fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14ZM20 20l-4-4" />
        </svg>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={c.search}
          aria-label={c.search}
          className="min-w-0 flex-grow border-0 bg-transparent text-body-base text-ink outline-none"
        />
      </form>
      {p.searchError && (
        <p role="alert" className="text-small font-semibold text-error">
          {c.notFound}
        </p>
      )}
      <div className="no-scrollbar -my-1 flex gap-2 overflow-x-auto py-1">
        {FILTERS.map((f) => (
          <Chip key={f} selected={filter === f} onClick={() => setFilter(f)}>
            {c.filters[f]}
          </Chip>
        ))}
      </div>
      <div className="flex flex-col rounded-panel bg-surface px-3.5">
        {rows.length === 0 && <p className="py-4 text-small text-muted">{c.empty}</p>}
        {rows.map((r) => {
          const reason = customerReason(r.phone, p.lists);
          return (
            <button
              key={r.phone}
              type="button"
              onClick={() => p.onOpen(r.phone)}
              className={cx("flex min-h-row-lg w-full items-center gap-3 border-t border-canvas text-start first:border-t-0", focusRing)}
            >
              <span aria-hidden="true" className={cx("block h-9 w-stripe-w flex-none rounded", reason ? STRIPE[reason] : "bg-line")} />
              <span className="flex min-w-0 flex-grow flex-col">
                <span className="font-mono text-ui font-semibold">
                  <bdi dir="ltr">{formatPhone(r.phone)}</bdi>
                </span>
                <span className="text-note text-muted">{c.meta(r.lifetimeStamps, r.lastStampedAt ? p.formatDate(r.lastStampedAt) : c.never)}</span>
              </span>
              <b dir="ltr" className="font-display text-body-base">
                {r.stampsEarned}/{r.stampsRequired}
              </b>
            </button>
          );
        })}
      </div>
      {p.customers.length > 0 && (
        <Button variant="ghost" onClick={p.onCopyAll} className="text-ui">
          {p.copied ? c.copied : c.copyAll}
        </Button>
      )}
    </OwnerScreen>
  );
}
