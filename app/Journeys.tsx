import { useState, type CSSProperties } from "react";
import { available, pendingEvents, regionIndex, speciesCount } from "./wilds";
import { restoredCount } from "./oreane";
import { scoutHint } from "./scouts";
import { climateAlert } from "./climate";
import { deepHint } from "./deep";
import { hearthReady } from "./hearth";
import { errand } from "./hamlets";
import {
  Telescope,
  Sailboat,
  Compass as Mine,
  Gem,
  Egg,
  Sprout,
  Handshake,
  Pickaxe,
  Award,
  CalendarHeart,
  Smartphone,
  Search,
  Landmark,
  MountainSnow,
  Bird,
  Send,
  Shell,
  CalendarRange,
  BookMarked,
  Earth,
  Shirt,
  Store,
  Map as Islands,
  DoorOpen,
  Waypoints,
  Castle,
  Skull,
  Anvil,
  GitBranch,
  Rabbit as MountIcon,
  Axe,
  BookOpen,
  CalendarDays,
  ChevronRight,
  Cloud,
  Clapperboard,
  Footprints,
  Hammer,
  Heart,
  House,
  Leaf,
  LockKeyhole,
  Palette,
  PawPrint,
  Play,
  Shield,
  Sparkles,
  Swords,
  Users,
  Wind,
  Wrench,
  Undo2,
  Flower2,
  Compass,
} from "lucide-react";
import { artwork, fmt, Reward, Pixel } from "./Art";
import { portrait } from "./VillagerArt";
import { UNIVERSES } from "./gameData";
import { completedWorlds, type GameSave } from "./gameEngine";
import { activeCompanion, friends } from "./rpg";
import { Seasonscape } from "./Seasonscape";
import {
  buildings,
  decorate,
  earnSeason,
  harvest,
  harvestValue,
  host,
  palettes,
  place,
  plotNames,
  seasons,
  seasonPrize,
  thresholds,
} from "./expansion";
import { RefugeScene } from "./RefugeScene";
import type { Overlay } from "./GameDialog";
import { playCue } from "./soundscape";
import styles from "./voyages.module.css";

type Menu = { save: GameSave; open: (o: Overlay) => void };
type Editor = Menu & { commit: (v: GameSave) => void; quiet: boolean };
const names: Record<string, string> = { io: "I.O.", ael: "Aël" };
function resident(id: string) {
  return names[id] || id.charAt(0).toUpperCase() + id.slice(1);
}
const icons = [Leaf, Wind, Axe, Flower2, Sparkles, BookOpen];

