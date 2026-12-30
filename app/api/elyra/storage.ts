import { createHash, randomBytes } from "node:crypto";
import { mkdir, open, readFile, rename, unlink } from "node:fs/promises";
import { join } from "node:path";

export class Problem extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}
export function digest(text: string) {
  return createHash("sha256").update(text).digest("hex");
}
export function token(length: number) {
  return randomBytes(length).toString("hex").toUpperCase();
}

type Text = string | null;
type Store = {
  get: () => Promise<Text>;
  swap: (before: Text, after: Text) => Promise<boolean>;
};

// Redis commits only if the document read by this request is still current.
const cas = `
local key = KEYS[1]
if (redis.call("GET",key) or "") ~= ARGV[1] then return 0 end
if ARGV[2] == "" then redis.call("DEL",key)
else redis.call("SET",key,ARGV[2]) end
return 1
`;

function redisStore(key: string, url: string, bearer: string): Store {
  async function command(...args: string[]) {
    const response = await fetch(url, {
      method: "POST",
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(6000),
      headers: { authorization: "Bearer " + bearer, "content-type": "application/json" },
      body: JSON.stringify(args),
    });
    if (!response.ok) throw Error();
    const data = await response.json();
    if (data.error || !("result" in data)) throw Error();
    return data.result;
  }
  return {
    get: () => command("GET", key),
    swap: async (before, after) => (await command("EVAL", cas, "1", key, before ?? "", after ?? "")) === 1,
  };
}

function fileStore(key: string, directory: string): Store {
  const path = join(directory, key + ".json");
  async function get() {
    try {
      return await readFile(path, "utf8");
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
      throw error;
    }
  }
  return {
    get,
    async swap(before, after) {
      await mkdir(directory, { recursive: true, mode: 0o700 });
      // Separate processes can serve the same directory. Fail closed if a crash left a lock.
      const lockPath = path + ".lock";
      const file = await open(lockPath, "wx", 0o600).catch((error: NodeJS.ErrnoException) => {
        if (error.code === "EEXIST") return null;
        throw error;
      });
      if (!file) return false;
      let renamed = false;
      try {
        if ((await get()) !== before) return false;
        if (after === null) await unlink(path);
        else {
          await file.writeFile(after);
          await file.sync();
          await rename(lockPath, path);
          renamed = true;
        }
        return true;
      } finally {
        await file.close();
        // Never unlink a new writer's lock after rename.
        if (!renamed) await unlink(lockPath);
      }
    },
  };
}

function store(key: string): Store {
  const upstash = process.env.UPSTASH_REDIS_REST_URL || process.env.UPSTASH_REDIS_REST_TOKEN;
  const url = upstash ? process.env.UPSTASH_REDIS_REST_URL : process.env.KV_REST_API_URL;
  const bearer = upstash ? process.env.UPSTASH_REDIS_REST_TOKEN : process.env.KV_REST_API_TOKEN;
  if (url?.startsWith("https://") && bearer) return redisStore("elyra:" + key, url, bearer);
  if (
    url ||
    bearer ||
    process.env.VERCEL ||
    process.env.AWS_LAMBDA_FUNCTION_NAME ||
    (typeof navigator !== "undefined" && navigator.userAgent === "Cloudflare-Workers")
  ) {
    throw new Problem(
      503,
      "Le serveur attend la configuration de son stockage persistant. Votre partie reste sur cet appareil.",
    );
  }
  return fileStore(key, process.env.ELYRA_DATA_DIR || ".elyra-data");
}

export async function change<T>(key: string, edit: (old: T | null) => { value: T | null; reply: unknown }) {
  const db = store(digest(key));
  for (let i = 0; i < 12; i++) {
    const snapshot = await db.get();
    const old = snapshot === null ? null : JSON.parse(snapshot);
    const { value, reply } = edit(old);
    const after = value === null ? null : JSON.stringify(value);
    if (snapshot === after || (await db.swap(snapshot, after))) return reply;
    await new Promise((resolve) => setTimeout(resolve, 10 + Math.random() * 40));
  }
  throw new Problem(503, "Le serveur est occupé. Réessayez dans quelques secondes.");
}
