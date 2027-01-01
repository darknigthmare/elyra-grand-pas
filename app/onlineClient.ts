import { useEffect, useEffectEvent, useSyncExternalStore } from "react";
import { normalizeSave, STORAGE_KEY_V2, type GameSave } from "./gameEngine";
import type { FestivalView } from "./solstice";
import { parseGame } from "./saveGame";
import { cloudWeek, type CloudSnapshot, type TeamView } from "./onlineModel";
import { maxSteps, type GuildView, type Upgrade, type Attack } from "./guildModel";
import {
  countWorld,
  worldMonth,
  worldLimit,
  total,
  type WorldView,
  type WorldSeat,
  type Tally,
} from "./worldwide";
import { embeddedArt } from "./Art";

const guildKey = "elyra-guild-v1";
type GuildSeat = {
  disabled?: string;
  member: string;
  motion: number;
  demo: number;
  guild: GuildView;
  updated: number;
};
const cloudKey = "elyra-cloud-v1",
  teamKey = "elyra-team-v1";
const event = "elyra-online";
type Link = { key: string; revision: number; updated: number; paused: boolean; baseline: string };
type Seat = { invite: string; member: string; motion: number; demo: number; team: TeamView; updated: number };
export type Backup = CloudSnapshot & { key: string };

function subscribe(callback: () => void) {
  window.addEventListener(event, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(event, callback);
    window.removeEventListener("storage", callback);
  };
}
function read(key: string) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
function record<T>(text: string | null): T | null {
  try {
    return text ? JSON.parse(text) : null;
  } catch {
    return null;
  }
}
function useEntry<T>(key: string) {
  return record<T>(
    useSyncExternalStore(
      subscribe,
      () => read(key),
      () => null,
    ),
  );
}
export function useLink() {
  return useEntry<Link>(cloudKey);
}
export function useSeat() {
  return useEntry<Seat>(teamKey);
}
function write(key: string, data: Link | Seat | GuildSeat | WorldSeat | null) {
  try {
    if (data === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(data));
    window.dispatchEvent(new Event(event));
  } catch {
    throw Error("Stockage local indisponible. Autorisez-le pour utiliser ce service.");
  }
}
export function available() {
  return !embeddedArt.size && typeof location !== "undefined" && /^https?:$/.test(location.protocol);
}
export function checkStorage() {
  try {
    localStorage.setItem("elyra-online-probe", "1");
    localStorage.removeItem("elyra-online-probe");
  } catch {
    throw Error("Stockage local indisponible. Autorisez-le pour conserver vos accès.");
  }
}
function getSeat() {
  return record<Seat>(read(teamKey));
}
function getLink() {
  return record<Link>(read(cloudKey));
}
export function forgetCloud() {
  write(cloudKey, null);
}
export function forgetTeam() {
  write(teamKey, null);
}

class RemoteError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

export async function request<T>(args: object): Promise<T> {
  if (!available()) throw Error("Ouvrez l’application web pour jouer en ligne.");
  if (!navigator.onLine) throw Error("Hors ligne. Réessayez une fois connecté.");
  try {
    const response = await fetch("/api/elyra", {
      method: "POST",
      cache: "no-store",
      credentials: "omit",
      redirect: "error",
      referrerPolicy: "no-referrer",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(args),
      signal: AbortSignal.timeout(12000),
      keepalive: true,
    });
    const data = await response.json();
    if (!response.ok) throw new RemoteError(response.status, data.error || "Requête refusée.");
    return data;
  } catch (error) {
    if (error instanceof RemoteError) throw error;
    throw Error("Serveur inaccessible. Votre partie reste sur cet appareil.");
  }
}

function normalized(save: GameSave) {
  return JSON.stringify(cloudWeek(normalizeSave(save, save.dateKey)));
}

export function linkCloud(data: Backup) {
  write(cloudKey, {
    key: data.key,
    revision: data.revision,
    updated: data.updated,
    baseline: normalized(data.save),
    paused: false,
  });
}
export async function inspectCloud(key: string): Promise<Backup> {
  checkStorage();
  const data = await request<CloudSnapshot>({ action: "read", key });
  const save = parseGame(JSON.stringify(data.save));
  return { ...data, save, key };
}
export function pauseOnline() {
  const link = getLink();
  if (link)
    try {
      write(cloudKey, { ...link, paused: true, baseline: "" });
    } catch {
      /* Local recovery stays available. */
    }
}
export async function storeCloud(local: GameSave, revision?: number) {
  const save = cloudWeek(local);
  checkStorage();
  const before = read(cloudKey);
  const link = record<Link>(before);
  try {
    const backup = await request<Backup>(
      link
        ? { action: "push", key: link.key, revision: revision ?? link.revision, save }
        : { action: "create", save },
    );
    if (read(cloudKey) === before) linkCloud(backup);
  } catch (error) {
    if (error instanceof RemoteError && [404, 409].includes(error.status) && read(cloudKey) === before)
      pauseOnline();
    throw error;
  }
}
export async function deleteCloud() {
  const link = getLink();
  if (!link) return;
  await request({ action: "delete", key: link.key, revision: link.revision });
  if (getLink()?.key === link.key) forgetCloud();
}

