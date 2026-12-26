import { ArrowRight, ArrowUpRight, ChevronRight, FileDown, Mail, Phone, Clock3, MapPin } from "lucide-react";
import {
  type Catalog,
  type Entry,
  type Query,
  pages,
  pic,
  hrefFor,
  subpages,
  formatDate,
  param,
} from "@/lib/model";
import { Photo } from "./photo";

export function Action({
  href,
  children,
  style = "",
}: {
  href: string;
  children: React.ReactNode;
  style?: string;
}) {
  return (
    <a className={"ts-button " + style} href={href}>
      {children}
      <ArrowRight size={19} />
    </a>
  );
}
export function More({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} className="more">
      {children} <ArrowUpRight size={18} />
    </a>
  );
}
export function Heading({
  label,
  title,
  children,
}: {
  label?: string;
  title: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="section-heading">
      <div>
        {label && <div className="kicker">{label}</div>}
        <h2>{title}</h2>
      </div>
      {children}
    </div>
  );
}
export function crumbs(entry: Entry, data: Catalog) {
  const urls: [string, string][] = [["Trang chủ", "/"]];
  if (entry.slug === "") return urls;
  const parent =
    entry.kind === "page" ? entry.slug.split("/").slice(0, -1).join("/") : hrefFor(entry).split("/")[1];
  if (parent) urls.push([pages[parent][0], "/" + parent]);
  const category = (entry.kind === "article" ? data.topic : data.group).find(
    (e) => e.slug === entry.category,
  );
  if (category && ["article", "product"].includes(entry.kind)) urls.push([category.title, hrefFor(category)]);
  return [...urls, [entry.title, hrefFor(entry)] as [string, string]];
}
export function Breadcrumb({ entry, data }: { entry: Entry; data: Catalog }) {
  const items = crumbs(entry, data);
  return (
    <nav aria-label="Đường dẫn" className="breadcrumbs">
      {items.map(([name, url], i) =>
        i === items.length - 1 ? (
          <span aria-current="page" key={url}>
            {name}
          </span>
        ) : (
          <a href={url} key={url}>
            {name}
            <ChevronRight size={14} />
          </a>
        ),
      )}
    </nav>
  );
}
export function PageIntro({
  entry,
  data,
  title,
  children,
}: {
  entry: Entry;
  data: Catalog;
  title?: string;
  children?: React.ReactNode;
}) {
  return (
    <section className="intro wrap">
      <Breadcrumb entry={entry} data={data} />
      <div className="intro-text">
        <h1>{title || entry.title}</h1>
        <p>{entry.summary}</p>
      </div>
      {children}
    </section>
  );
}
export function Body({ html }: { html?: string }) {
  return html ? <div className="prose" dangerouslySetInnerHTML={{ __html: html }} /> : null;
}
export function Download({ src, children }: { src?: string; children: React.ReactNode }) {
  return src ? (
    <a className="download" href={src} download>
      <FileDown size={20} />
      {children}
    </a>
  ) : null;
}

export function NewsCard({
  post,
  data,
  feature = false,
  lead = false,
}: {
  post: Entry;
  data: Catalog;
  feature?: boolean;
  lead?: boolean;
}) {
  const Title = lead ? "h2" : "h3";
  return (
    <a className={"news-card zoom" + (feature ? " feature" : "")} href={hrefFor(post)}>
      <Photo src={post.image} alt="" eager={lead} />
      <div>
        <div className="byline">
          {data.topic.find((t) => t.slug === post.category)?.title}
          <time>{formatDate(post.date)}</time>
        </div>
        <Title>{post.title}</Title>
        <p>{post.summary}</p>
      </div>
    </a>
  );
}
export function Highlights({ data, items }: { data: Catalog; items: Entry[] }) {
  if (!items.length) return null;
  return (
    <section className="wrap block">
      <Heading title="Tin tức mới nhất">
        <More href="/tin-tuc">Xem tất cả tin tức</More>
      </Heading>
      <div className="highlights">
        <NewsCard post={items[0]} data={data} feature />
        <div>
          {items.slice(1, 4).map((it) => (
            <NewsCard key={it.id} post={it} data={data} />
          ))}
        </div>
      </div>
    </section>
  );
}
export function ProjectGrid({ items }: { items: Entry[] }) {
  return (
    <div className="project-grid">
      {items.map((it) => (
        <a className="zoom" key={it.id} href={hrefFor(it)}>
          <Photo src={it.image} alt={it.title} />
          <p>
            {it.location} · {it.category}
          </p>
          <h3>
            {it.title} <ArrowUpRight size={22} />
          </h3>
        </a>
      ))}
    </div>
  );
}
export function Partners({ items }: { items: Entry[] }) {
  return (
    <div className="partners">
      {items.map((it) => (
        <figure key={it.id}>
          <Photo src={it.image} alt={it.title} />
          <figcaption>{it.title}</figcaption>
        </figure>
      ))}
    </div>
  );
}

