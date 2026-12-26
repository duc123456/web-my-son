import { catalog } from "@/lib/catalog";
import { Footer } from "@/components/common";
import { Header } from "@/components/navigation";

export const dynamic = "force-dynamic";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const data = await catalog();
  return (
    <>
      <Header
        company={data.company[0]}
        groups={data.group.map(({ title, slug, image, summary }) => ({
          title,
          path: "san-pham/" + slug,
          image,
          summary,
        }))}
      />
      <main id="noi-dung">{children}</main>
      <Footer data={data} />
    </>
  );
}
