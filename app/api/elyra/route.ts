import { normalizeSave } from "../../gameEngine";
import { parseGame } from "../../saveGame";
import { goals, type CloudSnapshot, type TeamView } from "../../onlineModel";
import { change, digest, token, Problem } from "./storage";

type Form = Record<string, unknown>;
type Team = {
  goal: number;
  discovery: boolean;
  members: { name: string; id: string; motion: number; demo: number }[];
};
const badRequest = "Données invalides.";
function check(valid: unknown, status = 400, message = badRequest): asserts valid {
  if (!valid) throw new Problem(status, message);
}
function code(input: unknown, length: number) {
  check(
    typeof input === "string" && input.length === length && /^[0-9A-F]+$/.test(input),
    400,
    "Vérifiez le code saisi.",
  );
  return input;
}
function counter(input: unknown) {
  check(typeof input === "number" && Number.isSafeInteger(input) && input >= 0);
  return input;
}

function readSave(input: unknown) {
  try {
    if (
      !input ||
      typeof input !== "object" ||
      !("schemaVersion" in input) ||
      input.schemaVersion !== 2 ||
      !("dateKey" in input) ||
      typeof input.dateKey !== "string"
    )
      throw Error();
    parseGame(JSON.stringify(input));
    // Preserve the player's calendar day. The server timezone may differ.
    return normalizeSave(input, input.dateKey);
  } catch {
    throw new Problem(400, "Sauvegarde incompatible. Aucun changement effectué.");
  }
}

function cloud(body: Form) {
  const { action } = body;
  const key = action === "create" ? token(16) : code(body.key, 32);
  return change<CloudSnapshot>("cloud:" + key, (old) => {
    if (action === "create") check(!old, 409);
    else {
      check(old, 404, "Clé inconnue ou sauvegarde supprimée.");
      if (action === "read") return { value: old, reply: old };
      check(
        old.revision === counter(body.revision),
        409,
        "Une version plus récente est en ligne. Comparez les deux parties.",
      );
      if (action === "delete") return { value: null, reply: {} };
      check(action === "push");
    }
    const value = { revision: (old?.revision ?? 0) + 1, updated: Date.now(), save: readSave(body.save) };
    return { value, reply: { ...value, key } };
  });
}

function expedition(body: Form) {
  const { action } = body;
  const invite = action === "found" ? token(10) : code(body.invite, 20);
  const id = digest(code(body.member, 32));
  return change<Team>("team:" + invite, (team) => {
    if (action === "found") {
      check(!team, 409);
      check(
        typeof body.goal === "number" && goals.includes(body.goal) && typeof body.discovery === "boolean",
      );
      team = { goal: body.goal, discovery: body.discovery, members: [] };
    }
    check(team, 404, "Invitation inconnue ou expédition terminée.");
    const member = team.members.find((m) => m.id === id);
    if (action === "found" || action === "join") {
      if (!member) {
        check(team.members.length < 8, 409, "L’expédition compte déjà huit voyageurs.");
        const name = typeof body.name === "string" ? body.name.trim().normalize("NFC") : "";
        check(
          /^[\p{L}\p{N}][\p{L}\p{M}\p{N} ’'_-]{0,17}$/u.test(name),
          400,
          "Utilisez un pseudo de 1 à 18 lettres ou chiffres.",
        );
        check(
          !team.members.some((m) => m.name.toLowerCase() === name.toLowerCase()),
          409,
          "Ce pseudo est déjà pris.",
        );
        team.members.push({ id, name, motion: 0, demo: 0 });
      }
    } else {
      check(member, 403, "Vous ne faites plus partie de cette expédition.");
      if (action === "leave") {
        if (team.members[0] === member) return { value: null, reply: {} };
        team.members = team.members.filter((m) => m !== member);
        return { value: team, reply: {} };
      }
      check(action === "sync");
      // A member uploads only their own cumulative contributions since joining.
      // Retries, offline replays and reordered requests never double count.
      member.motion = Math.min(team.goal, Math.max(member.motion, counter(body.motion)));
      if (team.discovery) member.demo = Math.min(team.goal, Math.max(member.demo, counter(body.demo)));
    }
    const reply: TeamView & { invite: string } = {
      goal: team.goal,
      discovery: team.discovery,
      invite,
      leader: team.members[0].id === id,
      members: team.members.map(({ name, motion, demo, id: key }) => ({
        name,
        motion,
        demo,
        mine: key === id,
      })),
    };
    return { value: team, reply };
  });
}

async function parse(request: Request) {
  check(request.headers.get("content-type")?.split(";")[0].trim() === "application/json", 415);
  const site = request.headers.get("sec-fetch-site");
  check(!site || site === "same-origin" || site === "none", 403);
  const reader = request.body?.getReader();
  check(reader);
  const decoder = new TextDecoder();
  let size = 0,
    text = "";
  for (;;) {
    const chunk = await reader.read();
    if (chunk.done) break;
    size += chunk.value.byteLength;
    check(size <= 65536, 413, "Sauvegarde trop volumineuse.");
    text += decoder.decode(chunk.value, { stream: true });
  }
  try {
    const body = JSON.parse(text + decoder.decode());
    if (!body || typeof body.action !== "string") throw Error();
    return body as Form;
  } catch {
    throw new Problem(400, badRequest);
  }
}

export async function POST(request: Request) {
  const headers = { "cache-control": "private, no-store" };
  try {
    const body = await parse(request);
    const value = await (["read", "push", "create", "delete"].includes(String(body.action))
      ? cloud(body)
      : expedition(body));
    return Response.json(value, { headers });
  } catch (error) {
    const problem =
      error instanceof Problem ? error : new Problem(503, "Serveur indisponible. Réessayez plus tard.");
    return Response.json({ error: problem.message }, { status: problem.status, headers });
  }
}
