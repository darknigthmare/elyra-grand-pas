"use client";

import { useState, type CSSProperties } from "react";
import {
  ArrowLeft,
  Check,
  LockKeyhole,
  Shield,
  Sword,
  Sparkles,
  Heart,
  Footprints,
  Trophy,
  ShieldCheck,
  FlaskConical,
} from "lucide-react";
import { UNIVERSES, UNIVERSE_BY_ID, type UniverseId } from "./gameData";
import { artwork, fmt, Reward } from "./Art";
import { playCue } from "./soundscape";
import type { GameSave } from "./gameEngine";
import { DressedSprite } from "./DressedSprite";
import {
  accompany,
  activeCompanion,
  allies,
  assist,
  canChallenge,
  COST,
  duelOf,
  equip,
  friends,
  guardians,
  intent,
  leaveBattle,
  lost,
  MAX_TURNS,
  PRIZE,
  rankOf,
  recruitable,
  RESERVE,
  retry,
  slots,
  stages,
  startBattle,
  stats,
  takeTurn,
  type Action,
  type FriendId,
  type Slot,
} from "./rpg";
import { benefits, type Benefits } from "./forge";
import s from "./adventure.module.css";

type Party = { save: GameSave; commit: (s: GameSave) => void };
type Section = "boss" | "gear" | "friends";
const slotName = { weapon: "Arme", armor: "Armure", skin: "Parure" };

// The paintings use a mirrored half-grid, with a different palette per world.
// Each row extends from the left silhouette to the centre line.
const masks: Record<UniverseId, string> = {
  "vallee-elyra": `
..g.....g
..g..g..wg
..gw.g..gg
.ggggg..g
..ssgw.gg
....ggwg..c
.....ggsg.kc
.kccc.gskccs
..kssskcsggg
...kkkcdsgww
.....kssccgg
.....kddscgg
......kwwdcc
......kdgwcs
.......ksdss
.......kcssc
......sscscc
.....ksdcsdk
.......kccdk
........kdcc
.........kkk`,
  "royaumes-couronne": `
...........g
.g......g.gw
.gw....gw.gw
.ggw..gg.ggg
..ggw.g.gggd
..kgskscsdsc
..ksdccsccsc
.k.ksccddssc
.kkksddwgdds
.kccssddgwdd
..kcsccsdscc
....ksdscscc
.gkkdccccccd
.ggssdsdkksd
.gsgscccsdss
..kdggwgsddd
.kcckkkkwkkd
..kkksddggdd
....kscssscc
.......kdsds`,
  "neo-arcadia": `
.....c
.....w....cc
.....c...wcc
.....d.....d
.k....kkkkkk
.ks..kdssccc
.kcskscccwgg
.kwcksdssccc
.kkdkddkkkkk
ksckkcskcwww
kwckkcckcwcc
ksckksskcwcc
.kkdkddkkkkk
.kccsccsdssg
.ks..kgggccc
.k....kkkkkk
.....ck..ssd
.....w...kcc
.....c.....w`,
  "noctis-hollow": `
...........g
..........gw
....g.....gg
....gg...ksg
.....wg.kcss
.....kgswccc
....kscgccss
....ksgcsssd
...ksgcsdddk
...kscsdkkkd
..kscsdkwwkd
..kscsdksgwd
..kscsdkkdkd
.kcsssddkkkd
.kscssdddkdd
.ksscdsgdkkd
ksdsccksggkg
kdkscckcssgc
k.kcs.kcdscw
..kc..kdkscc
..s...k..ksc
.....c....ks`,
  "helios-9": `
.......cc...
....cg.sc.cc
....gg..kscc
.......kswgg
.kcck.kccccc
kcsskksdsdcc
kssskdcskkkk
.kkkksckkscc
.gwkkcskscww
.ggkkcskscwc
.kkkksckkscc
kssskdcskkkk
kcscskssssds
.kccckdcccss
.....kkdkkkg
..kk.ksskggw
.kdkscckssss
.kcssckkdckc
.kccskkdccks
..ggkk.kkkdd
.......cc.kk`,
  "xibalba-verte": `
.......gg..g
....kk.gg.gw
...ksck.kscc
..ksggckccss
..kcdsccsggc
..kccsdcscds
..kdsccscdsd
..kcssddsgcc
.kcsscdddscc
kcsdssdcwddd
.ksdscsdgwcc
..kdsccskddc
...kscscdscc
..kcccsscdkk
.ksssscdsccs
...kcssggkdd
....ksdwgkkk
.....kdwgkds
.......gkssc
........kkkk`,
  aetheria: `
...........w
..c.......wg
..cw.....wgg
..ccw...gsgg
...ccc.gwccs
c..scckscsgc
cw..kscggsgw
ccwwkdcsgscc
.scckccsccgs
..kskdssddcs
cc..kcdwwddc
.cckscdsgwds
..kkccdksdss
...kcsckdscc
..ksckskddsc
.kcskscskddd
.kcksccsgkkk
..k.kscskgcg
....kcckdsgw
....kc.kcdsg
.......ckdsd
.........ksc`,
};
const pets = {
  mousse: `
.....kcc
..kc.kcw
..ksckcs
...kscss
...kgggg
..kgcsgc
.kcskdds
kcskwkwg
ksskdkgg
.kkkggww
..ksccgg
..kssccg
...kddss
...kggkk`,
  pico: `
....cc
....w
....d.kk
..kkkscc
.kcswccc
.kddkkkk
ckdkwcck
ckdkccck
.kddkkkk
.kccsddg
..kkkscc
..cw.kdd
..c...gc`,
  nova: `
.......c
.c....cw
.cc..kcw
.cwckcss
.kscscwc
.kssccsg
..kcdwkc
..ksggwg
.kcsccgg
kcsscsgg
..kksscc
..cskscc
.cw..kcs
.c....cc`,
};
const items = {
  weapon: `
.......k
......kw
......kw
......kw
......kw
......kw
......kw
......kw
......kw
...gc.kw
...kcckg
....ksgw
......ks
......kd
......kg`,
  armor: `
.......g
....gggw
..kgwccc
..kgccss
..kgcssd
..kgcsdg
..kgsdgw
..kgcsdg
..kgcssd
...kgcss
....kgss
.....kgc
......kg
.......k`,
  skin: `
.......g
..g...gw
..wg..gg
..kgcggw
...kgccg
...kgscg
...kgcsg
...kgggg
....kkkk`,
};

