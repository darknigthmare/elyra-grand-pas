import { useState, type CSSProperties } from "react";
import { Landmark, LockKeyhole, Pin, PinOff } from "lucide-react";
import { collection, exhibit, rooms, type Piece } from "./museum";
import type { GameSave } from "./gameEngine";
import styles from "./museum.module.css";

const forms = [
  "M7 0H9V3H12V5H14V7H16V9H14V11H12V13H9V16H7V13H4V11H2V9H0V7H2V5H4V3H7Z",
  "M6 0H10V2H12V5H14V10H12V13H10V15H6V13H4V10H2V5H4V2H6Z",
  "M12 0H16V4H14V6H12V8H10V10H8V12H10V14H7V12H5V14H3V16H0V13H2V11H4V9H2V6H4V8H6V6H8V4H10V2H12Z",
  "M2 2H5V1H11V2H14V11H12V13H10V15H6V13H4V11H2Z",
  "M1 3H3V5H5V7H6V4H7V1H9V4H10V7H11V5H13V3H15V8H14V13H2V8H1Z",
  "M7 1H9V4H10V6H12V4H16V9H14V11H10V13H9V16H7V13H6V11H2V9H0V4H4V6H6V4H7Z",
  "M1 2H15V5H13V12H15V15H1V12H3V5H1Z",
  "M10 1H15V6H13V9H10V11H6V13H4V15H1V13H3V10H4V6H6V3H10Z",
  "M6 1H10V3H12V5H14V11H12V13H10V15H6V13H4V11H2V5H4V3H6Z",
];
function Gem({ art }: { art: Piece }) {
  return (
    <svg viewBox="-1 -1 18 18" shapeRendering="crispEdges" aria-hidden="true" style={{ color: art.color }}>
      <path d={forms[art.glyph]} fill="currentColor" stroke="#151831" strokeWidth="1.5" paintOrder="stroke" />
      <path d={forms[art.glyph]} fill="none" stroke="#14234d" strokeOpacity=".35" />
      <path fill="#fff9cd" d="M7 5h2v2h2v2H9v2H7V9H5V7h2z" />
      <path fill="#46377c" d="M7 7h2v2H7z" />
    </svg>
  );
}
export function Museum({ save, commit }: { save: GameSave; commit: (s: GameSave) => void }) {
  const all = collection(save);
  const [id, pick] = useState(save.showcases[0] ?? "ticket");
  const current = all.find((p) => p.id === id) ?? all[0];
  const [owned, filter] = useState(false);
  const visible = (p: Piece) => !owned || p.found;
  const row = all.filter((p) => p.room === current.room && visible(p));
  const onShow = save.showcases.includes(id);
  const replacing = current.found && !onShow && save.showcases.length === 3;
  const show = (slot?: number) => commit(exhibit(save, id, slot));
  return (
    <div className={styles.museum}>
      <div className="eyebrow">
        <Landmark size={17} /> Refuge · {all.filter((p) => p.found).length} / {all.length} pièces
      </div>
      <h2>Mon musée</h2>
      <div className={styles.hall}>
        {[0, 1, 2].map((n) => {
          const art = all.find((p) => p.id === save.showcases[n]);
          return (
            <button
              key={n}
              disabled={!art && !current.found}
              onClick={() => (replacing ? show(n) : art ? pick(art.id) : !onShow && show())}
              style={{ "--gem": art?.color ?? "#b3b0eb" } as CSSProperties}
              aria-label={(replacing ? "Remplacer " : "Vitrine " + (n + 1) + " · ") + (art?.name ?? "vide")}
            >
              <span>{art ? <Gem art={art} /> : "◇"}</span>
              <i />
              <b>{replacing ? "Remplacer" : (art?.name ?? "Libre")}</b>
            </button>
          );
        })}
      </div>
      <div className={styles.tabs}>
        {rooms.map((name, i) => (
          <button
            key={name}
            disabled={!all.some((p) => p.room === i && visible(p))}
            aria-pressed={i === current.room}
            onClick={() => pick(all.find((p) => p.room === i && visible(p))!.id)}
          >
            {name}
          </button>
        ))}
      </div>
      <section>
        <div>
          <Gem art={current} />
        </div>
        <article aria-live="polite">
          <strong>{current.name}</strong>
          <p>{current.found ? current.text : current.hint}</p>
          {current.found &&
            (replacing ? (
              <small>Choisissez la vitrine à remplacer au-dessus.</small>
            ) : (
              <button onClick={() => show()}>
                {onShow ? <PinOff size={15} /> : <Pin size={15} />}
                {onShow ? "Retirer de la galerie" : "Exposer au musée"}
              </button>
            ))}
        </article>
      </section>
      <label>
        <input
          type="checkbox"
          checked={owned}
          onChange={() => {
            if (!owned && !current.found)
              pick(all.find((p) => p.room === current.room && p.found)?.id ?? "ticket");
            filter(!owned);
          }}
        />{" "}
        Mes pièces uniquement
      </label>
      <div className={styles.shelf}>
        {row.map((p) => (
          <button key={p.id} onClick={() => pick(p.id)} aria-pressed={p.id === id}>
            {p.found ? <Gem art={p} /> : <LockKeyhole />}
            <span>{p.name}</span>
            {save.showcases.includes(p.id) && <Pin size={14} />}
          </button>
        ))}
      </div>
    </div>
  );
}
