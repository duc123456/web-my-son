import { mkdirSync } from "node:fs";
import { resolve, join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

export const dataDir = resolve(/*turbopackIgnore: true*/ process.env.DATA_DIR || ".data");

const schema = [
  "CREATE TABLE IF NOT EXISTS ms_users (id TEXT PRIMARY KEY, email TEXT UNIQUE NOT NULL, password TEXT NOT NULL, role TEXT NOT NULL, active INTEGER NOT NULL)",
  "CREATE TABLE IF NOT EXISTS ms_sessions (token TEXT PRIMARY KEY, uid TEXT NOT NULL REFERENCES ms_users(id) ON DELETE CASCADE, expires BIGINT NOT NULL)",
  "CREATE TABLE IF NOT EXISTS ms_limits (key_id TEXT PRIMARY KEY, hits INTEGER NOT NULL, expires BIGINT NOT NULL)",
  "CREATE TABLE IF NOT EXISTS ms_requests (id TEXT PRIMARY KEY, payload TEXT NOT NULL, status TEXT NOT NULL, created TEXT NOT NULL)",
  "CREATE TABLE IF NOT EXISTS ms_content (id TEXT PRIMARY KEY, kind TEXT NOT NULL, route TEXT UNIQUE NOT NULL, payload TEXT NOT NULL, published INTEGER NOT NULL, updated TEXT NOT NULL, views INTEGER NOT NULL DEFAULT 0, position_no INTEGER NOT NULL DEFAULT 0)",
  "CREATE TABLE IF NOT EXISTS ms_versions (name TEXT PRIMARY KEY)",
];

async function connect() {
  const url = process.env.DATABASE_URL;
  if (url) {
    const { default: pg } = await import("pg");
    const pool = new pg.Pool({ connectionString: url, max: 8, connectionTimeoutMillis: 8000 });
    for (const sql of schema) await pool.query(sql);
    const runner =
      (client) =>
      async (sql, params = []) => {
        let n = 0;
        const result = await client.query(
          sql.replace(/\?/g, () => "$" + ++n),
          params,
        );
        return result.rows;
      };
    return {
      query: runner(pool),
      async transaction(fn) {
        const client = await pool.connect();
        try {
          await client.query("BEGIN");
          await client.query("SELECT pg_advisory_xact_lock(7893214)");
          const result = await fn(runner(client));
          await client.query("COMMIT");
          return result;
        } catch (error) {
          await client.query("ROLLBACK");
          throw error;
        } finally {
          client.release();
        }
      },
      close: () => pool.end(),
    };
  }
  mkdirSync(dataDir, { recursive: true, mode: 0o700 });
  const sqlite = new DatabaseSync(join(dataDir, "myson.db"));
  sqlite.exec("PRAGMA busy_timeout=5000");
  sqlite.exec("PRAGMA journal_mode=WAL");
  sqlite.exec("PRAGMA foreign_keys=ON");
  for (const sql of schema) sqlite.exec(sql);
  const run = async (sql, params = []) => sqlite.prepare(sql).all(...params);
  // Keep asynchronous transactions on the local connection isolated from other requests.
  let queue = Promise.resolve();
  function schedule(fn) {
    const result = queue.then(fn);
    queue = result.then(
      () => {},
      () => {},
    );
    return result;
  }
  return {
    query: (sql, params) => schedule(() => run(sql, params)),
    transaction: (fn) =>
      schedule(async () => {
        sqlite.exec("BEGIN IMMEDIATE");
        try {
          const result = await fn(run);
          sqlite.exec("COMMIT");
          return result;
        } catch (error) {
          sqlite.exec("ROLLBACK");
          throw error;
        }
      }),
    close: () => sqlite.close(),
  };
}
export function database() {
  return (globalThis.mySonConnection ??= connect().catch((error) => {
    globalThis.mySonConnection = undefined;
    throw error;
  }));
}

const derive = promisify(scrypt);
export async function hashPassword(password, salt = randomBytes(16).toString("hex")) {
  const key = await derive(password, salt, 64, { N: 32768, r: 8, p: 3, maxmem: 67108864 });
  return salt + "." + key.toString("hex");
}
export async function verifyPassword(input, stored) {
  const actual = await hashPassword(input, stored.split(".")[0]);
  return actual.length === stored.length && timingSafeEqual(Buffer.from(actual), Buffer.from(stored));
}