function mosaic(grid: string, light: string, shadow: string) {
  const palette: Record<string, string> = {
    k: "#111028",
    d: "#272442",
    s: shadow,
    c: light,
    w: "#fffef6",
    g: "#ffce69",
  };
  const rows = grid.trim().split("\n");
  const width = Math.max(...rows.map((r) => r.length));
  const size = Math.max(width * 2, rows.length);
  const x0 = Math.floor(size / 2);
  const y0 = Math.floor((size - rows.length) / 2);
  const body: Record<string, string> = {};
  rows.forEach((row, y) =>
    [...row].forEach((glyph, x) => {
      if (!palette[glyph]) return;
      const square = "v1h1v-1Z";
      body[glyph] =
        (body[glyph] ?? "") +
        "M" +
        (x0 - width + x) +
        " " +
        (y + y0) +
        square +
        "M" +
        (x0 + width - x - 1) +
        " " +
        (y + y0) +
        square;
    }),
  );
  const paths = Object.entries(body)
    .map(([glyph, d]) => '<path fill="' + palette[glyph] + '" d="' + d + '"/>')
    .join("");
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" width="' +
    size +
    '" height="' +
    size +
    '" viewBox="0 0 ' +
    size +
    " " +
    size +
    '" shape-rendering="crispEdges">' +
    paths +
    "</svg>";
  return "data:image/svg+xml," + encodeURIComponent(svg);
}

export const sprites = Object.fromEntries(
  UNIVERSES.map(({ id }) => {
    const g = guardians[id];
    const draw = (sprite: string) => mosaic(sprite, g.color, g.shade);
    return [
      id,
      { boss: draw(masks[id]), weapon: draw(items.weapon), armor: draw(items.armor), skin: draw(items.skin) },
    ];
  }),
);
const followers = {
  lume: "/portraits/lume.svg",
  mousse: mosaic(pets.mousse, friends.mousse.color, "#27816e"),
  pico: mosaic(pets.pico, friends.pico.color, "#247bcd"),
  nova: mosaic(pets.nova, friends.nova.color, "#ba56c4"),
};
export function companionSprite(id: FriendId) {
  return followers[id];
}
function tint(color: string) {
  return { "--glow": color } as CSSProperties;
}
function icon(src: string) {
  return { backgroundImage: artwork(src) };
}