export function paginate(items: Entry[], q: Query, count = 6) {
  const total = Math.ceil(items.length / count);
  const page = Math.min(total || 1, Math.max(1, parseInt(param(q, "trang"), 10) || 1));
  return { total, page, list: items.slice((page - 1) * count, page * count) };
}
export function Pagination({ total, page, q }: { total: number; page: number; q: Query }) {
  if (total < 2) return null;
  const url = new URLSearchParams();
  for (const key of Object.keys(q)) if (param(q, key)) url.set(key, param(q, key));
  return (
    <nav className="pagination" aria-label="Phân trang">
      {Array.from({ length: total }, (_, i) => {
        url.set("trang", String(i + 1));
        return (
          <a
            aria-label={"Trang " + (i + 1)}
            href={"?" + url.toString()}
            key={i}
            aria-current={page === i + 1 ? "page" : undefined}
          >
            {i + 1}
          </a>
        );
      })}
    </nav>
  );
}

export function Closing() {
  return (
    <section className="closing">
      <Photo src={pic("nha-may")} alt="" />
      <div className="wrap">
        <h2>Bạn đang tìm kiếm đối tác cung ứng và vận tải đáng tin cậy?</h2>
        <div className="actions">
          <Action href="/bao-gia" style="red">
            Nhận báo giá ngay
          </Action>
          <a className="ts-button ghost" href="/lien-he">
            Liên hệ với chúng tôi
          </a>
        </div>
      </div>
    </section>
  );
}

export function ContactInfo({ info }: { info: Entry }) {
  return (
    <div className="contact-lines">
      <span>
        <MapPin />
        {info.address}
      </span>
      <span>
        <Phone />
        {info.demo ? info.phone : <a href={"tel:" + info.phone?.replace(/\s/g, "")}>{info.phone}</a>}
      </span>
      <span>
        <Mail />
        {info.demo ? info.email : <a href={"mailto:" + info.email}>{info.email}</a>}
      </span>
      {info.hours && (
        <span>
          <Clock3 />
          {info.hours}
        </span>
      )}
      {info.social && <More href={info.social}>Mạng xã hội</More>}
      {info.demo && <small>Thông tin liên hệ mẫu</small>}
    </div>
  );
}

export function Footer({ data }: { data: Catalog }) {
  const info = data.company[0];
  return (
    <footer>
      <div className="wrap">
        <div className="footer-grid">
          <div>
            <img width="102" height="86" src={pic("logo")} alt="My Son Company Ltd" loading="lazy" />
            <h3>{info.title}</h3>
            <p>{info.summary}</p>
          </div>
          <div>
            <h3>Sản phẩm</h3>
            {data.group.map((it) => (
              <a key={it.id} href={hrefFor(it)}>
                {it.title}
              </a>
            ))}
            <h3>Dịch vụ</h3>
            {subpages("dich-vu").map((key) => (
              <a key={key} href={"/" + key}>
                {pages[key][0]}
              </a>
            ))}
          </div>
          <div>
            <h3>My Sơn</h3>
            {["gioi-thieu", "nang-luc", "du-an", "doi-tac", "tin-tuc", "thu-vien", "lien-he", "bao-gia"].map(
              (key) => (
                <a key={key} href={"/" + key}>
                  {pages[key][0]}
                </a>
              ),
            )}
          </div>
          <div>
            <h3>Liên hệ</h3>
            <ContactInfo info={info} />
          </div>
        </div>
        <div className="copyright">
          <span>© {new Date().getFullYear()} MY SON COMPANY LTD</span>
          <a href="/chinh-sach-bao-mat">Chính sách bảo mật</a>
          <a href="/dieu-khoan-su-dung">Điều khoản sử dụng</a>
        </div>
      </div>
    </footer>
  );
}
