"use client";

import { useCallback, useEffect, useReducer, useState } from "react";
import { useI18n } from "@/components/I18nProvider";
import { BottomSheet } from "@/components/ds";
import { CardQR } from "@/components/customer/CardQR";
import { product } from "@/config/product";
import { layout } from "@/design/tokens";
import { MAX_STAMPS_PER_PURCHASE } from "@/lib/card-json";
import { SHARED_CARD_PARAM, addStamps, getCard, isCardId, lookupCardByPhone, redeemReward, undoStaffAction, type CardRecord } from "@/lib/card-store";
import { useShopConfig } from "@/lib/shop-config";
import { canUndo, initialTill, logAction, markUndone, pressKey, tillReducer, type TillLogEntry } from "@/lib/till";
import { StaffDoneScreen, StaffUndoneScreen } from "./StaffDoneScreen";
import { StaffScanScreen } from "./StaffScanScreen";
import { StaffStampScreen } from "./StaffStampScreen";
import { TillTablet } from "./TillTablet";

const MAX_TYPED_DIGITS = 15;
const LOG_LIMIT = 6;

function useIsTablet(): boolean {
  const [tablet, setTablet] = useState(false);
  useEffect(() => {
    const query = window.matchMedia(`(min-width: ${layout.tabletMinWidthPx}px)`);
    const update = () => setTablet(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return tablet;
}

/** A scanned QR holds a card id, or the "move card" link that carries one. */
function cardIdFromCode(code: string): string {
  try {
    return new URL(code).searchParams.get(SHARED_CARD_PARAM) ?? code;
  } catch {
    return code;
  }
}

/** The staff till after unlocking: finds cards, stamps, serves rewards, undoes. */
export function StaffTill() {
  const { t, locale } = useI18n();
  const config = useShopConfig();
  const reward = config.rewardName ?? t.defaults.reward;
  const tablet = useIsTablet();
  const [state, dispatch] = useReducer(tillReducer, initialTill);
  const [value, setValue] = useState("");
  const [cameraError, setCameraError] = useState(false);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [log, setLog] = useState<TillLogEntry[]>([]);
  const [moveCardOpen, setMoveCardOpen] = useState(false);
  const [now, setNow] = useState(() => Date.now());

  // Re-check the undo window every half minute.
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(id);
  }, []);

  const expired = () => window.location.reload(); // staff session ended: back to the PIN

  const found = useCallback((card: CardRecord, manual: boolean) => {
    setValue("");
    setCameraOpen(false);
    dispatch({ type: "found", target: { id: card.id, card, manual } });
  }, []);

  const onCode = useCallback(
    async (code: string) => {
      const id = cardIdFromCode(code);
      const card = isCardId(id) ? await getCard(id) : null;
      if (card) found(card, false);
      else dispatch({ type: "notFound" });
    },
    [found],
  );

  async function search() {
    const typed = value.trim();
    if (!typed) return;
    setBusy(true);
    if (isCardId(typed)) {
      const card = await getCard(typed);
      setBusy(false);
      if (card) found(card, true);
      else dispatch({ type: "notFound" });
      return;
    }
    const { card, status } = await lookupCardByPhone(typed);
    setBusy(false);
    if (status === 401) return expired();
    if (card) found(card, true);
    else dispatch({ type: "notFound" });
  }

  async function stamp() {
    if (state.screen !== "stamp") return;
    setBusy(true);
    const updated = await addStamps(state.target.id, state.count);
    setBusy(false);
    if (!updated) return expired();
    const action = { type: "stamped" as const, card: updated, previousRedemptions: state.target.card.redemptions, at: Date.now() };
    const next = tillReducer(state, action);
    if (next.screen === "done") setLog((l) => logAction(l, next.done, LOG_LIMIT));
    dispatch(action);
  }

  async function redeem() {
    const cardId = state.screen === "stamp" ? state.target.id : state.screen === "done" ? state.done.cardId : null;
    if (!cardId) return;
    setBusy(true);
    const { result, status } = await redeemReward(cardId);
    setBusy(false);
    if (status === 401) return expired();
    if (!result) return dispatch({ type: "notFound" });
    const action = { type: "redeemed" as const, cardId, card: result, at: Date.now() };
    const next = tillReducer(state, action);
    if (next.screen === "done") setLog((l) => logAction(l, next.done, LOG_LIMIT));
    dispatch(action);
  }

  async function undo(eventId: string) {
    setBusy(true);
    const { card, status } = await undoStaffAction(eventId);
    setBusy(false);
    if (status === 401) return expired();
    if (card) {
      setLog((l) => markUndone(l, eventId));
      if (state.screen === "done" && state.done.eventId === eventId) dispatch({ type: "undone" });
    } else if (state.screen === "done") {
      dispatch({ type: "undoFailed" });
    }
  }

  const next = () => {
    setMoveCardOpen(false);
    dispatch({ type: "next" });
  };
  const onKey = (key: string) => setValue((v) => pressKey(v, key, MAX_TYPED_DIGITS));
  const formatTime = (at: number) => new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit" }).format(at);
  const canUndoAt = (at: number) => canUndo(at, now, product.staff.undoWindowMinutes);
  const moveTarget = state.screen === "stamp" && state.target.manual ? state.target.id : null;

  const moveSheet = moveTarget && (
    <BottomSheet open={moveCardOpen} onClose={() => setMoveCardOpen(false)} title={t.staff.moveCard} description={t.staff.moveCardHint} closeLabel={t.ds.close}>
      <CardQR
        value={(() => {
          const url = new URL("/", window.location.origin);
          url.searchParams.set(SHARED_CARD_PARAM, moveTarget);
          return url.toString();
        })()}
        label={t.staff.moveCard}
        className="mx-auto size-qr-card"
      />
    </BottomSheet>
  );

  if (tablet) {
    const card = state.screen === "stamp" ? state.target.card : state.screen === "done" ? state.done.card : null;
    return (
      <>
        <TillTablet
          shopName={config.shopName}
          reward={reward}
          doubleToday={config.doubleStampsToday}
          value={value}
          onChange={setValue}
          onKey={onKey}
          onSubmit={search}
          notFound={state.screen === "scan" && state.notFound}
          cameraOpen={cameraOpen}
          cameraError={cameraError}
          onToggleCamera={() => setCameraOpen((o) => !o)}
          onCode={onCode}
          onCameraError={() => setCameraError(true)}
          card={card}
          count={state.screen === "stamp" ? state.count : 1}
          maxCount={MAX_STAMPS_PER_PURCHASE}
          onCount={(count) => dispatch({ type: "count", count, max: MAX_STAMPS_PER_PURCHASE })}
          onStamp={stamp}
          onRedeem={redeem}
          done={state.screen === "done" ? state.done : null}
          undone={state.screen === "undone"}
          onNext={next}
          busy={busy}
          log={log}
          formatTime={formatTime}
          canUndoAt={canUndoAt}
          onUndo={undo}
        />
        {moveSheet}
      </>
    );
  }

  switch (state.screen) {
    case "scan":
      return (
        <StaffScanScreen
          shopName={config.shopName}
          doubleToday={config.doubleStampsToday}
          notFound={state.notFound}
          cameraActive
          cameraError={cameraError}
          value={value}
          onChange={setValue}
          onKey={onKey}
          onSubmit={search}
          onCode={onCode}
          onCameraError={() => setCameraError(true)}
        />
      );
    case "stamp":
      return (
        <>
          <StaffStampScreen
            shopName={config.shopName}
            reward={reward}
            card={state.target.card}
            count={state.count}
            maxCount={MAX_STAMPS_PER_PURCHASE}
            doubleToday={config.doubleStampsToday}
            busy={busy}
            onCount={(count) => dispatch({ type: "count", count, max: MAX_STAMPS_PER_PURCHASE })}
            onStamp={stamp}
            onRedeem={redeem}
            onBack={next}
            onMoveCard={state.target.manual ? () => setMoveCardOpen(true) : undefined}
          />
          {moveSheet}
        </>
      );
    case "done":
      return (
        <StaffDoneScreen
          shopName={config.shopName}
          reward={reward}
          done={state.done}
          time={formatTime(state.done.at)}
          canUndo={canUndoAt(state.done.at)}
          busy={busy}
          onRedeem={redeem}
          onUndo={() => state.done.eventId && undo(state.done.eventId)}
          onNext={next}
        />
      );
    case "undone":
      return <StaffUndoneScreen onNext={next} />;
  }
}
