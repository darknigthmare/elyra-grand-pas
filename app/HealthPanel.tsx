"use client";

import { useEffect, useEffectEvent, useSyncExternalStore } from "react";
import { Footprints, RefreshCw, ShieldCheck, Smartphone } from "lucide-react";
import { addStepsToSave, localDateKey, refreshDay, type GameSave } from "./gameEngine";
import { UNIVERSE_BY_ID } from "./gameData";
import { fmt } from "./Art";
import { firstImportDay, healthDate, healthDeltas, normalizeHealth } from "./health";
import styles from "./health.module.css";

type Data = { id: number; since: string; authorize: boolean };
type Export = { kind: "json" | "png"; base64: string };
type Bridge<T> = { postMessage: (data: T) => void };
type Device = Window & {
  webkit?: { messageHandlers?: { elyraHealth?: Bridge<Data>; elyraExport?: Bridge<Export> } };
  ElyraHealth?: Bridge<string>;
  ElyraExport?: Bridge<string>;
};
type State = {
  name?: "Santé" | "Health Connect";
  since?: string;
  automatic: boolean;
  busy: boolean;
  report: string;
  notice: string;
  last?: string;
};
type Result = { id?: number; days?: unknown; error?: string };
const empty: State = { automatic: false, busy: false, report: "", notice: "" };
let state: State = empty;
const storageKey = "elyra-step-access-v1";
const observers = new Set<() => void>();
const subscribe = (observer: () => void) => {
  observers.add(observer);
  return () => {
    observers.delete(observer);
  };
};
function publish(change: Partial<State>) {
  state = { ...state, ...change };
  for (const listener of observers) listener();
}
const snapshot = () => state;
const initial = () => empty;
let sequence = 0;
let reading: Data | undefined;
let timer: number | undefined;

function persist() {
  try {
    if (state.since)
      localStorage.setItem(
        storageKey,
        JSON.stringify({ since: state.since, automatic: state.automatic, last: state.last }),
      );
    else localStorage.removeItem(storageKey);
  } catch {
    publish({
      automatic: false,
      report: "Autorisation temporaire. Le stockage de cet appareil est indisponible.",
    });
  }
}

function cancel() {
  reading = undefined;
  window.clearTimeout(timer);
}

export function disconnectHealth() {
  cancel();
  publish({ ...empty, name: state.name, since: undefined, last: undefined });
  persist();
}

function request(ask: boolean) {
  if (!state.name || reading || (!ask && !state.since)) return;
  const device = window as Device;
  const ios = device.webkit?.messageHandlers?.elyraHealth;
  const today = localDateKey();
  // Automatic import never opens the OS permission prompt.
  const data = { id: ++sequence, authorize: ask, since: firstImportDay(state.since ?? today, today) };
  reading = data;
  publish({ busy: true, notice: "", report: "Lecture des pas en cours…" });
  timer = window.setTimeout(() => {
    cancel();
    publish({ busy: false, report: "La lecture a expiré. Vérifiez les autorisations et réessayez." });
  }, 90000);
  try {
    if (ios) ios.postMessage(data);
    else if (device.ElyraHealth) device.ElyraHealth.postMessage(JSON.stringify(data));
    else throw new Error();
  } catch {
    cancel();
    publish({ busy: false, report: "La connexion au téléphone est indisponible." });
  }
}

// Native WebViews do not reliably implement <a download> for object URLs.
// Only user-facing game exports are sent to the platform's save/share sheet.
function shareFile(event: MouseEvent) {
  const anchor = (event.target as Element)?.closest?.("a[download]");
  const device = window as Device;
  const ios = device.webkit?.messageHandlers?.elyraExport;
  if (
    !(anchor instanceof HTMLAnchorElement) ||
    !anchor.href.startsWith("blob:") ||
    (!ios && !device.ElyraExport)
  )
    return;
  event.preventDefault();
  const fail = () => window.alert("Export impossible. Réessayez depuis le jeu.");
  void fetch(anchor.href)
    .then((response) => response.blob())
    .then((blob) => {
      if ((blob.type !== "application/json" && blob.type !== "image/png") || blob.size > 8_000_000)
        throw new Error();
      const reader = new FileReader();
      reader.onerror = fail;
      reader.onload = () => {
        const data: Export = {
          kind: blob.type === "image/png" ? "png" : "json",
          base64: String(reader.result).split(",")[1],
        };
        if (ios) ios.postMessage(data);
        else device.ElyraExport?.postMessage(JSON.stringify(data));
      };
      reader.readAsDataURL(blob);
    })
    .catch(fail);
}

