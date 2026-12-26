import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Action, Body, Breadcrumb, Download, Heading, More, PageIntro, paginate, Pagination } from "./common";
import { type Catalog, type Entry, type Query, hrefFor, lines, param, fold, labels } from "@/lib/model";
import { ImageGallery } from "./gallery";
import { Photo } from "./photo";

export type ViewProps = { entry: Entry; data: Catalog; q: Query };

function ProductCard({ item }: { item: Entry }) {
  return (
    <a className="product-card zoom" href={hrefFor(item)}>
      <Photo src={item.image} alt="" />
      <h3>
        {item.title} <ArrowUpRight size={20} />
      </h3>
      <p>{item.summary}</p>
    </a>
  );
}

export function Products({ data, entry }: ViewProps) {
  return (
    <>
      <PageIntro entry={entry} data={data} title="Danh mục sản phẩm" />
      <div className="wrap collections">
        {data.group.map((group, i) => (
          <section key={group.id} className="split">
            <a className="zoom" href={hrefFor(group)}>
              <Photo src={group.image} alt={group.title} eager={!i} />
            </a>
            <div>
              <h2>{group.title}</h2>
              <p>{group.summary}</p>
              <dl>
                <dt>Ứng dụng</dt>
                <dd>{group.application}</dd>
                <dt>Quy cách cung ứng</dt>
                <dd>{group.packaging}</dd>
              </dl>
              <More href={hrefFor(group)}>Thông tin sản phẩm</More>
            </div>
          </section>
        ))}
      </div>
    </>
  );
}

