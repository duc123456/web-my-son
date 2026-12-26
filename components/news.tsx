import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { Body, Breadcrumb, Heading, More, NewsCard, Pagination, paginate } from "./common";
import { type Entry, fold, formatDate, hrefFor, param } from "@/lib/model";
import { Photo } from "./photo";
import { SearchBar, type ViewProps } from "./products";
import { Share } from "./share";

export function News({ data, entry, q }: ViewProps) {
  const topic = entry.kind === "topic" ? entry.slug : "";
  const search = fold(param(q, "q"));
  const list = data.article.filter(
    (p) => (!topic || p.category === topic) && fold([p.title, p.tags, p.summary].join(" ")).includes(search),
  );
  if (!topic && !search) list.sort((a, b) => Number(!!b.featured) - Number(!!a.featured));
  const { page, total, list: batch } = paginate(list, q, 4);
  const popular = data.article
    .filter((p) => p.views)
    .sort((a, b) => b.views! - a.views!)
    .slice(0, 4);
  return (
    <div className="wrap listing news">
      <Breadcrumb entry={entry} data={data} />
      <div className="row news-top">
        <h1>{entry.title}</h1>
        <form className="filters" method="get">
          <SearchBar q={q} placeholder="Tên bài viết, chủ đề…" />
          <button className="ts-button">Tìm kiếm</button>
        </form>
      </div>
      <nav className="topics" aria-label="Chủ đề tin tức">
        <a href="/tin-tuc" aria-current={!topic ? "page" : undefined}>
          Tất cả
        </a>
        {data.topic.map((t) => (
          <a href={hrefFor(t)} aria-current={topic === t.slug ? "page" : undefined} key={t.slug}>
            {t.title}
          </a>
        ))}
      </nav>
      {search && (
        <p className="note">
          {list.length} bài cho “{param(q, "q")}” · <a href={hrefFor(entry)}>Xóa tìm kiếm</a>
        </p>
      )}
      {batch.length > 0 ? (
        <div className="news-lead">
          <NewsCard feature lead post={batch[0]} data={data} />
        </div>
      ) : (
        <div className="empty">
          <h2>{search ? "Không có bài phù hợp" : "Chủ đề này chưa có bài viết"}</h2>
          <More href="/tin-tuc">Đọc tất cả tin tức</More>
        </div>
      )}
      {batch.length > 1 && (
        <div className="news-lower">
          <section>
            <Heading title={page === 1 && !search ? "Tin mới nhất" : "Bài viết khác"} />
            {batch.slice(1).map((post) => (
              <NewsCard key={post.id} post={post} data={data} />
            ))}
            <Pagination page={page} total={total} q={q} />
          </section>
          <aside>
            <h2>{popular.length ? "Đọc nhiều" : "Theo chủ đề"}</h2>
            {(popular.length
              ? popular
              : data.topic.filter((t) => data.article.some((p) => p.category === t.slug))
            ).map((it) => (
              <a href={hrefFor(it)} key={it.id}>
                {it.title}
                <ArrowUpRight size={18} />
              </a>
            ))}
          </aside>
        </div>
      )}
      {batch.length === 1 && <Pagination page={page} total={total} q={q} />}
    </div>
  );
}
export function Article({ entry, data }: ViewProps) {
  const headings: string[] = [];
  const body = entry.body?.replace(/<h([23])>(.*?)<\/h\1>/gs, (_, level, heading) => {
    headings.push(heading.replace(/<[^>]*>/g, "").replaceAll("&amp;", "&"));
    return "<h" + level + ' id="phan-' + headings.length + '">' + heading + "</h" + level + ">";
  });
  const minutes = Math.max(1, Math.ceil((body || "").replace(/<[^>]*>/g, " ").split(/\s+/).length / 200));
  const index = data.article.findIndex((p) => p.id === entry.id);
  const prev = data.article[index + 1],
    next = data.article[index - 1];
  const related = data.article
    .filter((it) => entry.id !== it.id)
    .sort((a, b) => Number(b.category === entry.category) - Number(a.category === entry.category))
    .slice(0, 2);
  return (
    <article className="wrap reading">
      <Breadcrumb entry={entry} data={data} />
      <div className="article-header">
        <h1>{entry.title}</h1>
        <p>{entry.summary}</p>
        <div className="byline">
          {entry.author} <time dateTime={entry.date}>{formatDate(entry.date)}</time> · {minutes} phút đọc
        </div>
      </div>
      <Photo src={entry.image} className="wide-image" eager />
      <div className="story-grid">
        <aside>
          {headings.length > 0 && (
            <>
              <h2>Mục lục</h2>
              {headings.map((h, i) => (
                <a key={i} href={"#phan-" + (i + 1)}>
                  {h}
                </a>
              ))}
            </>
          )}
          <Share id={entry.id} title={entry.title} />
        </aside>
        <div>
          <Body html={body} />
          {entry.source && (
            <p className="source">
              Tham khảo{" "}
              <a href={entry.source} target="_blank" rel="noreferrer">
                {new URL(entry.source).hostname} <ArrowUpRight size={16} />
              </a>
            </p>
          )}
          {entry.category === "thi-truong" && <p>Cập nhật {formatDate(entry.updated)}</p>}
          <div className="tags">
            {entry.tags?.split(",").map((s, i) => (
              <a key={i} href={"/tin-tuc?q=" + encodeURIComponent(s.trim())}>
                {s.trim()}
              </a>
            ))}
          </div>
          <More href={"/lien-he?noi-dung=" + encodeURIComponent("Tôi cần tư vấn về " + entry.title)}>
            Trao đổi với My Sơn
          </More>
        </div>
      </div>
      <div className="siblings">
        {prev && (
          <a href={hrefFor(prev)}>
            <ArrowLeft size={17} /> Bài trước <strong>{prev.title}</strong>
          </a>
        )}
        {next && (
          <a href={hrefFor(next)}>
            Bài sau <ArrowRight size={17} />
            <strong>{next.title}</strong>
          </a>
        )}
      </div>
      {related.length > 0 && (
        <section className="listing">
          <Heading title="Bài viết liên quan" />
          <div className="split">
            {related.map((p: Entry) => (
              <NewsCard key={p.id} data={data} post={p} feature />
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
