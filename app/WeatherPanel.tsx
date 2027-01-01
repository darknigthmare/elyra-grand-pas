import { useEffect, useRef, useState } from "react";
import { Bird, CloudSun, LocateFixed } from "lucide-react";
import { forecastUrl, localWeather, type SkyWeather } from "./weather";
import { embeddedArt } from "./Art";
export function WeatherPanel({
  weather,
  change,
  onClimate,
}: {
  weather?: SkyWeather;
  change: (w?: SkyWeather) => void;
  onClimate: () => void;
}) {
  const [report, setReport] = useState("");
  const controller = useRef<AbortController | null>(null);
  const [busy, wait] = useState(false);
  useEffect(
    () => () => {
      controller.current?.abort();
      controller.current = null;
    },
    [],
  );
  function stop() {
    controller.current?.abort();
    controller.current = null;
    wait(false);
    setReport("");
    change();
  }
  function request() {
    if (!navigator.geolocation || !window.isSecureContext) {
      setReport("La météo locale nécessite un navigateur en HTTPS et la géolocalisation.");
      return;
    }
    controller.current?.abort();
    const token = new AbortController();
    controller.current = token;
    wait(true);
    setReport("Lecture de la météo…");
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        if (token.signal.aborted) return;
        const timeout = setTimeout(() => token.abort(), 8500);
        try {
          const result = await fetch(forecastUrl(coords.latitude, coords.longitude), {
            signal: token.signal,
            credentials: "omit",
            referrerPolicy: "no-referrer",
            cache: "no-store",
          });
          if (!result.ok) throw Error();
          const reading = localWeather(await result.json());
          if (token.signal.aborted) return;
          change(reading);
          setReport("La lumière et les précipitations suivent la météo locale.");
        } catch {
          if (token === controller.current) setReport("Relevé indisponible. Le décor actuel reste en place.");
        } finally {
          clearTimeout(timeout);
          if (token === controller.current) wait(false);
        }
      },
      () => {
        if (!token.signal.aborted) {
          wait(false);
          setReport("Position indisponible ou refusée. Vous pouvez continuer sans la partager.");
        }
      },
      { maximumAge: 600000, timeout: 10000, enableHighAccuracy: false },
    );
  }
  return (
    <>
      <button className="action-row" onClick={onClimate}>
        <Bird /> Migrations et passages secrets
      </button>
      <h3>Météo locale</h3>
      {embeddedArt.size ? (
        <p>La météo réelle est proposée dans la version web en ligne. Ici, chaque monde garde son climat.</p>
      ) : (
        <>
          <p>
            Pour une heure, adaptez les décors et les vols migratoires à la météo près de vous. À votre
            demande, le navigateur envoie votre position arrondie au dixième de degré à{" "}
            <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">
              Open-Meteo
            </a>
            . Aucune position n’est conservée dans le jeu.
          </p>
          {weather && (
            <p>
              {weather.name} · {weather.temperature} · relevé à{" "}
              {new Date(weather.observed).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}
            </p>
          )}
          <button disabled={busy} className="action-row" onClick={request}>
            <LocateFixed />
            {weather ? "Actualiser la météo" : "Utiliser ma position une fois"}
          </button>
          {(weather || busy) && (
            <button className="action-row" onClick={stop}>
              <CloudSun />
              Revenir au climat du monde
            </button>
          )}
          <small role="status">{report}</small>
        </>
      )}
    </>
  );
}
