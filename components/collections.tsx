import { type Entry, business, fold, hrefFor, lines, mediaGroups, param, pic } from "@/lib/model";
import {
  Action,
  Body,
  Breadcrumb,
  Download,
  Heading,
  More,
  PageIntro,
  Pagination,
  Partners,
  ProjectGrid,
  paginate,
} from "./common";
import { ImageGallery } from "./gallery";
import { Photo } from "./photo";
import { Filters, type ViewProps } from "./products";

export function Projects(props: ViewProps) {
  const { q, data } = props;
  const category = param(q, "linh-vuc");
  const items = data.project.filter(
    (p) =>
      (!category || p.category === category) &&
      fold([p.title, p.location, p.summary].join(" ")).includes(fold(param(q, "q"))),
  );
  const result = paginate(items, q);
  return (
    <>
      <PageIntro {...props} title="Dự án tiêu biểu" />
      <div className="wrap listing">
        <Filters
          reset="/du-an"
          options={[["linh-vuc", "Lĩnh vực", business]]}
          placeholder="Tên dự án hoặc địa điểm"
          q={q}
        />
        {items.length ? (
          <ProjectGrid items={result.list} />
        ) : (
          <section className="empty-project split">
            <Photo src={pic("nha-may")} eager />
            <div>
              <h2>
                {data.project.length ? "Không tìm thấy dự án phù hợp" : "Cần hồ sơ cho một dự án tương tự?"}
              </h2>
              <p>
                {data.project.length
                  ? "Thử tìm theo địa điểm hoặc chọn tất cả lĩnh vực."
                  : "Hiện chưa có hồ sơ dự án công khai. Hãy gửi lĩnh vực, vị trí công trường và nhu cầu vật liệu để My Sơn tư vấn trực tiếp."}
              </p>
              {data.project.length ? (
                <More href="/du-an">Xem tất cả dự án</More>
              ) : (
                <More href="/lien-he?noi-dung=Tôi muốn tìm hiểu hồ sơ dự án">Yêu cầu hồ sơ dự án</More>
              )}
            </div>
          </section>
        )}
        <Pagination {...result} q={q} />
      </div>
    </>
  );
}
export function ProjectDetail({ entry, data }: ViewProps) {
  const related = data.project
    .filter((p) => p.id !== entry.id)
    .sort((a, b) => Number(b.category === entry.category) - Number(a.category === entry.category));
  return (
    <article className="wrap listing">
      <Breadcrumb entry={entry} data={data} />
      <div className="kicker">
        {entry.location} · {entry.category}
      </div>
      <h1>{entry.title}</h1>
      <Photo className="wide-image" src={entry.image} eager alt={entry.title} />
      <div className="split guide-copy">
        <div>
          <h2>Tổng quan</h2>
          <p>{entry.summary}</p>
          <Body html={entry.body} />
        </div>
        <dl>
          <dt>Nhu cầu khách hàng</dt>
          <dd>{entry.needs}</dd>
          <dt>Phạm vi công việc</dt>
          <dd>{entry.scope}</dd>
          <dt>Sản phẩm và dịch vụ</dt>
          <dd>{entry.category}</dd>
          <dt>Kết quả</dt>
          <dd>{entry.results}</dd>
        </dl>
      </div>
      <ImageGallery
        items={lines(entry.gallery).map((src, i) => ({ src, title: entry.title + " · " + (i + 1) }))}
      />
      {related.length > 0 && (
        <section className="block">
          <Heading title="Dự án liên quan" />
          <ProjectGrid items={related.slice(0, 3)} />
        </section>
      )}
      <More href="/du-an">Tất cả dự án</More>
    </article>
  );
}

export function Partnership(props: ViewProps) {
  const items = props.data.partner;
  const groups = [
    ["Nhà máy và trạm trộn", "Lên lịch nhận tro bay, xi măng rời theo ca và theo sức chứa của silo."],
    ["Nhà thầu xây dựng", "Phối hợp chủng loại vật liệu và lịch giao theo từng hạng mục."],
    ["Vận tải và sản xuất", "Trao đổi tuyến vận chuyển, dầu nhờn cho phương tiện và thiết bị công nghiệp."],
    ["Đại lý và nhà phân phối", "Đề xuất sản phẩm, khu vực phân phối và nhu cầu cấp hàng định kỳ."],
  ];
  return (
    <>
      <PageIntro {...props} />
      {items.length > 0 && (
        <section className="wrap listing">
          {Array.from(new Set(items.map((i) => i.category))).map((group) => (
            <div key={group}>
              <Heading title={group || "Đối tác"} />
              <Partners items={items.filter((i) => i.category === group)} />
            </div>
          ))}
        </section>
      )}
      <section className="wrap split listing collaboration">
        <Photo src={pic("giao-nhan")} eager />
        <div>
          <h2>Hình thức hợp tác theo ngành</h2>
          <dl>
            {groups.map(([name, desc]) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd>{desc}</dd>
              </div>
            ))}
          </dl>
          <Action href="/lien-he?noi-dung=Tôi muốn hợp tác với My Sơn">Trở thành đối tác</Action>
        </div>
      </section>
    </>
  );
}

export function Library(props: ViewProps) {
  const { data, q } = props;
  const current = param(q, "muc");
  const list = data.media.filter((it) => !current || it.category === current);
  const images = list
    .filter((it) => it.image && !it.document)
    .map((it) => ({ src: it.image!, title: it.title, video: it.category === "Video", demo: it.demo }));
  const documents = list.filter((it) => it.document);
  return (
    <>
      <PageIntro {...props} />
      <div className="wrap listing">
        <nav className="topics" aria-label="Loại tư liệu">
          {["", ...mediaGroups].map((m) => (
            <a
              key={m}
              aria-current={m === current ? "page" : undefined}
              href={m ? "/thu-vien?muc=" + encodeURIComponent(m) : "/thu-vien"}
            >
              {m || "Tất cả"}
            </a>
          ))}
        </nav>
        {images.some((it) => it.demo) && (
          <p className="note">Ảnh minh họa cho vật liệu, phương tiện và hoạt động giao nhận.</p>
        )}
        <ImageGallery items={images} />
        {documents.length > 0 && (
          <div className="documents">
            {documents.map((doc: Entry) => (
              <Download key={doc.id} src={doc.document}>
                {doc.title}
              </Download>
            ))}
          </div>
        )}
        {!list.length && (
          <div className="empty">
            <h2>Chưa có tư liệu công khai</h2>
            <p>Liên hệ với My Sơn để hỏi về {current.toLowerCase()} bạn cần.</p>
            <More
              href={
                "/lien-he?noi-dung=" + encodeURIComponent("Tôi cần thông tin về " + current.toLowerCase())
              }
            >
              Yêu cầu tư liệu
            </More>
          </div>
        )}
      </div>
    </>
  );
}
