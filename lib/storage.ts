import { database, type QueryFn } from "./database.mjs";
import { type Entry, hrefFor } from "./model";
import { seed } from "./seed";

export function routeKey(record: Entry) {
  if (["group", "product", "project", "article", "topic", "page"].includes(record.kind))
    return hrefFor(record);
  return record.kind + ":" + record.slug;
}
export async function insertContent(run: QueryFn, record: Entry, position = 1000) {
  await run(
    "INSERT INTO ms_content (id,kind,route,payload,published,updated,position_no) VALUES (?,?,?,?,?,?,?)",
    [
      record.id,
      record.kind,
      routeKey(record),
      JSON.stringify(record),
      Number(record.published),
      record.updated,
      position,
    ],
  );
}

let initialized: Promise<void> | undefined;
async function initialize() {
  const db = await database();
  await db.transaction(async (run) => {
    const mark = await run(
      "INSERT INTO ms_versions (name) VALUES (?) ON CONFLICT DO NOTHING RETURNING name",
      ["base-v1"],
    );
    if (mark.length) for (const [i, it] of seed.entries()) await insertContent(run, it, i);
  });
}
export async function contentStore() {
  initialized ??= initialize().catch((err) => {
    initialized = undefined;
    throw err;
  });
  await initialized;
  return database();
}
export async function readEntries(run: QueryFn, publishedOnly = false): Promise<Entry[]> {
  const sql =
    "SELECT payload,views FROM ms_content " +
    (publishedOnly ? "WHERE published=1 " : "") +
    "ORDER BY position_no, updated DESC, id";
  const rows = await run<{ payload: string; views: number }>(sql);
  return rows.map((row) => ({ ...JSON.parse(row.payload), views: row.views }));
}
