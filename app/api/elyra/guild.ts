import { change, digest, token } from "./storage";
import { check, code, counter, nickname, type Form } from "./input";
import { type GuildView, maxSteps, beginRaid, hit, blow, energy, upgrades, upgradeCost } from "../../guildModel";

type Member = Omit<GuildView["members"][number], "mine"> & { id: string };
type Guild = Omit<GuildView, "invite" | "leader" | "members"> & { members: Member[] };

export function guild(body: Form) {
  const { action } = body;
  const invite = action === "guildCreate" ? token(12) : code(body.invite, 24);
  const id = digest(code(body.member, 32));
  return change<Guild>("guild:" + invite, (g) => {
    if (action === "guildCreate") {
      check(!g, 409);
      check(typeof body.discovery === "boolean");
      g = {
        title: nickname(body.title),
        discovery: body.discovery,
        steps: 0,
        timber: 0,
        hall: 0,
        tower: 0,
        raid: beginRaid(0),
        revision: 0,
        members: [],
      };
    }
    check(g, 404, "Invitation inconnue ou guilde dissoute.");
    const member = g.members.find((m) => m.id === id);
    if (action === "guildCreate" || action === "guildJoin") {
      if (!member) {
        const name = nickname(body.name);
        check(g.members.length < 12, 409, "La guilde compte déjà douze voyageurs.");
        check(
          !g.members.some((m) => m.name.toLowerCase() === name.toLowerCase()),
          409,
          "Ce pseudo est déjà pris.",
        );
        g.members.push({ id, name, spent: 0, damage: 0, motion: 0, demo: 0 });
        g.revision++;
      }
    } else {
      check(member, 403, "Ce navigateur n’est plus membre de la guilde.");
      if (action === "guildClose") {
        check(g.members[0] === member, 403, "Seule la personne à la tête de la guilde peut la dissoudre.");
        return { value: null, reply: {} };
      }
      if (action === "guildLeave") {
        // Contributions stay with the guild, scrub all attribution to the departing member.
        g.members = g.members.filter((m) => m.id !== id);
        if (g.raid.mark === member.name) g.raid.mark = null;
        if (g.raid.last?.name === member.name) g.raid.last = null;
        g.revision++;
        return { value: g.members.length ? g : null, reply: {} };
      }
      const before = member.motion + member.demo;
      member.motion = Math.min(maxSteps, Math.max(member.motion, counter(body.motion)));
      if (g.discovery) member.demo = Math.min(maxSteps, Math.max(member.demo, counter(body.demo)));
      const delta = member.motion + member.demo - before;
      g.timber += Math.floor((g.steps + delta) / 100) - Math.floor(g.steps / 100);
      g.steps += delta;
      if (delta) g.revision++;
      // Only the expected turn or building level can consume resources. A
      // concurrent sync never invalidates another player's unrelated action.
      const stale = "La guilde a avancé. Vérifiez le dernier état avant de rejouer.";
      if (action === "guildUpgrade") {
        const kind = body.kind;
        check(kind === "hall" || kind === "tower");
        check(counter(body.level) === g[kind], 409, stale);
        const cost = upgradeCost(g, kind);
        check(g[kind] < upgrades[kind].max && g.timber >= cost, 409, "Amélioration indisponible.");
        g.timber -= cost;
        g[kind]++;
        g.revision++;
      } else if (action === "guildHit") {
        const attack = body.attack;
        check(attack === "strike" || attack === "pierce" || attack === "echo");
        check(
          g.raid.hp > 0 && counter(body.stage) === g.raid.stage && counter(body.turn) === g.raid.turn,
          409,
          stale,
        );
        const { cost } = blow(g, g.raid, member.name, attack);
        check(energy(member) >= cost, 409, "Marchez encore pour charger cette attaque.");
        const next = hit(g, g.raid, member.name, attack);
        member.spent += cost;
        member.damage += g.raid.hp - next.hp;
        g.raid = next;
        if (!next.hp) g.timber += 6;
        g.revision++;
      } else if (action === "guildNext") {
        check(g.raid.hp === 0 && counter(body.stage) === g.raid.stage, 409, stale);
        g.raid = beginRaid(g.raid.stage + 1);
        g.revision++;
      } else check(action === "guildSync");
    }
    const reply: GuildView = {
      ...g,
      invite,
      leader: g.members[0].id === id,
      members: g.members.map(({ id: key, ...stats }) => ({ ...stats, mine: key === id })),
    };
    return { value: g, reply };
  });
}
