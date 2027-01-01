import { useSyncExternalStore } from "react";
import { available, checkStorage, request } from "./onlineClient";
import { isSkill, TITANS, maxMarch, type Skill, type TitanParty, type TitanSteps } from "./titans";

const key = "elyra-titans-v1";
type Seat = TitanSteps & { member: string; party: TitanParty };
function read() {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
function parse(raw: string | null): Seat | null {
  try {
    const s = JSON.parse(raw ?? "null") as Seat;
    const { party } = s;
    if (
      !/^[0-9A-F]{32}$/.test(s.member) ||
      !/^[0-9A-F]{20}$/.test(party.invite) ||
      !party.members.some((m) => m.voice === party.voice) ||
      !TITANS[party.battle?.stage] ||
      (party.battle.last && !isSkill(party.battle.last.move)) ||
      !party.members.every(
        (m) => typeof m.name === "string" && Number.isSafeInteger(m.motion) && Number.isSafeInteger(m.demo),
      ) ||
      ![s.motion, s.demo].every((n) => Number.isSafeInteger(n) && n >= 0) ||
      s.motion + s.demo > maxMarch
    )
      return null;
    return s;
  } catch {
    return null;
  }
}
function write(s: Seat | null) {
  if (s) localStorage.setItem(key, JSON.stringify(s));
  else localStorage.removeItem(key);
  window.dispatchEvent(new Event(key));
}
function subscribe(update: () => void) {
  window.addEventListener(key, update);
  window.addEventListener("storage", update);
  return () => {
    window.removeEventListener(key, update);
    window.removeEventListener("storage", update);
  };
}
export function useTitanCircle() {
  return parse(useSyncExternalStore(subscribe, read, () => null));
}

export function recordTitanSteps(motion: number, demo: number) {
  if (!available() || (!motion && !demo)) return;
  const seat = parse(read());
  if (!seat || ![motion, demo].every((n) => Number.isSafeInteger(n) && n >= 0)) return;
  const room = maxMarch - seat.motion - seat.demo;
  const walked = Math.min(motion, room);
  const added = seat.party.discovery ? Math.min(demo, room - walked) : 0;
  if (!walked && !added) return;
  try {
    write({ ...seat, motion: seat.motion + walked, demo: seat.demo + added });
  } catch {
    // A storage error must never interrupt the local campaign.
  }
}

export async function joinCircle(name: string, invite: string, discovery: boolean) {
  checkStorage();
  if (parse(read())) throw Error("Quittez d’abord votre cercle.");
  const member = Array.from(crypto.getRandomValues(new Uint8Array(16)), (x) =>
    x.toString(16).padStart(2, "0"),
  )
    .join("")
    .toUpperCase();
  const party = await request<TitanParty>({
    action: invite ? "titanJoin" : "titanCreate",
    name,
    invite,
    member,
    discovery,
  });
  if (!parse(read())) write({ member, party, motion: 0, demo: 0 });
}

export type Command =
  | { action: "titanSync" | "titanLeave" | "titanRetry" | "titanNext" }
  | { action: "titanPlay"; move: Skill };
export async function syncCircle(seat: Seat, cmd: Command = { action: "titanSync" }) {
  const {
    member,
    party: { invite, revision },
  } = seat;
  const before = parse(read());
  if (!before || before.member !== member) return;
  const { motion, demo } = before;
  let party: TitanParty;
  try {
    party = await request<TitanParty>({ ...cmd, invite, member, revision, motion, demo });
  } catch (e) {
    const status = (e as { status?: number }).status;
    if ((status === 404 || status === 403) && parse(read())?.member === member) write(null);
    if (status === 409 && cmd.action !== "titanSync") await syncCircle(seat);
    throw e;
  }
  const now = parse(read());
  if (!now || now.member !== member) return;
  if (cmd.action === "titanLeave") write(null);
  else if (party.revision > now.party.revision) write({ ...now, party });
}
