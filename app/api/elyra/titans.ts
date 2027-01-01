import { change, digest, token } from "./storage";
import { check, code, counter, nickname, type Form } from "./input";
import {
  isSkill,
  maxMarch,
  perform,
  sharedGoal,
  startBattle,
  status,
  TITANS,
  type TitanParty,
} from "../../titans";

type Member = TitanParty["members"][number] & { id: string };
type Circle = Omit<TitanParty, "members" | "invite" | "voice"> & { members: Member[]; serial: number };

export function titans(body: Form) {
  const { action } = body;
  const invite = action === "titanCreate" ? token(10) : code(body.invite, 20);
  const id = digest(code(body.member, 32));
  return change<Circle>("titans:" + invite, (g) => {
    if (action === "titanCreate") {
      check(!g, 409);
      check(typeof body.discovery === "boolean");
      g = {
        revision: 0,
        serial: 0,
        motion: 0,
        demo: 0,
        won: 0,
        discovery: body.discovery,
        members: [],
        battle: startBattle(0),
      };
    }
    check(g, 404, "Invitation invalide ou cercle fermé.");
    let member = g.members.find((m) => m.id === id);
    if (action === "titanCreate" || action === "titanJoin") {
      check(
        body.discovery === g.discovery,
        409,
        g.discovery
          ? "Ce cercle partage aussi les pas simulés. Cochez cette option si vous êtes d’accord."
          : "Ce cercle accepte uniquement la marche. Décochez les pas simulés.",
      );
      if (!member) {
        const name = nickname(body.name);
        check(g.members.length < 6, 409, "Les six places sont occupées.");
        check(
          !g.members.some((m) => m.name.toLowerCase() === name.toLowerCase()),
          409,
          "Ce nom est déjà pris.",
        );
        member = { id, name, voice: ++g.serial, motion: 0, demo: 0 };
        g.members.push(member);
        g.revision++;
      }
    } else {
      check(member, 403, "Vous ne faites plus partie de ce cercle.");
      if (action === "titanLeave") {
        g.members = g.members.filter((m) => m.id !== id);
        // Keep only the collective contribution and an unlinked voice number.
        g.revision++;
        return { value: g.members.length ? g : null, reply: {} };
      }
      if (action !== "titanSync") {
        // An outdated screen may never spend a second action, even after a retry.
        check(
          counter(body.revision) === g.revision,
          409,
          "Le cercle a joué entre-temps. Actualisez le combat.",
        );
      }
      const motion = Math.max(member.motion, counter(body.motion));
      const demo = g.discovery ? Math.max(member.demo, counter(body.demo)) : 0;
      check(motion + demo <= maxMarch);
      if (motion > member.motion || demo > member.demo) {
        g.motion += motion - member.motion;
        g.demo += demo - member.demo;
        Object.assign(member, { motion, demo });
        g.revision++;
      }
      const b = g.battle;
      if (action === "titanPlay") {
        check(isSkill(body.move));
        check(motion + demo > 0, 409, "Faites au moins un pas pour chanter avec le cercle.");
        check(g.motion + g.demo >= sharedGoal(b.stage), 409, "Le cercle n’a pas encore atteint le colosse.");
        const after = perform(b, body.move, member.voice);
        check(after !== b, 409, "Cette compétence est indisponible.");
        g.battle = after;
        if (after.fear === 0) g.won = Math.max(g.won, b.stage + 1);
        g.revision++;
      } else if (action === "titanRetry" || action === "titanNext") {
        const next = action === "titanNext";
        check(next ? status(b) === "won" && b.stage + 1 < TITANS.length : status(b) === "lost", 409);
        g.battle = startBattle(b.stage + Number(next));
        g.revision++;
      } else check(action === "titanSync");
    }
    const { battle, discovery, motion, demo, revision, won } = g;
    const reply: TitanParty = {
      invite,
      battle,
      discovery,
      motion,
      demo,
      revision,
      won,
      voice: member.voice,
      members: g.members.map(({ name, voice, motion, demo }) => ({ name, voice, motion, demo })),
    };
    return { value: g, reply };
  });
}
