import { worldMonth, worldLimit, total, type Tally, type WorldView } from "../../worldwide";
import { change, digest, token } from "./storage";
import { type Form, check, code, counter } from "./input";

type Participant = Tally & { discovery: boolean };
type Ledger = { view: WorldView; members: Record<string, Participant> };

export function worldwide(body: Form) {
  const { action } = body;
  check(["worldRead", "worldJoin", "worldSync", "worldLeave"].includes(String(action)));
  return change<Ledger>("worldwide", (old) => {
    // Reuse a single ledger, dropping all previous identifiers on rotation.
    const month = worldMonth();
    check(!old || old.view.month <= month, 503, "Horloge du serveur indisponible.");
    const ledger: Ledger =
      old?.view.month === month
        ? old
        : {
            view: { month, revision: 0, participants: 0, motion: 0, demo: 0 },
            members: {},
          };
    const { view, members } = ledger;
    if (action === "worldRead") return { value: ledger, reply: view };
    check(body.month === month, 409, "Cette expédition est terminée. Découvrez la suivante.");
    if (action === "worldJoin") {
      check(typeof body.discovery === "boolean");
      // Bound the size of the monthly compare-and-swap document on Redis.
      check(Object.keys(members).length < 8192, 409, "L’expédition mondiale est complète ce mois-ci.");
      const member = token(16);
      members[digest(member)] = { motion: 0, demo: 0, discovery: body.discovery };
      return { value: ledger, reply: { view, member } };
    }
    const key = digest(code(body.member, 32));
    const mine = members[key];
    // Erasure unlinks previous steps irreversibly from this device. A retry or
    // a delayed sync cannot restore the record or roll back an unlocked chapter.
    if (action === "worldLeave") {
      delete members[key];
      return { value: ledger, reply: view };
    }
    check(mine, 403, "Participation introuvable. Rejoignez à nouveau l’expédition.");
    const next = {
      motion: Math.max(mine.motion, counter(body.motion)),
      demo: mine.discovery ? Math.max(mine.demo, counter(body.demo)) : 0,
    };
    check(total(next) <= worldLimit);
    if (total(next) > total(mine)) {
      if (!total(mine)) view.participants++;
      view.motion += next.motion - mine.motion;
      view.demo += next.demo - mine.demo;
      view.revision++;
      Object.assign(mine, next);
    }
    return { value: ledger, reply: { view, motion: mine.motion, demo: mine.demo } };
  });
}
