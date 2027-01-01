"use client";
import { useEffect, useEffectEvent, useRef, useState, useSyncExternalStore } from "react";
import { ChevronRight, Footprints, RefreshCw, Smartphone, Sunrise, Check } from "lucide-react";
import { fmt } from "./Art";
import type { GameSave } from "./gameEngine";
import { discoveries, hostForWidget, widgetData } from "./widget";
import s from "./widget.module.css";

const event = "elyra-widget-pref";
const enabledKey = "elyra-widget-enabled";
const detectedKey = "elyra-widget-detected";
function read(key: string) {
  try {
    return localStorage.getItem(key) === "true";
  } catch {
    return false;
  }
}
function subscribe(fn: () => void) {
  window.addEventListener(event, fn);
  window.addEventListener("storage", fn);
  return () => {
    window.removeEventListener(event, fn);
    window.removeEventListener("storage", fn);
  };
}
function useSetting(key: string) {
  return useSyncExternalStore(
    subscribe,
    () => read(key),
    () => false,
  );
}
export function useWidget(save: GameSave, loaded: boolean) {
  const enabled = useSetting(enabledKey);
  const detected = useSetting(detectedKey);
  const fresh = save.totalSteps === 0;
  const last = useRef("");
  const publish = useEffectEvent(() => {
    const host = hostForWidget();
    if (!host || !loaded) return;
    try {
      const body = enabled ? widgetData(save, detected) : { clear: true as const };
      const stamp = JSON.stringify(body);
      if (stamp !== last.current) {
        host.send(body);
        last.current = stamp;
      }
    } catch {
      /* An unavailable extension must never interrupt the walk. */
    }
  });
  useEffect(() => {
    if (!loaded || !hostForWidget()) return;
    publish();
    if (!enabled) return;
    const timer = setInterval(publish, 60_000);
    document.addEventListener("visibilitychange", publish);
    window.addEventListener("pagehide", publish);
    window.addEventListener("elyra-resume", publish);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", publish);
      window.removeEventListener("pagehide", publish);
      window.removeEventListener("elyra-resume", publish);
    };
  }, [
    loaded,
    enabled,
    detected,
    save.dateKey,
    save.activity.goal,
    fresh,
    save.activeUniverseId,
    save.oreane.active,
    save.echo.active,
  ]);
}

