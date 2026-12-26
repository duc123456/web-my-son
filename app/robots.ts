import { absolute } from "@/lib/url";
export default function robots() {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api/"] },
    sitemap: absolute("/sitemap.xml"),
  };
}
