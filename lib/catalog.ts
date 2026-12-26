import { cache } from "react";
import { type Catalog, type Entry, type Kind, hrefFor, sections } from "./model";
import { contentStore, readEntries } from "./storage";

export const catalog = cache(async (): Promise<Catalog> => {
  const records: Entry[] = await readEntries((await contentStore()).query, true);
  const data = {} as Catalog;
  for (const key of Object.keys(sections)) {
    if (key === "lead" || key === "user") continue;
    const kind = key as Kind;
    data[kind] = records.filter((e) => e.kind === kind && e.published);
  }
  data.article.sort((a, b) => (b.date || "").localeCompare(a.date || ""));
  data.banner.sort((a, b) => Number(a.order) - Number(b.order));
  return data;
});

export function routes(data: Catalog) {
  return [...data.page, ...data.topic, ...data.article, ...data.group, ...data.product, ...data.project];
}
export function resolvePage(data: Catalog, path: string) {
  return routes(data).find((e) => hrefFor(e) === "/" + path);
}