function Familiar({ id, rank }: { id: FriendId; rank: number }) {
  return (
    <i
      className={s.pet}
      data-rank={rank}
      style={{ ...icon(companionSprite(id)), ...tint(friends[id].color) }}
    />
  );
}

export function TravelerStyle({ save }: { save: GameSave }) {
  const friend = activeCompanion(save);
  const { skin, weapon, armor } = save.rpg;
  if (!friend && !skin && !weapon && !armor) return null;
  return (
    <>
      {friend && (
        <div className={friend === "lume" ? "lume" : s.follow}>
          <Familiar id={friend} rank={rankOf(save.rpg.bonds[friend])} />
        </div>
      )}
      {skin && !save.wardrobe.hat && (
        <i className={s.crown} style={{ ...icon(sprites[skin].skin), ...tint(guardians[skin].color) }} />
      )}
      {weapon && <i className={s.blade} style={icon(sprites[weapon].weapon)} />}
      {armor && <i className={s.mail} style={icon(sprites[armor].armor)} />}
    </>
  );
}

function spellText(id: FriendId, rank: number, kit?: Benefits) {
  const { heal, hit, focus } = assist(id, rank, kit);
  return [hit && hit + " dégâts", heal && "+" + heal + " PV", focus && "+" + focus + " ◆"]
    .filter(Boolean)
    .join(" · ");
}
function Companions({ save, commit }: Party) {
  const active = activeCompanion(save);
  const [id, select] = useState<FriendId>(active ?? "mousse");
  const pet = friends[id];
  const bond = save.rpg.bonds[id];
  const rank = rankOf(bond);
  const chosen = id === active;
  const allowed = recruitable(save, id);
  const lock =
    id === "lume"
      ? save.resolvedEncounters.includes("lume")
        ? "Lume a pris la rivière. Vous vous retrouverez à la Porte de l’Aube."
        : "Rencontrez Lume et donnez-lui son nom dans la Vallée."
      : "Encore " + fmt(pet.steps - save.totalSteps) + " pas pour faire connaissance.";
  return (
    <section style={tint(pet.color)}>
      <div className={s.kicker}>
        Compagnons · {allies.filter((x) => recruitable(save, x)).length}/{allies.length}
      </div>
      <div className={s.scene} style={{ backgroundImage: artwork(UNIVERSES[allies.indexOf(id) * 2].image) }}>
        <div className={s.halo} key={id}>
          <Familiar id={id} rank={rank} />
        </div>
        <h2>{pet.name}</h2>
        <small>
          {pet.forms[rank]} · Stade {rank + 1}
        </small>
      </div>
      <div className={s.party}>
        {allies.map((x) => (
          <button key={x} aria-pressed={x === id} onClick={() => select(x)}>
            <Familiar id={x} rank={rankOf(save.rpg.bonds[x])} />
            <span>{friends[x].name}</span>
            {active === x ? <Check size={14} /> : !recruitable(save, x) ? <LockKeyhole size={12} /> : null}
          </button>
        ))}
      </div>
      {allowed ? <blockquote>« {pet.lines[rank]} »</blockquote> : <div className={s.note}>{lock}</div>}
      <div className={s.list}>
        {stages.map((at, i) => (
          <div className={s.stage} data-current={i === rank} key={at}>
            <span>
              {pet.forms[i]}
              <strong>{spellText(id, i, benefits(save.workshop))}</strong>
            </span>
            <span>{i === rank && allowed ? pet.skill : fmt(at) + " pas"}</span>
          </div>
        ))}
      </div>
      <div className={s.note}>
        {allowed
          ? (rank === 2 ? "Lien au maximum." : fmt(bond) + " / " + fmt(stages[rank + 1]) + " pas ensemble.") +
            " Sa compétence interrompt le gardien une fois par duel."
          : "La marche en duo renforce la compétence du compagnon."}
      </div>
      {allowed && (
        <button
          className="gold"
          disabled={!!save.rpg.battle}
          onClick={() => commit(accompany(save, chosen ? null : id))}
        >
          {chosen ? "Marcher en solo" : "Partir avec " + pet.name}
        </button>
      )}
    </section>
  );
}