// This counter only receives newly accepted deltas. Cloud, reset and import never call it.
export function recordExpedition(motion: number, demo: number) {
  const world = getWorld();
  if (world) {
    const next = countWorld(world, motion, demo);
    if (next !== world)
      try {
        write(worldKey, next);
      } catch {
        /* Leave the walk uninterrupted. */
      }
  }
  const guild = getGuild();
  if (guild && !guild.disabled && (motion || (demo && guild.guild.discovery))) {
    try {
      write(guildKey, {
        ...guild,
        motion: Math.min(maxSteps, guild.motion + motion),
        demo: guild.guild.discovery ? Math.min(maxSteps, guild.demo + demo) : 0,
      });
    } catch {
      /* Storage may be full. Keep walking. */
    }
  }
  const seat = getSeat();
  if (!seat || (!motion && (!demo || !seat.team.discovery))) return;
  try {
    write(teamKey, {
      ...seat,
      motion: Math.min(seat.team.goal, seat.motion + motion),
      demo: seat.team.discovery ? Math.min(seat.team.goal, seat.demo + demo) : 0,
    });
  } catch {
    /* Never interrupt a walk when the storage quota runs out. */
  }
}
function memberId() {
  const member = Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) =>
    b.toString(16).padStart(2, "0"),
  )
    .join("")
    .toUpperCase();
  return member;
}

function validGuild(seat: GuildSeat | null) {
  if (
    !seat ||
    !Array.isArray(seat.guild?.members) ||
    !seat.guild.members.some((m) => m?.mine) ||
    !Number.isSafeInteger(seat.guild.raid?.stage) ||
    seat.guild.raid.stage < 0 ||
    !Number.isSafeInteger(seat.motion) ||
    !Number.isSafeInteger(seat.demo)
  )
    return null;
  return seat;
}
export function useGuild() {
  return validGuild(useEntry<GuildSeat>(guildKey));
}
function getGuild() {
  return validGuild(record<GuildSeat>(read(guildKey)));
}
export function forgetGuild() {
  write(guildKey, null);
}
export async function enterGuild(name: string, title: string, invite: string, discovery: boolean) {
  checkStorage();
  if (getGuild()) throw Error("Quittez d’abord votre guilde actuelle.");
  const member = memberId();
  const guild = await request<GuildView>({
    action: invite ? "guildJoin" : "guildCreate",
    member,
    name,
    title,
    invite,
    discovery,
  });
  if (!getGuild()) write(guildKey, { guild, member, motion: 0, demo: 0, updated: Date.now() });
}
type GuildAction =
  | { action: "guildSync" | "guildLeave" | "guildClose" }
  | { action: "guildNext"; stage: number }
  | { action: "guildUpgrade"; kind: Upgrade; level: number }
  | { action: "guildHit"; attack: Attack; stage: number; turn: number };
export async function syncGuild(command: GuildAction = { action: "guildSync" }): Promise<void> {
  const seat = getGuild();
  if (!seat || seat.disabled) return;
  const {
    member,
    motion,
    demo,
    guild: { invite },
  } = seat;
  try {
    const guild = await request<GuildView>({ ...command, invite, member, motion, demo });
    const current = getGuild();
    if (current?.member !== member) return;
    if (command.action === "guildLeave" || command.action === "guildClose") forgetGuild();
    else if (guild.revision >= current.guild.revision) {
      const mine = guild.members.find((m) => m.mine)!;
      write(guildKey, {
        ...current,
        motion: Math.max(current.motion, mine.motion),
        demo: Math.max(current.demo, mine.demo),
        guild,
        updated: Date.now(),
      });
    }
  } catch (error) {
    if (command.action === "guildSync" && error instanceof RemoteError && [403, 404].includes(error.status)) {
      const current = getGuild();
      if (current?.member === member) write(guildKey, { ...current, disabled: error.message });
    }
    if (command.action !== "guildSync" && error instanceof RemoteError && error.status === 409)
      await syncGuild();
    throw error;
  }
}

export async function enterTeam(name: string, invite: string, goal: number, discovery: boolean) {
  checkStorage();
  const member = memberId();
  const team = await request<TeamView & { invite: string }>({
    action: invite ? "join" : "found",
    invite,
    name,
    member,
    goal,
    discovery,
  });
  write(teamKey, { invite: team.invite, member, motion: 0, demo: 0, team, updated: Date.now() });
}