export function SearchBar({ q, placeholder }: { q: Query; placeholder: string }) {
  return (
    <label className="search-field">
      Tìm kiếm
      <input type="search" name="q" defaultValue={param(q, "q")} placeholder={placeholder} maxLength={120} />
    </label>
  );
}
export function Filters({
  options,
  q,
  reset,
  placeholder,
}: {
  options: [string, string, string[]][];
  q: Query;
  reset: string;
  placeholder: string;
}) {
  return (
    <form className="filters" method="get" action={reset}>
      <SearchBar q={q} placeholder={placeholder} />
      {options.map(([key, label, values]) => (
        <label key={key}>
          {label}
          <select name={key} defaultValue={param(q, key)}>
            <option value="">Tất cả</option>
            {values.map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </label>
      ))}
      <button className="ts-button">
        Tìm kiếm <ArrowRight size={17} />
      </button>
      {Object.values(q).some(Boolean) && (
        <a className="reset" href={reset}>
          Xóa bộ lọc
        </a>
      )}
    </form>
  );
}
export function Technical({ item }: { item: Entry }) {
  const rows = lines(item.specification);
  return (
    <section className="spec" id="thong-so">
      {rows.length > 0 && (
        <>
          <h2>Thông số kỹ thuật</h2>
          <table>
            <thead>
              <tr>
                <th>Chỉ tiêu</th>
                <th>{item.kind === "group" ? "Căn cứ đối chiếu" : "Thông tin sản phẩm"}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((line, i) => {
                const [label, value] = line.split("|");
                return (
                  <tr key={i}>
                    <th scope="row">{label}</th>
                    <td>{value}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </>
      )}
      <Download src={item.document}>Tải tài liệu sản phẩm</Download>
      {item.source && (
        <a className="source" href={item.source} rel="noreferrer" target="_blank">
          Tài liệu tham khảo · {new URL(item.source).hostname} <ArrowUpRight size={16} />
        </a>
      )}
    </section>
  );
}

function Inventory({ entry, data, q }: ViewProps) {
  const products = data.product.filter((p) => p.category === entry.slug);
  const fields = ["brand", "type", "application", "viscosity", "packaging"] as const;
  const names = ["Thương hiệu", "Nhóm sản phẩm", "Ứng dụng", "Cấp độ nhớt", "Đóng gói"];
  if (!products.length)
    return (
      <section className="wrap block split sourcing">
        <div>
          <Heading title="Bạn cần tìm loại dầu nào?" />
          <p>
            Nhập những thông tin bạn có trên nhãn dầu hoặc sổ tay thiết bị. My Sơn sẽ đối chiếu yêu cầu với
            nguồn hàng khi báo giá.
          </p>
        </div>
        <form className="form-fields" action="/bao-gia" method="get">
          <input type="hidden" name="san-pham" value={entry.title} />
          {fields.map((field, i) => (
            <label key={field}>
              {names[i]}
              <input name={field} maxLength={100} />
            </label>
          ))}
          <button className="ts-button" type="submit">
            Tiếp tục báo giá <ArrowRight size={17} />
          </button>
        </form>
      </section>
    );
  const options: [string, string, string[]][] = fields.map((key, i) => [
    key,
    names[i],
    Array.from(new Set(products.map((p) => p[key] || "").filter(Boolean))),
  ]);
  const found = products.filter(
    (p) =>
      fold(p.title + " " + p.brand).includes(fold(param(q, "q"))) &&
      fields.every((k) => !param(q, k) || param(q, k) === p[k]),
  );
  const results = paginate(found, q);
  return (
    <section className="block wrap">
      <Heading title="Tra cứu sản phẩm" />
      <Filters reset={hrefFor(entry)} q={q} options={options} placeholder="Tên sản phẩm, thương hiệu" />
      {found.length ? (
        <div className="product-grid">
          {results.list.map((p) => (
            <ProductCard key={p.id} item={p} />
          ))}
        </div>
      ) : (
        <div className="empty">
          <h3>Không có sản phẩm phù hợp</h3>
          <p>Thử đổi từ khóa hoặc bỏ bớt điều kiện lọc.</p>
          <More href={"/bao-gia?san-pham=" + encodeURIComponent(entry.title)}>Yêu cầu tư vấn</More>
        </div>
      )}
      <Pagination {...results} q={q} />
    </section>
  );
}
export function ProductDetail({ entry, data, q }: ViewProps) {
  const photos = [entry.image || "", ...lines(entry.gallery)].filter(Boolean).map((src, i) => {
    const label = labels[src.split("/").pop()!.split(".")[0]];
    return { src, title: label || entry.title + " · " + (i + 1), demo: !!label };
  });
  const related = [
    ...data.product.filter((p) => p.category === entry.category && p.id !== entry.id),
    ...data.group.filter((p) => p.id !== entry.id),
  ].slice(0, 3);
  const inventory =
    entry.kind === "group" &&
    (entry.slug === "dau-nhon" || data.product.some((p) => p.category === entry.slug));
  return (
    <>
      <div className="wrap">
        <Breadcrumb data={data} entry={entry} />
        <section className="product-main split">
          <ImageGallery items={photos} compact />
          <div>
            <div className="kicker">{entry.brand || "Sản phẩm"}</div>
            <h1>{entry.title}</h1>
            <p>{entry.summary}</p>
            <dl>
              {entry.type && (
                <>
                  <dt>Nhóm</dt>
                  <dd>{entry.type}</dd>
                </>
              )}
              {entry.viscosity && (
                <>
                  <dt>Cấp độ nhớt</dt>
                  <dd>{entry.viscosity}</dd>
                </>
              )}
              <dt>Ứng dụng</dt>
              <dd>{entry.application}</dd>
              <dt>Quy cách cung ứng</dt>
              <dd>{entry.packaging}</dd>
            </dl>
            <Action href={"/bao-gia?san-pham=" + encodeURIComponent(entry.title)}>Yêu cầu báo giá</Action>
          </div>
        </section>
        <div className="split block technical">
          <Body html={entry.body} />
          <Technical item={entry} />
        </div>
      </div>
      {inventory && (
        <div className="soft">
          <Inventory {...{ entry, data, q }} />
        </div>
      )}
      <section className="wrap block related">
        <Heading title="Sản phẩm liên quan" />
        <div className="product-grid">
          {related.map((p) => (
            <ProductCard key={p.id} item={p} />
          ))}
        </div>
      </section>
    </>
  );
}