function Wardrobe({ save, commit }: Party) {
  const [slot, setSlot] = useState<Slot>("weapon");
  const { rpg } = save;
  const hero = stats(rpg, benefits(save.workshop));
  return (
    <section>
      <div className={s.kicker}>
        Reliques · {rpg.victories.length * 3}/{UNIVERSES.length * 3}
      </div>
      <div
        className={s.scene}
        style={{ backgroundImage: artwork(UNIVERSE_BY_ID[save.activeUniverseId].image) }}
      >
        <div className={s.preview}>
          <TravelerStyle save={save} />
          <DressedSprite wardrobe={save.wardrobe} />
        </div>
        <div className={s.summary}>
          <span>
            <Sword size={16} /> Frappe <b>{hero.strike}</b>
          </span>
          <span>
            <Sparkles size={16} /> Déferlante <b>{hero.burst}</b>
          </span>
          <span>
            <Heart size={16} /> Vie <b>{hero.life}</b>
          </span>
          <span>
            <Shield size={16} /> Protection <b>{hero.defense}</b>
          </span>
        </div>
      </div>
      <div className={s.tabs}>
        {slots.map((x) => (
          <button key={x} aria-pressed={slot === x} onClick={() => setSlot(x)}>
            {slotName[x]}
          </button>
        ))}
      </div>
      <div className={s.note}>
        {slot === "skin"
          ? "Portez un diadème aux couleurs du gardien."
          : "Gagnez un duel pour débloquer les trois reliques du gardien."}
      </div>
      <div className={s.list}>
        {UNIVERSES.map((w) => {
          const g = guardians[w.id];
          const owns = rpg.victories.includes(w.id);
          const wearing = rpg[slot] === w.id;
          const description =
            slot === "weapon"
              ? "+" + g.power + " frappe · +" + g.burst + " déferlante"
              : slot === "armor"
                ? "+" + g.vitality + " PV · +" + g.defense + " protection"
                : w.name;
          return (
            <button
              className={s.piece}
              key={w.id}
              style={tint(g.color)}
              aria-pressed={wearing}
              disabled={!owns || !!rpg.battle}
              onClick={() => commit(equip(save, slot, wearing ? null : w.id))}
            >
              <i style={icon(sprites[w.id][slot])} />
              <span>
                {g[slot]}
                <small>{owns ? description : g.name}</small>
              </span>
              {owns ? <strong>{wearing ? "Retirer" : "Équiper"}</strong> : <LockKeyhole size={17} />}
            </button>
          );
        })}
      </div>
    </section>
  );
}

function Meter({ name, hp, max }: { name: string; hp: number; max: number }) {
  return (
    <div className={s.meter}>
      <span>
        {name}{" "}
        <b>
          {hp} / {max}
        </b>
      </span>
      <div>
        <i style={{ width: (hp * 100) / max + "%" }} />
      </div>
    </div>
  );
}

