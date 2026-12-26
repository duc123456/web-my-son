import { ArrowUpRight, Check, Plus } from "lucide-react";
import { type Catalog, type Entry, hrefFor, pic } from "@/lib/model";
import { Action, Download, Heading, Highlights, More, Partners, ProjectGrid } from "./common";
import { HeroBanner } from "./hero";
import { Applications } from "./applications";
import { Photo } from "./photo";

const values = [
  ["Nguồn cung ổn định", "Cùng nhà máy lên lịch đặt hàng theo lượng tiêu thụ và mức dự trữ cần thiết."],
  ["Kiểm soát chất lượng", "Đối chiếu yêu cầu kỹ thuật và hồ sơ lô hàng trước khi bàn giao."],
  ["Giao nhận đúng kế hoạch", "Thống nhất giờ xe đến, người nhận và sức chứa của silo theo từng ca."],
  [
    "Phù hợp với từng điểm giao",
    "Chọn quy cách cung ứng và phương tiện theo điều kiện tiếp nhận của công trường.",
  ],
  ["Đồng hành lâu dài", "Ghi nhận phản hồi sau giao hàng và điều chỉnh kế hoạch cho các đợt sau."],
];
const steps = [
  ["Tiếp nhận yêu cầu", "Ghi nhận loại hàng, khối lượng, địa điểm và lịch dự kiến."],
  ["Tư vấn phương án", "Đối chiếu sản phẩm, quy cách và điều kiện vận chuyển."],
  ["Thống nhất báo giá", "Xác nhận đơn giá, chi phí giao nhận và điều khoản."],
  ["Điều phối giao hàng", "Sắp xếp xe và liên hệ đầu mối tại điểm nhận."],
  ["Hỗ trợ sau giao hàng", "Đối chiếu chứng từ và tiếp nhận phản hồi của khách hàng."],
];

export function Process() {
  return (
    <section className="block wrap">
      <Heading title="Quy trình hợp tác" />
      <ol className="steps">
        {steps.map(([title, desc]) => (
          <li key={title}>
            <h3>{title}</h3>
            <p>{desc}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function Values() {
  return (
    <section className="values soft">
      <div className="wrap block split">
        <div>
          <div className="kicker">Vì sao chọn My Sơn</div>
          <h2>Từ kế hoạch sản xuất đến từng chuyến giao</h2>
        </div>
        <div className="folds">
          {values.map(([title, text], i) => (
            <details key={title} open={i === 0}>
              <summary>
                {title}
                <Plus />
              </summary>
              <p>{text}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Company({ info, full = false }: { info: Entry; full?: boolean }) {
  return (
    <section className="block wrap split about">
      <div className="company-photo reveal">
        <Photo src={pic("giao-nhan")} />
        <Photo src={pic("doi-xe")} />
      </div>
      <div>
        <h2>{info.title}</h2>
        <p>{info.summary}</p>
        <p>
          Với mỗi đơn hàng, chúng tôi cùng khách hàng xác định loại vật liệu, lượng cần dùng theo ca và thời
          điểm xe có thể vào trạm. Từ đó, hai bên thống nhất nguồn hàng và lịch giao phù hợp.
        </p>
        {full ? (
          <Download src={info.document}>Tải hồ sơ năng lực</Download>
        ) : (
          <More href="/gioi-thieu">Tìm hiểu về My Sơn</More>
        )}
      </div>
    </section>
  );
}
export function Sectors({ groups }: { groups: Entry[] }) {
  const items = groups
    .slice(0, 3)
    .map((g) => ({
      title: "Phân phối " + g.title.toLowerCase().replace(" công nghiệp", ""),
      href: hrefFor(g),
      image: g.image,
      desc: g.summary,
    }));
  items.splice(2, 0, {
    title: "Vận chuyển xe bồn",
    href: "/dich-vu/van-chuyen-xe-bon",
    image: pic("doi-xe"),
    desc: "Vận chuyển xi măng rời, tro bay từ nhà máy đến silo.",
  });
  return (
    <section className="sectors">
      <div className="wrap">
        <Heading title="Lĩnh vực kinh doanh" />
      </div>
      <div className="sector-rail">
        {items.map((it) => (
          <a className="zoom" key={it.href} href={it.href}>
            <Photo src={it.image} alt="" />
            <div>
              <ArrowUpRight />
              <h3>{it.title}</h3>
              <p>{it.desc}</p>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}

export function Home({ data }: { data: Catalog }) {
  const posts = [...data.article].sort((a, b) => Number(!!b.featured) - Number(!!a.featured));
  return (
    <>
      <HeroBanner slides={data.banner} />
      <Company info={data.company[0]} />
      <Sectors groups={data.group} />
      <Applications items={data.group} />
      <section className="transit">
        <Photo src={pic("van-tai")} />
        <div className="wrap">
          <div className="reveal">
            <div className="kicker">Năng lực vận tải</div>
            <h2>Xe bồn chở xi măng rời và tro bay</h2>
            <p>
              My Sơn đối chiếu điểm lấy hàng, tuyến đường và giờ nhận tại silo để sắp xếp phương tiện cho từng
              chuyến.
            </p>
            <ul>
              {[
                "Xác nhận khu vực phục vụ theo tuyến",
                "Kiểm tra xe và điều kiện an toàn tại điểm giao",
                "Theo dõi chuyến đi và hỗ trợ đối soát",
              ].map((t) => (
                <li key={t}>
                  <Check size={18} />
                  {t}
                </li>
              ))}
            </ul>
            <Action href="/nang-luc/doi-xe" style="ghost">
              Tìm hiểu về đội xe
            </Action>
          </div>
        </div>
      </section>
      <Values />
      <Process />
      {data.project.length > 0 && (
        <section className="wrap block">
          <Heading title="Dự án tiêu biểu">
            <More href="/du-an">Tất cả dự án</More>
          </Heading>
          <ProjectGrid items={data.project.slice(0, 3)} />
        </section>
      )}
      {data.partner.length > 0 && (
        <section className="soft">
          <div className="wrap block">
            <Heading title="Đối tác và khách hàng">
              <More href="/doi-tac">Xem đối tác</More>
            </Heading>
            <Partners items={data.partner} />
          </div>
        </section>
      )}
      <Highlights data={data} items={posts} />
    </>
  );
}
