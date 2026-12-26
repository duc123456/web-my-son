import { type MetadataRoute } from "next";
import { catalog, routes } from "@/lib/catalog";
import { hrefFor } from "@/lib/model";
import { absolute } from "@/lib/url";

export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return routes(await catalog()).map((entry) => ({
    url: absolute(hrefFor(entry)),
    lastModified: entry.updated,
  }));
}