function Duel({ save, commit }: Party) {
  const { rpg } = save;
  const [confirm, ask] = useState(false);
  const battle = rpg.battle!;
  const duel = duelOf(rpg)!;
  const { id, friend, rank } = battle;
  const boss = guardians[id];
  const hero = stats(rpg);
  const move = intent(battle, duel);
  const exposed = move.kind === "exposed";
  const breach = exposed ? (battle.kit?.breach ?? 0) : 0;
  const { tonic, clarity } = save.workshop.inventory;
  const won = duel.boss === 0;
  const failed = lost(duel);
  const over = won || failed;
  const info = [
    duel.dealt && duel.dealt + " infligés",
    duel.taken && duel.taken + " reçus",
    duel.healed && "+" + duel.healed + " PV",
    duel.drained && "gardien +" + duel.drained + " PV",
  ]
    .filter(Boolean)
    .join(" · ");
  function act(action: Action) {
    ask(false);
    const next = takeTurn(save, action);
    const result = duelOf(next.rpg)!;
    playCue(result.boss === 0 ? "finish" : lost(result) ? "error" : action === "strike" ? "step" : "star");
    commit(next);
  }
  return (
    <section style={tint(boss.color)}>
      <div className={s.kicker}>
        {won ? "Victoire" : failed ? "Défaite" : "Duel"} ·{" "}
        {over ? duel.turn + " tours" : duel.turn + 1 + " / " + MAX_TURNS}
      </div>
      <div className={s.scene} style={{ backgroundImage: artwork(UNIVERSE_BY_ID[id].image) }}>
        <i className={s.monster} style={icon(sprites[id].boss)} data-fierce={move.rage && !won} />
        {duel.dealt > 0 && (
          <b key={duel.turn} className={s.blow}>
            −{duel.dealt}
          </b>
        )}
        <h2>{boss.name}</h2>
        {!over && <Meter name={move.rage ? "Fureur" : "Gardien"} hp={duel.boss} max={boss.life} />}
      </div>
      {over ? (
        <div className={s.result} role="status">
          <h3>
            {won ? "Gardien apaisé" : duel.hp === 0 ? "Votre énergie s’épuise" : "Le gardien vous échappe"}
          </h3>
          <div>
            {won
              ? boss.release
              : "Alternez frappe et garde pour charger la déferlante. Interrompez les coups les plus puissants."}
          </div>
          {won &&
            (battle.rematch ? (
              <small>Entraînement terminé · Récompenses déjà obtenues</small>
            ) : (
              <>
                <Reward {...PRIZE} />
                <div className={s.drops}>
                  {slots.map((slot) => (
                    <span key={slot}>
                      <i style={icon(sprites[id][slot])} />
                      {boss[slot]}
                    </span>
                  ))}
                </div>
                <small>Revenez aux gardiens puis ouvrez Reliques pour vous équiper.</small>
              </>
            ))}
          {failed && (
            <button className="gold" onClick={() => commit(retry(save))}>
              Réessayer gratuitement
            </button>
          )}
          <button className={won ? "gold" : s.back} onClick={() => commit(leaveBattle(save))}>
            Retour aux gardiens
          </button>
        </div>
      ) : (
        <>
          <div className={s.status}>
            <Meter name="Vous" hp={duel.hp} max={hero.life} />
            <div className={s.focus}>
              Concentration
              <span aria-label={duel.focus + " sur 3"}>
                {"◆".repeat(duel.focus) + "◇".repeat(3 - duel.focus)}
              </span>
            </div>
          </div>
          <div className={s.intent} role="status">
            <strong>
              {move.name} · {Math.max(0, move.hit - hero.defense)} dégâts
            </strong>{" "}
            {move.hint}
            <small>{duel.turn ? info || "Aucun dégât ce tour." : "À vous de jouer avant le gardien."}</small>
          </div>
          <div className={s.moves}>
            <button onClick={() => act("strike")}>
              <Sword />
              Frappe
              <small>
                {move.kind === "wall" ? 0 : hero.strike * (exposed ? 2 : 1) + breach} dégâts · +1 ◆
              </small>
            </button>
            <button onClick={() => act("guard")}>
              <ShieldCheck />
              Garde
              <small>
                {move.kind === "pierce" ? "Percée !" : battle.kit?.guardHeal ? "Bloque +2 PV" : "Bloque"} · +
                {battle.kit?.guardFocus ?? 1} ◆
              </small>
            </button>
            <button disabled={duel.focus < 2} onClick={() => act("burst")}>
              <Sparkles />
              Déferlante<small>{hero.burst * (exposed ? 2 : 1) + breach} dégâts · −2 ◆</small>
            </button>
            {friend ? (
              <button disabled={duel.used} onClick={() => act("assist")}>
                <Familiar id={friend} rank={rank} />
                {friends[friend].name}
                <small>{duel.used ? "Déjà appelé" : spellText(friend, rank, battle.kit)}</small>
              </button>
            ) : (
              <small>Partez avec un compagnon pour obtenir son aide.</small>
            )}
          </div>
          {battle.kit &&
            !!(tonic || clarity || duel.drank) &&
            (duel.drank ? (
              <div className={s.note}>Potion utilisée pour ce duel.</div>
            ) : (
              <>
                <div className={s.note}>Une potion par duel. Elle bloque le coup et prend un tour.</div>
                <div className={s.moves}>
                  <button onClick={() => act("tonic")} disabled={!tonic || duel.hp === hero.life}>
                    <FlaskConical />
                    Vie × {tonic}
                    <small>+16 PV</small>
                  </button>
                  <button onClick={() => act("clarity")} disabled={!clarity || duel.focus === 3}>
                    <FlaskConical />
                    Lune × {clarity}
                    <small>Restaure les 3 ◆</small>
                  </button>
                </div>
              </>
            ))}
          <div className={s.note}>
            La déferlante et l’aide d’un compagnon interrompent toute attaque. À mi-vie, le gardien entre en
            fureur.
          </div>
          {confirm ? (
            <div className={s.tabs}>
              <button onClick={() => ask(false)}>Poursuivre</button>
              <button onClick={() => commit(leaveBattle(save))}>Abandonner</button>
            </div>
          ) : (
            <button className={s.back} onClick={() => ask(true)}>
              <ArrowLeft size={16} /> Quitter le duel
            </button>
          )}
        </>
      )}
    </section>
  );
}