const distance = (n: number) => (n === 0 ? "Disponible" : n === 1 ? "Dans 1 pas" : "Dans " + fmt(n) + " pas");
export function WidgetPanel({ save }: { save: GameSave }) {
  const enabled = useSetting(enabledKey);
  const detected = useSetting(detectedKey);
  const [notice, report] = useState("");
  const host = hostForWidget();
  const list = discoveries(save);
  const info = widgetData(save, detected, list[0]);
  const fill = Math.min(info.steps / info.goal, 1);
  function change(key: string, value: boolean) {
    try {
      localStorage.setItem(key, String(value));
      window.dispatchEvent(new Event(event));
      report("");
    } catch {
      report("Réglage indisponible. Autorisez le stockage local.");
    }
  }
  function refresh() {
    try {
      host?.send(info);
      report("Mise à jour demandée au téléphone.");
    } catch {
      report("Ouvrez à nouveau le jeu pour actualiser le widget.");
    }
  }
  return (
    <div className={s.panel}>
      <div className="eyebrow">
        <Smartphone size={17} /> Élyra · Aujourd’hui
      </div>
      <h2>Widget de marche</h2>
      <div className={s.card}>
        <svg viewBox="0 0 300 130" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
          <circle cx="226" cy="50" r="36" fill="#ffd17a" opacity=".14" />
          <circle cx="226" cy="50" r="23" fill="#ffe4ab" />
          <path fill="#6887ad" d="M0 94L163 65L191 43L225 62L268 32L300 65V130H0Z" />
          <path fill="#ffd999" d="M240 52L268 32L292 57L271 43L269 48L260 44Z" />
          <path fill="#285777" d="M0 103Q160 95 194 59L215 70L250 55L259 65L300 52V130H0Z" />
          <path fill="#16405a" d="M0 97Q162 63 200 79T300 62V130H0Z" />
          <path
            fill="#92d9d4"
            d="M194 83Q266 86 228 91T206 98Q286 114 220 130H153Q315 111 209 101T222 90Q257 88 194 83Z"
            opacity=".75"
          />
          {[164, 179, 257, 275, 293].map((x, i) => (
            <path
              key={x}
              transform={
                "translate(" + x + " " + (112 - (i % 3) * 7) + ") scale(" + (i === 3 ? 1.5 : 1) + ")"
              }
              fill="#092b3c"
              d="M-1 0V-12H-11L-6-21H-9L-4-31H-6L0-46L6-31H4L9-21H6L11-12H1V0Z"
            />
          ))}
          <path d="M0 118Q110 88 202 118Q270 104 300 86V130H0Z" fill="#0b263e" />
        </svg>
        <div>
          <small>{info.place}</small>
          <strong>
            {fmt(info.steps)} <span>/ {fmt(info.goal)}</span>
          </strong>
          <small>{detected ? "Pas détectés" : "Pas du jour"}</small>
        </div>
        <div
          className={s.line}
          role="progressbar"
          aria-label="Objectif"
          aria-valuenow={Math.min(info.steps, info.goal)}
          aria-valuemin={0}
          aria-valuemax={info.goal}
        >
          <span style={{ width: 100 * fill + "%" }} />
        </div>
        <div className={s.row}>
          <Sunrise />
          <div>
            <b>{info.next}</b>
            <small>{distance(info.remaining)}</small>
          </div>
        </div>
      </div>
      <div className={s.modes}>
        <button aria-pressed={!detected} onClick={() => change(detectedKey, false)}>
          Tous les pas
        </button>
        <button aria-pressed={detected} onClick={() => change(detectedKey, true)}>
          Marche seule
        </button>
      </div>
      <small>
        Le filtre change le compteur affiché. La distance avant une découverte suit toujours vos pas de jeu,
        simulation comprise.
      </small>
      {host ? (
        <>
          <button
            className="action-row"
            role="switch"
            aria-checked={enabled}
            onClick={() => change(enabledKey, !enabled)}
          >
            Afficher sur l’écran d’accueil
            <i />
          </button>
          <small>
            Votre téléphone reçoit localement le relevé affiché et sa date. Le désactiver efface la copie du
            widget. Les données peuvent être visibles sur votre écran d’accueil.
          </small>
          {enabled && (
            <>
              <p>
                {host.name === "iOS"
                  ? "Maintenez le doigt sur l’écran d’accueil et ajoutez le widget Élyra en petite ou moyenne taille."
                  : "Appuyez longuement sur l’écran d’accueil. Dans Widgets, déplacez Élyra sur une page libre."}
              </p>
              <button className="action-row" onClick={refresh}>
                <RefreshCw size={17} /> Actualiser le widget
              </button>
              <small>
                Le jeu propose une mise à jour chaque minute et au passage en arrière-plan. Le système décide
                quand l’afficher. Ouvrez le jeu après une marche.
              </small>
            </>
          )}
        </>
      ) : (
        <p>
          Cette carte se met à jour dans le jeu. Les applications Android et iOS permettent aussi d’ajouter un
          widget à l’écran d’accueil du téléphone.
        </p>
      )}
      {notice && <small role="status">{notice}</small>}
      {list.length > 1 && (
        <>
          <h3>Ensuite, sur ce sentier</h3>
          {list.slice(1, 4).map(({ title, remaining }, i) => (
            <div className={s.item} key={i}>
              <ChevronRight size={16} />
              <span>{title}</span>
              <small>
                {remaining ? <Footprints size={13} /> : <Check size={13} />}
                {remaining ? fmt(remaining) : "Prêt"}
              </small>
            </div>
          ))}
        </>
      )}
    </div>
  );
}