export async function syncTeam() {
  const seat = getSeat();
  if (!seat) return;
  const { member, invite, motion, demo } = seat;
  const team = await request<TeamView>({ action: "sync", member, invite, motion, demo });
  const current = getSeat();
  if (current?.member === seat.member) write(teamKey, { ...current, team, updated: Date.now() });
}
export async function leaveTeam() {
  const seat = getSeat();
  if (!seat) return;
  await request({ action: "leave", member: seat.member, invite: seat.invite });
  if (getSeat()?.member === seat.member) forgetTeam();
}

export function useOnline(save: GameSave, loaded: boolean) {
  const sync = useEffectEvent(() => {
    if (!loaded || !navigator.onLine || !available()) return;
    const link = getLink();
    if (link && !link.paused) {
      const local = record<GameSave>(read(STORAGE_KEY_V2));
      // Another tab can have taken over this browser's save.
      if (local && normalized(local) === normalized(save) && link.baseline !== normalized(save))
        void storeCloud(save).catch(() => {
          /* Keep the local copy. Conflicts pause all sends. */
        });
    }
    const world = getWorld();
    if (world && (world.leaving || total(world) > world.received || world.view.month !== worldMonth()))
      void syncWorld().catch(() => {});
    const guild = getGuild();
    if (guild && !guild.disabled) {
      const mine = guild.guild.members.find((m) => m.mine);
      if (mine && (mine.motion < guild.motion || mine.demo < guild.demo)) void syncGuild().catch(() => {});
    }
    const seat = getSeat();
    if (seat) {
      const mine = seat.team.members.find((m) => m.mine);
      if (mine && (mine.motion < seat.motion || mine.demo < seat.demo)) void syncTeam().catch(() => {});
    }
  });
  useEffect(() => {
    if (!loaded || !available()) return;
    const onVisibility = () => sync();
    const timer = setInterval(() => {
      if (!document.hidden) sync();
    }, 20000);
    window.addEventListener("online", onVisibility);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      clearInterval(timer);
      window.removeEventListener("online", onVisibility);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [loaded]);
}
const worldKey = "elyra-world-v1";

function validWorld(seat: WorldSeat | null) {
  return seat &&
    /^[0-9A-F]{32}$/.test(seat.member) &&
    /^\d{4}-(0[1-9]|1[0-2])$/.test(seat.view?.month) &&
    [
      seat.motion,
      seat.demo,
      seat.received,
      seat.view.motion,
      seat.view.demo,
      seat.view.revision,
      seat.view.participants,
    ].every((n) => Number.isSafeInteger(n) && n >= 0) &&
    typeof seat.discovery === "boolean" &&
    typeof seat.leaving === "boolean" &&
    total(seat) <= worldLimit
    ? seat
    : null;
}
function getWorld() {
  return validWorld(record<WorldSeat>(read(worldKey)));
}
export function useWorldSeat() {
  return validWorld(useEntry<WorldSeat>(worldKey));
}

export async function joinWorld(month: string, discovery: boolean) {
  checkStorage();
  if (getWorld()) throw Error("Vous participez déjà à une expédition mondiale.");
  const { member, view } = await request<{ view: WorldView; member: string }>({
    action: "worldJoin",
    month,
    discovery,
  });
  if (!getWorld())
    write(worldKey, {
      member,
      view,
      discovery,
      leaving: false,
      motion: 0,
      demo: 0,
      received: 0,
      updated: Date.now(),
    });
  else await request({ action: "worldLeave", month, member });
}
export async function syncWorld(): Promise<WorldView> {
  const before = getWorld();
  if (!before) return request<WorldView>({ action: "worldRead" });
  const {
    member,
    view: { month },
    motion,
    demo,
  } = before;
  try {
    if (before.leaving) {
      const result = await request<WorldView>({ action: "worldLeave", member, month });
      if (getWorld()?.member === member) write(worldKey, null);
      return result;
    }
    const result = await request<Tally & { view: WorldView }>({
      action: "worldSync",
      member,
      month,
      motion,
      demo,
    });
    const current = getWorld();
    if (current?.member === member && !current.leaving && result.view.revision >= current.view.revision) {
      write(worldKey, {
        ...current,
        received: total(result),
        motion: Math.max(current.motion, result.motion),
        demo: Math.max(current.demo, result.demo),
        view: result.view,
        updated: Date.now(),
      });
    }
    return result.view;
  } catch (error) {
    if (error instanceof RemoteError && [403, 409].includes(error.status)) {
      if (getWorld()?.member === member) write(worldKey, null);
      return request<WorldView>({ action: "worldRead" });
    }
    throw error;
  }
}
export async function readFestival() {
  const seat = getWorld();
  const member = seat && !seat.leaving ? seat.member : undefined;
  const view = await request<FestivalView>({ action: "worldFestival", member });
  const now = getWorld();
  if (now?.member !== member || now?.leaving || now?.view.month !== view.month) return { ...view, mine: 0 };
  return view;
}
export async function leaveWorld() {
  const seat = getWorld();
  if (seat) write(worldKey, { ...seat, leaving: true });
  return syncWorld();
}