function Guardians({ save, commit }: Party) {
  const { rpg } = save;
  const [id, select] = useState(save.activeUniverseId);
  const world = UNIVERSE_BY_ID[id];
  const boss = guardians[id];
  const cleared = rpg.victories.includes(id);
  const ready = canChallenge(save, id);
  return (
    <section style={tint(boss.color)}>
      <div className={s.kicker}>
        Gardiens · {rpg.victories.length}/{UNIVERSES.length}
      </div>
      <div className={s.scene} style={{ backgroundImage: artwork(world.image) }}>
        <i className={s.monster} key={id} style={icon(sprites[id].boss)} />
        <h2>{boss.name}</h2>
        <small>
          {world.name} · {boss.life} PV
        </small>
      </div>
      <div className={s.pager}>
        {UNIVERSES.map((w) => (
          <button
            key={w.id}
            aria-label={guardians[w.id].name}
            aria-pressed={w.id === id}
            onClick={() => select(w.id)}
            title={w.name}
          >
            {rpg.victories.includes(w.id) ? <Trophy size={15} /> : w.chapter.split(" ")[0]}
          </button>
        ))}
      </div>
      <div>{boss.call}</div>
      <div className={s.chest}>
        <strong>{cleared ? "Reliques obtenues" : "Première victoire"}</strong>
        {!cleared && <Reward {...PRIZE} />}
        <div className={s.drops}>
          {slots.map((slot) => (
            <span key={slot}>
              <i style={icon(sprites[id][slot])} />
              {boss[slot]}
            </span>
          ))}
        </div>
      </div>
      <div className={s.energy}>
        <Footprints size={17} /> Élan{" "}
        <b>
          {fmt(rpg.charge)} / {fmt(RESERVE)}
        </b>
      </div>
      {ready && rpg.charge >= COST ? (
        <button
          className="gold"
          onClick={() => {
            playCue("encounter");
            commit(startBattle(save, id));
          }}
        >
          {cleared ? "Rejouer" : "Défier"} · {COST} d’élan
        </button>
      ) : (
        <div className={s.lock}>
          <LockKeyhole size={17} />
          {!ready
            ? "Rejoignez " +
              world.landmark +
              " · " +
              fmt(save.worldProgress[id].steps) +
              " / " +
              fmt(world.routeGoal) +
              " pas"
            : "Encore " + fmt(COST - rpg.charge) + " pas pour ce duel."}
        </div>
      )}
      <div className={s.note}>
        Chaque pas donne un point d’élan. Les duels sont facultatifs. Vous avez {MAX_TURNS} tours pour
        vaincre. Les essais après une défaite sont gratuits.
      </div>
    </section>
  );
}

export function Adventure({ save, commit, section }: { section: Section } & Party) {
  const [tab, go] = useState(section);
  const props = {
    save,
    commit: (value: GameSave) => {
      if (tab !== "boss") playCue("star");
      commit(value);
    },
  };
  return (
    <div className={s.root}>
      <div className={s.tabs}>
        {(["boss", "friends", "gear"] as const).map((x) => (
          <button key={x} aria-pressed={tab === x} onClick={() => go(x)}>
            {{ boss: "Gardiens", friends: "Alliés", gear: "Reliques" }[x]}
          </button>
        ))}
      </div>
      {save.rpg.battle && tab !== "boss" && (
        <div className={s.note}>Terminez ou quittez le duel en cours pour modifier votre équipe.</div>
      )}
      {tab === "friends" ? (
        <Companions {...props} />
      ) : tab === "gear" ? (
        <Wardrobe {...props} />
      ) : save.rpg.battle ? (
        <Duel {...props} />
      ) : (
        <Guardians {...props} />
      )}
    </div>
  );
}