export function useHealth(save: GameSave, loaded: boolean, commit: (value: GameSave) => void) {
  const session = useSyncExternalStore(subscribe, snapshot, initial);
  const accept = useEffectEvent((event: Event) => {
    const result = (event as CustomEvent<Result>).detail;
    if (!reading || !result || result.id !== reading.id) return;
    const pending = reading;
    cancel();
    if (result.error) {
      if (result.error === "permission") {
        publish({
          automatic: false,
          busy: false,
          report:
            "Lecture non autorisée. Activez les pas pour Élyra dans les réglages de santé du téléphone.",
        });
        persist();
      } else
        publish({
          busy: false,
          report:
            result.error === "unavailable"
              ? "Le service de santé est indisponible sur cet appareil. Installez-le ou mettez-le à jour."
              : "Impossible de lire les pas. Déverrouillez le téléphone puis réessayez.",
        });
      return;
    }
    const current = refreshDay(save);
    try {
      const days = healthDeltas(current, result.days, pending.since);
      // Older V2 saves know the motion subtotal but lack a ledger. Retain
      // today's baseline even when the first import yields no additional steps.
      let next =
        current.motionStepsToday > (current.health[current.dateKey] ?? 0)
          ? {
              ...current,
              health: normalizeHealth({ ...current.health, [current.dateKey]: current.motionStepsToday }),
            }
          : current;
      for (const { day, delta } of days) if (delta) next = addStepsToSave(next, delta, "motion", day);
      const added = next.totalSteps - current.totalSteps;
      if (next !== save) commit(next);
      const notice = added ? "+" + fmt(added) + " pas · " + UNIVERSE_BY_ID[next.activeUniverseId].name : "";
      const none = !Object.values(result.days as object).some((n) => n > 0);
      publish({
        busy: false,
        since: state.since ?? pending.since,
        notice,
        last: new Date().toISOString(),
        report:
          notice ||
          (none
            ? "Aucun pas disponible. Vérifiez les autorisations et la source de vos pas."
            : "À jour. Ces pas ont déjà été comptés."),
      });
      persist();
    } catch {
      publish({ busy: false, report: "Relevé de pas incompatible. Votre partie reste intacte." });
    }
  });

  useEffect(() => {
    if (!loaded) return;
    const device = window as Device;
    const name = device.webkit?.messageHandlers?.elyraHealth
      ? "Santé"
      : device.ElyraHealth
        ? "Health Connect"
        : undefined;
    if (!name) return;
    publish({ name });
    try {
      const preference = JSON.parse(localStorage.getItem(storageKey) ?? "null");
      if (healthDate(preference?.since))
        publish({
          since: preference.since,
          automatic: preference.automatic === true,
          last:
            typeof preference.last === "string" && Number.isFinite(Date.parse(preference.last))
              ? preference.last
              : undefined,
        });
    } catch {
      /* Explicit opt-in is required again if local settings are missing. */
    }
    function result(e: Event) {
      accept(e);
    }
    const resume = () => {
      if (!document.hidden && state.automatic && (!state.last || Date.now() - Date.parse(state.last) > 3000))
        request(false);
    };
    window.addEventListener("elyra-step-result", result);
    window.addEventListener("elyra-resume", resume);
    document.addEventListener("visibilitychange", resume);
    document.addEventListener("click", shareFile, true);
    resume();
    return () => {
      window.removeEventListener("elyra-step-result", result);
      window.removeEventListener("elyra-resume", resume);
      document.removeEventListener("visibilitychange", resume);
      document.removeEventListener("click", shareFile, true);
      cancel();
      publish({ busy: false });
    };
  }, [loaded]);
  useEffect(() => {
    if (!session.notice) return;
    const hide = window.setTimeout(() => publish({ notice: "" }), 3200);
    return () => window.clearTimeout(hide);
  }, [session.notice]);
  return session.notice;
}

export function Health({ save }: { save: GameSave; commit?: (value: GameSave) => void }) {
  const access = useSyncExternalStore(subscribe, snapshot, initial);
  return (
    <section className={styles.health}>
      <div className="eyebrow">
        <Smartphone size={17} /> Marche hors jeu
      </div>
      <h2>{access.name ?? "Pas du téléphone"}</h2>
      <div className={styles.summary}>
        <Footprints aria-hidden />
        <div>
          <b>{fmt(save.motionStepsToday)}</b>
          <span>pas réels aujourd’hui</span>
        </div>
        <span>{UNIVERSE_BY_ID[save.activeUniverseId].name}</span>
      </div>
      {!access.name ? (
        <p>
          Dans le navigateur, gardez Élyra au premier plan pour marcher. Pour récupérer les pas enregistrés
          écran éteint, ouvrez la version native avec Santé sur iPhone ou Health Connect sur Android.
        </p>
      ) : (
        <>
          <p>
            Les nouveaux pas enregistrés par le téléphone ou la montre rejoignent votre sentier actif. La
            première lecture commence aujourd’hui. Les suivantes rattrapent jusqu’à sept jours.
          </p>
          <button className="gold" disabled={access.busy} onClick={() => request(true)}>
            <RefreshCw size={18} />
            {access.busy ? "Lecture…" : access.since ? "Actualiser les pas" : "Autoriser la lecture des pas"}
          </button>
          {access.since && (
            <>
              <button
                className="action-row"
                role="switch"
                aria-checked={access.automatic}
                onClick={() => {
                  publish({ automatic: !access.automatic });
                  persist();
                }}
              >
                Importer à chaque retour dans le jeu
                <i />
              </button>
              {access.last && (
                <small>
                  Dernière lecture ·{" "}
                  {new Date(access.last).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" })}
                </small>
              )}
            </>
          )}
          <p className={styles.report} role="status">
            {access.report}
          </p>
          <p className={styles.privacy}>
            <ShieldCheck aria-hidden size={19} />
            Lecture seule des totaux de pas. Les pas détectés dans le jeu sont déduits. La partie et son
            export JSON contiennent les totaux de progression. Vous pouvez retirer l’accès dans les réglages
            du téléphone.
          </p>
          {access.since && (
            <button className="subtle" onClick={disconnectHealth}>
              Désactiver l’import sur cet appareil
            </button>
          )}
        </>
      )}
    </section>
  );
}
