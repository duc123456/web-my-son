import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { catalog, resolvePage } from "@/lib/catalog";
import { type Entry, type Catalog, type Query, hrefFor, pic } from "@/lib/model";
import { absolute } from "@/lib/url";
import { Body, Closing, crumbs } from "@/components/common";
import { RouteContent } from "@/components/route";

type Props = { params: Promise<{ path?: string[] }>; searchParams: Promise<Query> };

async function getPage(params: Props["params"]) {
  const data = await catalog();
  const path = (await params).path?.join("/") ?? "";
  const entry = resolvePage(data, path);
  if (!entry) notFound();
  return { data, entry, path };
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { entry, path } = await getPage(params);
  const q = await searchParams;
  const title =
    entry.seoTitle ||
    (path ? entry.title + " | My Sơn" : "My Sơn | Cung ứng vật liệu và vận tải công nghiệp");
  const description = entry.seoDescription || entry.summary || entry.title;
  const url = absolute("/" + path);
  return {
    title,
    description,
    alternates: { canonical: url },
    robots: Object.keys(q).length ? { index: false, follow: true } : undefined,
    openGraph: {
      url,
      title,
      description,
      locale: "vi_VN",
      siteName: "MY SON COMPANY LTD",
      type: entry.kind === "article" ? "article" : "website",
      images: [absolute(entry.image || pic("xe-bon"))],
    },
  };
}

function Schema({ entry, data }: { entry: Entry; data: Catalog }) {
  const company = data.company[0];
  const org = {
    "@type": "Organization",
    name: company.title,
    url: absolute("/"),
    logo: absolute(pic("logo")),
    ...(!company.demo && { telephone: company.phone, email: company.email, address: company.address }),
  };
  const graph: object[] = [org];
  if (entry.slug)
    graph.push({
      "@type": "BreadcrumbList",
      itemListElement: crumbs(entry, data).map(([name, url], i) => ({
        "@type": "ListItem",
        position: i + 1,
        name,
        item: absolute(url),
      })),
    });
  const fields = {
    name: entry.title,
    description: entry.summary,
    url: absolute(hrefFor(entry)),
    image: entry.image && absolute(entry.image),
  };
  if (entry.kind === "product" || entry.kind === "group")
    graph.push({ "@type": "Product", ...fields, brand: entry.brand });
  if (entry.kind === "article")
    graph.push({
      "@type": "Article",
      ...fields,
      headline: entry.title,
      datePublished: entry.date,
      dateModified: entry.updated,
      author: { "@type": "Organization", name: entry.author },
      publisher: org,
    });
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(
          /</g,
          "\\u003c",
        ),
      }}
    />
  );
}

export default async function Page({ params, searchParams }: Props) {
  const { data, path, entry } = await getPage(params);
  const q = await searchParams;
  return (
    <>
      <Schema data={data} entry={entry} />
      <RouteContent {...{ entry, data, q }} />
      {entry.kind === "page" &&
        entry.body &&
        !["chinh-sach-bao-mat", "dieu-khoan-su-dung"].includes(path) && (
          <div className="wrap extra">
            <Body html={entry.body} />
          </div>
        )}
      {!["bao-gia", "lien-he", "dich-vu/van-chuyen-xe-bon"].includes(path) && <Closing />}
    </>
  );
}
