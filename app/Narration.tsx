import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { AudioLines, VolumeX } from "lucide-react";
const preference = "elyra-voice";
let active = false;
const listeners = new Set<() => void>();
function subscribe(notify: () => void) {
  listeners.add(notify);
  return () => {
    listeners.delete(notify);
  };
}
function change(enabled: boolean) {
  active = enabled;
  try {
    localStorage.setItem(preference, String(enabled));
  } catch {
    /* Session only */
  }
  for (const listener of listeners) listener();
}
export function useVoicePreference() {
  const enabled = useSyncExternalStore(
    subscribe,
    () => active,
    () => false,
  );
  useEffect(() => {
    try {
      if (localStorage.getItem(preference) === "true" && !active) change(true);
    } catch {
      /* optional */
    }
  }, []);
  return enabled;
}

export function VoiceSwitch() {
  const enabled = useVoicePreference();
  return (
    <>
      <button role="switch" aria-checked={enabled} className="action-row" onClick={() => change(!enabled)}>
        Voix françaises <i />
      </button>
      <small>
        Lecture des scènes et des dialogues par les voix de synthèse du navigateur. Les sous-titres restent
        affichés. Selon votre appareil, une voix française doit être installée.
      </small>
    </>
  );
}

export function useReadAloud(text: string, character: string, paused = false, resume?: () => void) {
  const enabled = useVoicePreference();
  const [error, setError] = useState(false);
  const busy = useRef(false);
  const utterance = useRef<SpeechSynthesisUtterance | null>(null);
  useEffect(() => {
    if (!enabled) return;
    let current = true;
    const engine = window.speechSynthesis;
    const stop = () => {
      if (current) busy.current = false;
    };
    const failed = () => {
      if (current) {
        stop();
        setError(true);
      }
    };
    let guard = 0;
    if (!engine || !window.SpeechSynthesisUtterance) {
      queueMicrotask(failed);
      return () => {
        current = false;
      };
    }
    function play() {
      if (!current || paused || document.hidden) return;
      busy.current = true;
      setError(false);
      const voices = engine.getVoices().filter((v) => /^fr(-|_|$)/i.test(v.lang));
      const index = Array.from(character).reduce((a, c) => a + c.charCodeAt(0), 0);
      const speech = new SpeechSynthesisUtterance(text);
      speech.lang = "fr-FR";
      if (voices.length) speech.voice = voices[index % voices.length];
      speech.pitch = character === "narrateur" ? 1 : 0.92 + (index % 5) * 0.045;
      speech.rate = 0.96;
      speech.onend = () => {
        if (utterance.current === speech) stop();
      };
      speech.onerror = () => {
        if (utterance.current === speech) failed();
      };
      utterance.current = speech;
      clearTimeout(guard);
      guard = window.setTimeout(stop, Math.max(12000, text.length * 140));
      try {
        engine.speak(speech);
      } catch {
        failed();
      }
    }
    function visibility() {
      if (document.hidden) {
        if (utterance.current) {
          utterance.current = null;
          engine.cancel();
          stop();
        }
      } else if (!paused) play();
    }
    // Reserve playback immediately so the film timer cannot advance on resume.
    busy.current = !paused && !document.hidden;
    const kickoff = window.setTimeout(play, 40);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      current = false;
      busy.current = false;
      clearTimeout(kickoff);
      clearTimeout(guard);
      document.removeEventListener("visibilitychange", visibility);
      if (utterance.current) {
        utterance.current = null;
        engine.cancel();
      }
    };
  }, [enabled, text, character, paused]);
  return {
    busy,
    enabled,
    control: (
      <button
        type="button"
        className="voice-ctl"
        aria-pressed={enabled}
        aria-label={enabled ? "Couper la narration" : "Écouter en français"}
        onClick={() => {
          if (!enabled && paused) resume?.();
          change(!enabled);
        }}
      >
        {enabled ? <VolumeX size={18} /> : <AudioLines size={18} />}
        <span>{enabled ? (error ? "Voix indisponible" : "Voix activées") : "Écouter"}</span>
      </button>
    ),
  };
}
export function Narrate({ text, character = "narrateur" }: { text: string; character?: string }) {
  const { control } = useReadAloud(text, character);
  return control;
}