export function Journeys({ save, open, quiet }: Menu & { quiet: boolean }) {
  const current = save.season.period % 4,
    season = seasons[current],
    won = save.season.awards.includes(save.season.period);
  const companion = activeCompanion(save);
  const spotted = save.wilds.regions.reduce((a, h) => a + speciesCount(h), 0);
  const waiting = save.wilds.regions.reduce(
    (a, h, i) => a + pendingEvents(h) + Number(available(save, i) >= 0),
    0,
  );
  const delivery = UNIVERSES.some((_, w) => errand(save, w).ready);
  const sanctuaries = restoredCount(save);
  const [query, filter] = useState("");
  const clean = (text: string) =>
    text
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();
  const cards = [
    ["ocean", "Océan", deepHint(save, "ocean"), Sailboat, 0],
    ["vault", "Donjon du jour", deepHint(save, "vault"), Mine, 3],
    ["abyss", "Nacréa", deepHint(save, "abyss"), Gem, 6],
    ["legends", "Équipement légendaire", save.legend.owned.length + " / 12 pièces", Award, 1],
    ["festival", "Fêtes des saisons", "Transformer le paysage", CalendarHeart, 5],
    ["widget", "Widget de marche", "Pas et prochaine découverte", Smartphone, 2],
    ["pets", "Familiers", "Éclosion et élevage", Egg, 0],
    ["garden", "Jardin botanique", "Semis et récoltes", Sprout, 5],
    ["trades", "Métiers", "Quatre savoir-faire", Pickaxe, 1],
    ["bonds", "Amitiés", "Les récits des habitants", Handshake, 0],
    ["titans", "Chant des titans", save.titans.won + " / 3 apaisés en solo", MountainSnow, 3],
    [
      "climate",
      "Migrations",
      climateAlert(save) ? "Une piste vous attend" : save.climate.photos.length + " / 7 oiseaux",
      Bird,
      0,
    ],
    ["scouts", "Éclaireurs", scoutHint(save), Send, 1],
    ["museum", "Musée", save.showcases.length + " / 3 vitrines", Landmark, 4],
    ["calendar", "Calendrier", "Objectif · " + fmt(save.activity.goal) + " pas", CalendarRange, 2],
    [
      "oreane",
      sanctuaries === 7 ? "Oréane" : "Huitième monde",
      save.oreane.solved
        ? "Phare rallumé"
        : sanctuaries === 7
          ? "La mer suspendue"
          : sanctuaries + " / 7 sanctuaires",
      Shell,
      6,
    ],
    [
      "field",
      "Carnet de terrain",
      waiting ? "Découvertes à consulter" : spotted + " / 21 espèces",
      Telescope,
      0,
    ],
    ["hamlets", "Villages", delivery ? "Livraison prête" : "Les places habitées", Store, 1],
    ["codex", "Encyclopédie", "Faune, objets et récits", BookMarked, 5],
    [
      "explore",
      "Îles libres",
      save.exploration.isles.filter((t) => t.cleared).length + " / 7 explorées",
      Islands,
      5,
    ],
    [
      "dungeon",
      "Donjon",
      "Étage " + Math.min(3, 1 + save.exploration.halls.filter((t) => t.cleared).length) + " · cette semaine",
      DoorOpen,
      3,
    ],
    [
      "echo",
      "Nouvelle partie +",
      save.ending ? save.echo.paths.filter((p) => p.sealed).length + " / 7 fils" : "Après la première fin",
      Waypoints,
      6,
    ],
    [
      "friends",
      "Compagnons",
      companion ? friends[companion].name + " à vos côtés" : "Choisir un allié",
      PawPrint,
      0,
    ],
    ["wardrobe", "Vestiaire", "Tenues et coiffes", Shirt, 2],
    ["boss", "Gardiens", save.rpg.victories.length + " / 7 vaincus", Swords, 3],
    ["gear", "Arsenal", save.rpg.victories.length * 3 + " / 21 reliques", Shield, 1],
    ["craft", "Atelier", "Forge et alchimie", Anvil, 4],
    ["skills", "Talents", "Arbre de compétences", GitBranch, 0],
    ["mounts", "Montures", "Élever et chevaucher", MountIcon, 6],
    ["village", "Construction", save.village.owned.length + " / 6 bâtiments", Hammer, 5],
    ["coop", "Expéditions", "Marcher entre amis", Users, 4],
    ["guild", "Guilde", "Refuge partagé", Castle, 1],
    ["raid", "Raids", "Combats de colosses", Skull, 3],
    ["global", "Expédition mondiale", "La marche du mois", Earth, 6],
    ["cloud", "Sauvegarde cloud", "Retrouver sa partie", Cloud, 2],
  ] as const;
  const groups = [
    "Nouveaux horizons",
    "Vie au village",
    "Au fil des pas",
    "Explorer",
    "Personnage",
    "Refuge et communauté",
  ];
  const offsets = [0, 6, 10, 16, 22, 29, cards.length];
  const matches = (card: (typeof cards)[number]) => clean(card[1] + " " + card[2]).includes(clean(query));
  return (
    <section className={styles.page}>
      <header>
        <h1>
          <Compass /> Aventures
        </h1>
        <span>
          <Footprints /> {fmt(save.totalSteps)} pas
        </span>
      </header>
      <button
        className={styles.banner}
        onClick={() => open({ kind: "season" })}
        aria-label={"Saison · " + season.land}
      >
        <Seasonscape id={current} quiet={quiet} steps={save.season.steps} won={won} />
        <span className={styles.veil} />
        <span className="eyebrow">
          <CalendarDays size={16} /> {season.name} · Fin{" "}
          {season.ends === "fin février" ? "février" : "le " + season.ends}
        </span>
        <strong>{season.land}</strong>
        <span className={styles.count}>
          {won
            ? "Trophée obtenu"
            : save.season.steps === 1500
              ? "Énigme disponible"
              : fmt(save.season.steps) + " / 1 500 pas"}
        </span>
        <span className={styles.link}>
          Explorer <ChevronRight size={17} />
        </span>
      </button>
      <label className={styles.find}>
        <Search size={18} />
        <input
          aria-label="Chercher une aventure"
          type="search"
          placeholder="Chercher une aventure"
          value={query}
          onChange={(e) => filter(e.target.value)}
        />
      </label>
      {hearthReady(save) && !query && <small>Une activité est prête dans Vie au village.</small>}
      {!cards.some(matches) && <p role="status">Aucune aventure trouvée. Essayez un autre nom.</p>}
      {groups.map(
        (title, i) =>
          cards.slice(offsets[i], offsets[i + 1]).some(matches) && (
            <div className={styles.group} key={title}>
              <h2>{title}</h2>
              <div className={styles.tiles}>
                {cards
                  .slice(offsets[i], offsets[i + 1])
                  .filter(matches)
                  .map(([kind, title, detail, Icon, idx]) => (
                    <button
                      key={kind}
                      aria-label={title}
                      onClick={() =>
                        open(
                          kind === "field" ? { kind, initial: regionIndex(save.activeUniverseId) } : { kind },
                        )
                      }
                      style={
                        {
                          "--art": artwork(UNIVERSES[idx].image),
                          "--shade": UNIVERSES[idx].accent,
                        } as CSSProperties
                      }
                    >
                      <Icon />
                      <span>
                        <b>{title}</b>
                        <small>{detail}</small>
                      </span>
                      <ChevronRight size={17} />
                    </button>
                  ))}
              </div>
            </div>
          ),
      )}
      <div className={styles.cinema}>
        <h2>
          <Clapperboard size={21} /> Cinématiques
        </h2>
        <div>
          {UNIVERSES.map((w) => (
            <button
              key={w.id}
              disabled={w.unlockAt > save.totalSteps}
              style={{ backgroundImage: artwork(w.image) }}
              onClick={() => open({ kind: "film", world: w })}
              aria-label={"Revoir · " + w.name}
            >
              {w.unlockAt > save.totalSteps ? <LockKeyhole /> : <Play />}
              <span>{w.name}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
export function SeasonPanel({ save, commit, open, quiet }: Editor) {
  const { season: s } = save;
  const active = s.period % 4;
  const [id, select] = useState(active),
    [path, change] = useState<number[]>([]);
  const event = seasons[id],
    won = s.awards.includes(s.period);
  const preview = id !== active;
  const [signal, inspect] = useState(s.steps >= thresholds[1] ? 1 : 0);
  const ready = s.steps >= thresholds[2];
  const lit = ready
    ? path.reduce((mask, rune) => mask | (1 << rune), 0)
    : s.steps >= thresholds[signal]
      ? 1 << signal
      : 0;
  function draw(n: number) {
    if (!ready) {
      inspect(n);
      playCue("star");
      return;
    }
    const next = path.concat(n);
    const updated = earnSeason(save, next);
    change(next);
    if (updated !== save) {
      commit(decorate(updated, { effect: id }));
      playCue("reward");
    } else playCue("star");
  }
  return (
    <div className={styles.panel}>
      <div className="eyebrow">Brèches de saison</div>
      <h2>{event.land}</h2>
      <div className={styles.tabs}>
        {seasons.map((item, n) => (
          <button key={item.name} aria-pressed={id === n} onClick={() => select(n)}>
            {item.name}
            {n === active ? " ✦" : ""}
          </button>
        ))}
      </div>
      <div className={styles.sky}>
        <Seasonscape
          id={id}
          quiet={quiet}
          steps={preview ? undefined : s.steps}
          lit={preview ? 0 : lit}
          won={!preview && won}
        />
      </div>
      {preview ? (
        <>
          <p>
            Cette brèche s’ouvre en {["décembre", "mars", "juin", "septembre"][id]}. {event.story}
          </p>
          <button className="action-row" onClick={() => select(active)}>
            Retour à la saison en cours <ChevronRight />
          </button>
        </>
      ) : won ? (
        <>
          <p>{event.outro}</p>
          <h3>
            {event.gift} <Reward {...seasonPrize} />
          </h3>
          <button className="gold" onClick={() => open({ kind: "village" })}>
            Voir au refuge
          </button>
        </>
      ) : (
        <>
          <div className={styles.prize}>
            <span>{fmt(s.steps)} / 1 500 pas</span>
            <Reward {...seasonPrize} />
          </div>
          <p>{event.story}</p>
          <div className={styles.runes}>
            {event.runes.map((rune, n) => (
              <button
                key={rune}
                disabled={s.steps < thresholds[n] || path.includes(n)}
                data-on={!!(lit & (1 << n))}
                onClick={() => draw(n)}
              >
                <b>
                  {path.includes(n) ? (
                    path.indexOf(n) + 1
                  ) : s.steps < thresholds[n] ? (
                    <LockKeyhole size={17} />
                  ) : (
                    <Sparkles size={18} />
                  )}
                </b>
                {rune}
                <small>{fmt(thresholds[n])} pas</small>
              </button>
            ))}
          </div>
          {!ready ? (
            <p role="status">
              {s.steps >= thresholds[0]
                ? event.signals[signal]
                : "Faites avancer la barque depuis Voyage. Les pas détectés et simulés dans tous les mondes ouvrent les trois sceaux."}
              {s.steps >= thresholds[0] && (
                <small style={{ display: "block", marginTop: 8 }}>
                  Touchez un sceau pour lire son récit. Énigme à 1 500 pas.
                </small>
              )}
            </p>
          ) : (
            <>
              <p role="status">
                {path.length === 3
                  ? "Les lumières vacillent. Reprenez la séquence. "
                  : "Touchez les sceaux dans l’ordre. "}
                {event.clue}
              </p>
              <button className="action-row" disabled={!path.length} onClick={() => change([])}>
                <Undo2 size={17} />
                Effacer le tracé
              </button>
            </>
          )}
          <small>Décor exclusif du refuge · {event.gift}</small>
        </>
      )}
    </div>
  );
}
export function Builder({ save, commit, quiet }: Editor) {
  const [slot, pick] = useState(0),
    [mode, view] = useState(0);
  const v = save.village,
    lot = v.plots[slot],
    guest = v.residents[slot],
    yieldToday = harvestValue(save);
  const [message, setMessage] = useState("");
  function apply(s: GameSave, msg: string) {
    if (s !== save) {
      commit(s);
      playCue("reward");
      setMessage(msg);
    }
  }
  return (
    <div className={styles.panel}>
      <div className="eyebrow">Atelier du refuge</div>
      <h2>Les trois terrasses</h2>
      <div className={styles.sky}>
        <RefugeScene
          village={v}
          level={save.refuge.refugeLevel}
          observatory={save.refuge.observatoryLevel}
          completed={completedWorlds(save).map((w) => w.id)}
          reducedMotion={quiet}
        />
      </div>
      <div className={styles.tabs}>
        {plotNames.map((name, i) => (
          <button
            key={name}
            onClick={() => {
              pick(i);
              setMessage("");
            }}
            aria-pressed={slot === i}
          >
            {i + 1} · {name}
          </button>
        ))}
      </div>
      <div className={styles.prize}>
        <b>
          {lot === null ? "Terrain libre" : buildings[lot].name}
          {guest ? " · " + resident(guest) : ""}
        </b>
        <span>
          <Pixel name="leaf" size={18} />
          {fmt(save.leaves)}
        </span>
      </div>
      <div className={styles.tabs}>
        {["Bâtir", "Habitants", "Décorer"].map((item, i) => {
          const Icon = [Wrench, House, Palette][i];
          return (
            <button
              aria-pressed={mode === i}
              key={item}
              onClick={() => {
                view(i);
                setMessage("");
              }}
            >
              <Icon size={16} />
              {item}
            </button>
          );
        })}
      </div>
      {message && (
        <div className={styles.message} role="status">
          {message}
        </div>
      )}
      {mode === 0 ? (
        <>
          <div className={styles.catalog}>
            {buildings.map(({ name, cost, leaves, sparks }, i) => {
              const Icon = icons[i],
                owned = v.owned.includes(i),
                placed = v.plots.indexOf(i);
              return (
                <button
                  key={name}
                  disabled={lot === i || (!owned && save.leaves < cost)}
                  aria-pressed={lot === i}
                  onClick={() => apply(place(save, slot, i), name + " · " + plotNames[slot])}
                >
                  <Icon />
                  <span>
                    <b>{name}</b>
                    <small>
                      {lot === i
                        ? "Sur place"
                        : placed !== -1
                          ? "Déplacer du site " + (placed + 1)
                          : owned
                            ? "Installer"
                            : cost + " feuilles"}
                    </small>
                  </span>
                  <small>
                    +{leaves || sparks}
                    <Pixel name={leaves ? "leaf" : "crystal"} size={14} />
                  </small>
                </button>
              );
            })}
          </div>
          <small>
            Revenu par jour avec un habitant. Changer de bâtiment le garde en réserve. Déplacement et
            réinstallation gratuits.
          </small>
          {lot !== null && (
            <button
              className="action-row"
              onClick={() => apply(place(save, slot, null), "Bâtiment rangé. L’habitant peut être réinvité.")}
            >
              Mettre en réserve <ChevronRight />
            </button>
          )}
        </>
      ) : mode === 1 ? (
        <>
          {lot === null ? (
            <p>Installez un bâtiment sur cette terrasse pour accueillir un habitant.</p>
          ) : !save.resolvedEncounters.length ? (
            <p>Répondez à une première rencontre pour inviter un habitant.</p>
          ) : (
            <>
              <div className={styles.catalog}>
                {save.resolvedEncounters.map((id) => (
                  <button
                    key={id}
                    aria-pressed={guest === id}
                    onClick={() =>
                      apply(
                        host(save, slot, id === guest ? null : id),
                        guest === id ? "Invitation retirée." : resident(id) + " a rejoint la terrasse.",
                      )
                    }
                  >
                    <span className={styles.mini} style={{ backgroundImage: artwork(portrait(id)) }} />
                    <span>
                      {resident(id)}
                      <small>
                        {guest === id ? "Retirer" : v.residents.includes(id) ? "Déplacer" : "Inviter"}
                      </small>
                    </span>
                  </button>
                ))}
              </div>
              {guest && (
                <p>
                  <Heart size={16} /> {resident(guest)} · « {buildings[lot].description} »
                </p>
              )}
            </>
          )}
          <button
            className="gold"
            disabled={!v.residents.some(Boolean) || v.collected >= save.dateKey}
            onClick={() => apply(harvest(save), "Récolte déposée dans votre bourse.")}
          >
            {v.collected >= save.dateKey ? "Récolté aujourd’hui" : "Tout récolter"}
            {v.residents.some(Boolean) && <Reward {...yieldToday} />}
          </button>
          <small>Une seule récolte par jour pour toutes les terrasses habitées.</small>
        </>
      ) : (
        <>
          <h3>Boiseries</h3>
          <div className={styles.tabs}>
            {palettes.map((label, i) => (
              <button
                key={label}
                onClick={() => apply(decorate(save, { color: i }), label)}
                aria-pressed={v.color === i}
              >
                {label}
              </button>
            ))}
          </div>
          <h3>Décors de saison</h3>
          <button
            className="action-row"
            onClick={() => apply(decorate(save, { effect: null }), "Décor retiré.")}
          >
            Sans décor
          </button>
          {seasons.map(({ gift, name }, i) => (
            <button
              className="action-row"
              key={gift}
              disabled={!save.season.awards.some((p) => p % 4 === i)}
              onClick={() => apply(decorate(save, { effect: i }), gift)}
            >
              {name} · {gift}{" "}
              {v.effect === i ? (
                <Sparkles />
              ) : save.season.awards.some((p) => p % 4 === i) ? (
                <ChevronRight />
              ) : (
                <LockKeyhole />
              )}
            </button>
          ))}
        </>
      )}
    </div>
  );
}
