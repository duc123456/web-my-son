import { ArrowUpRight } from "lucide-react";
import { type Entry, pages, pic, subpages, param, options } from "@/lib/model";
import { Action, Body, Breadcrumb, ContactInfo, Download, Heading, More, PageIntro } from "./common";
import { Company, Process, Values } from "./home";
import { ContactForm, QuoteForm } from "./forms";
import { ImageGallery } from "./gallery";
import { Photo } from "./photo";
import type { ViewProps } from "./products";

function ImageTitle({ entry, data, src, title }: ViewProps & { src: string; title?: string }) {
  return (
    <section className="image-title">
      <Photo src={src} eager />
      <div className="wrap">
        <Breadcrumb entry={entry} data={data} />
        <h1>{title || entry.title}</h1>
      </div>
    </section>
  );
}
export function About(props: ViewProps) {
  const info = props.data.company[0];
  return (
    <>
      <ImageTitle {...props} src={pic("nha-may")} title="Giới thiệu My Sơn" />
      <Company full info={info} />
      {info.history && (
        <section className="wrap history">
          <h2>Hành trình phát triển</h2>
          <p>{info.history}</p>
        </section>
      )}
      <section className="mission">
        <div className="wrap block">
          <h2>Vững nguồn cung – Thông suốt vận tải – Đồng hành phát triển.</h2>
          <div className="split">
            <div>
              <h3>Tầm nhìn</h3>
              <p>
                Trở thành đối tác cung ứng lâu dài của các nhà máy và công trường, từ khâu chọn vật liệu đến
                tổ chức giao nhận.
              </p>
            </div>
            <div>
              <h3>Sứ mệnh</h3>
              <p>
                Giúp doanh nghiệp chủ động nguồn hàng cho từng ca sản xuất bằng cách phối hợp lịch cung ứng
                với lịch vận tải.
              </p>
            </div>
          </div>
        </div>
      </section>
      <Values />
      <section className="wrap split block">
        <div>
          <Heading title="Định hướng phát triển" />
          <p>
            My Sơn tập trung vào khả năng truy xuất từng đợt hàng và phối hợp thông tin giữa nhà cung cấp, nhà
            xe và người nhận. Khi kế hoạch thay đổi, chúng tôi cùng khách hàng thống nhất lại lịch và chi phí
            trước khi thực hiện.
          </p>
          <More href="/doi-tac">Hợp tác với My Sơn</More>
        </div>
        <Photo src={pic("kho-bai")} className="landscape reveal" />
      </section>
    </>
  );
}

const operationImages: Record<string, string> = {
  "dich-vu/van-chuyen-xe-bon": "van-tai",
  "dich-vu/giai-phap-cung-ung": "nha-may",
  "nang-luc/doi-xe": "doi-xe",
  "nang-luc/kho-bai": "kho-bai",
  "nang-luc/quan-ly-chat-luong": "giao-nhan",
};
function ServiceCard({ path }: { path: string }) {
  return (
    <a href={"/" + path} className="service-card zoom">
      <Photo src={pic(operationImages[path])} alt="" eager />
      <div>
        <h2>{pages[path][0]}</h2>
        <p>{pages[path][1]}</p>
        <span className="more">
          Xem dịch vụ <ArrowUpRight size={18} />
        </span>
      </div>
    </a>
  );
}

export function Services(props: ViewProps) {
  return (
    <>
      <PageIntro {...props} title="Dịch vụ cung ứng và vận tải" />
      <div className="wrap services">
        {subpages("dich-vu").map((path) => (
          <ServiceCard path={path} key={path} />
        ))}
      </div>
      <Process />
    </>
  );
}

const guides: Record<string, [string, string][]> = {
  "dich-vu/giai-phap-cung-ung": [
    [
      "Xác định nhu cầu từng đợt",
      "Bắt đầu từ khối lượng theo tuần hoặc theo ca. Với mỗi sản phẩm, hãy gửi tiêu chí kỹ thuật, quy cách và hồ sơ cần có khi nhận hàng.",
    ],
    [
      "Kiểm tra nguồn và phương tiện",
      "My Sơn đối chiếu khả năng cấp hàng với thời gian vận chuyển, sức chứa kho hoặc silo và các khung giờ xe được vào nhà máy.",
    ],
    [
      "Điều chỉnh theo tiến độ",
      "Hai bên thống nhất đầu mối báo thay đổi. Sau mỗi đợt, lượng đã nhận được đối chiếu với kế hoạch để xác định đơn tiếp theo.",
    ],
  ],
  "nang-luc/doi-xe": [
    [
      "Lựa chọn xe bồn",
      "Với tro bay và xi măng rời, bộ phận điều phối cần biết loại bột, khối lượng mỗi lần nhận và đặc điểm silo để đối chiếu cấu hình xe.",
    ],
    [
      "Điều kiện tuyến đường",
      "Cung cấp vị trí cổng vào, giới hạn đường nội bộ và thời gian cho phép nhận hàng. My Sơn xác nhận xe phù hợp, tải trọng và khu vực phục vụ khi báo giá.",
    ],
    [
      "Bảo dưỡng và an toàn",
      "Lịch bảo dưỡng và tình trạng phương tiện cần được kiểm tra trước khi xếp chuyến. Tài xế phối hợp với người phụ trách tại cơ sở để thực hiện quy định an toàn của điểm giao.",
    ],
  ],
  "nang-luc/kho-bai": [
    [
      "Hàng rời và silo",
      "Tách rõ vị trí tiếp nhận cho từng loại vật liệu. Thống nhất sức chứa còn trống và xác nhận silo trước khi điều xe đến.",
    ],
    [
      "Vật liệu đóng bao",
      "Bố trí khu vực khô, nhận diện lô theo chứng từ và tính trước diện tích xếp hàng. Kiểm tra đường tiếp cận của phương tiện dỡ hàng.",
    ],
    [
      "Dầu nhờn và hàng đóng phuy",
      "Cần xác nhận quy cách bao bì, vị trí lưu trữ và hướng dẫn của nhà sản xuất. Khi yêu cầu giao hàng, hãy cho biết thiết bị nâng hạ sẵn có.",
    ],
  ],
  "nang-luc/quan-ly-chat-luong": [
    [
      "Trước khi xác nhận đơn",
      "Hai bên thống nhất loại vật liệu, tiêu chí cần đối chiếu, yêu cầu lấy mẫu và danh sách tài liệu đi kèm.",
    ],
    [
      "Khi xuất và nhận hàng",
      "Kiểm tra thông tin trên chứng từ, tên hàng, mã lô và khối lượng. Đối chiếu phiếu kiểm nghiệm khi có yêu cầu trong đơn đặt hàng.",
    ],
    [
      "Khi có sai lệch",
      "Ghi nhận thời gian và tình trạng thực tế, lưu hình ảnh và phiếu giao hàng. Liên hệ đầu mối của My Sơn để cùng kiểm tra theo lô và thống nhất hướng xử lý.",
    ],
  ],
};
export function Capacity(props: ViewProps) {
  return (
    <>
      <PageIntro {...props} title="Năng lực cung ứng và vận tải" />
      <div className="wrap split capability">
        <Photo src={pic("doi-xe")} eager />
        <div className="list-lines">
          {subpages("nang-luc").map((path) => (
            <a href={"/" + path} key={path}>
              <div>
                <h2>{pages[path][0]}</h2>
                <p>{pages[path][1]}</p>
              </div>
              <ArrowUpRight />
            </a>
          ))}
        </div>
      </div>
      <section className="wrap block split">
        <div>
          <Heading title="Nguồn hàng và điều phối" />
          <p>
            Từ yêu cầu kỹ thuật và thời gian sản xuất, My Sơn kiểm tra nguồn tro bay, xi măng hoặc dầu nhờn.
            Lịch cấp hàng được thống nhất với người phụ trách kho để hạn chế xe chờ tại điểm nhận.
          </p>
          <More href="/dich-vu/giai-phap-cung-ung">Giải pháp cung ứng</More>
        </div>
        <div>
          <Heading title="Khu vực phục vụ" />
          <p>
            Khả năng bố trí xe tùy thuộc nơi lấy hàng, điều kiện tuyến và khung giờ nhà máy tiếp nhận. Gửi địa
            chỉ hai đầu tuyến để kiểm tra phương tiện và chi phí dự kiến.
          </p>
          <More href="/dich-vu/van-chuyen-xe-bon#bao-gia">Gửi tuyến vận chuyển</More>
          <Download src={props.data.company[0].document}>Tải hồ sơ năng lực</Download>
        </div>
      </section>
    </>
  );
}
export function OperationDetail(props: ViewProps) {
  const { entry } = props;
  return (
    <>
      <PageIntro {...props} />
      <section className="wrap split guide">
        <Photo src={pic(operationImages[entry.slug])} eager />
        <div>
          {guides[entry.slug].map(([title, desc]) => (
            <div key={title}>
              <h2>{title}</h2>
              <p>{desc}</p>
            </div>
          ))}
          <Action
            href={
              "/bao-gia?san-pham=" +
              encodeURIComponent(
                entry.slug === "nang-luc/doi-xe" ? "Vận chuyển xe bồn" : "Giải pháp cung ứng",
              )
            }
          >
            Yêu cầu tư vấn
          </Action>
        </div>
      </section>
      {entry.slug.startsWith("dich-vu") ? (
        <Process />
      ) : (
        <div className="wrap siblings">
          {subpages("nang-luc")
            .filter((s) => s !== entry.slug)
            .map((s) => (
              <More key={s} href={"/" + s}>
                {pages[s][0]}
              </More>
            ))}
        </div>
      )}
    </>
  );
}

export function Transport(props: ViewProps) {
  return (
    <>
      <ImageTitle {...props} src={pic("van-tai")} />
      <section className="wrap split block">
        <div>
          <Heading title="Từ điểm nạp đến silo tiếp nhận" />
          <p>
            My Sơn vận chuyển tro bay và xi măng rời bằng xe bồn. Mỗi chuyến được sắp xếp theo khối lượng,
            thời gian lấy hàng và điều kiện giao nhận tại nhà máy hoặc trạm trộn.
          </p>
          <More href="#bao-gia">Báo giá theo tuyến</More>
        </div>
        <div className="folds">
          <details open>
            <summary>Phương tiện và phạm vi giao hàng</summary>
            <p>
              Gửi địa chỉ hai đầu tuyến để xác nhận loại xe, tải trọng, thời gian vận chuyển và khả năng phục
              vụ.
            </p>
          </details>
          <details>
            <summary>Điều phối và xác nhận hàng</summary>
            <p>
              Điều phối viên thống nhất lịch nạp và giờ dự kiến đến trạm. Khi hoàn thành, hai bên đối chiếu
              phiếu cân, loại hàng và xác nhận của người nhận.
            </p>
          </details>
          <details>
            <summary>An toàn và bảo dưỡng xe</summary>
            <p>
              Việc xếp chuyến cần tính đến lịch bảo dưỡng, điều kiện tiếp cận silo và yêu cầu an toàn của cơ
              sở. Đầu mối vận hành của hai bên xác nhận vị trí giao trước khi dỡ hàng.
            </p>
          </details>
        </div>
      </section>
      <div className="wrap">
        <ImageGallery
          items={props.data.media
            .filter((it) => it.category === "Đội xe" && it.image)
            .map((it) => ({ src: it.image!, title: it.title, demo: it.demo }))}
        />
      </div>
      <Process />
      <section id="bao-gia" className="soft">
        <div className="wrap block form-layout">
          <div>
            <h2>Báo giá vận chuyển xe bồn</h2>
            <p>Cho biết điểm nạp, địa chỉ giao và khối lượng dự kiến để My Sơn kiểm tra tuyến xe.</p>
            <More href="/nang-luc/doi-xe">Tìm hiểu phương tiện</More>
          </div>
          <QuoteForm mode="transport" />
        </div>
      </section>
    </>
  );
}
export function Inquiry({ entry, data, q }: ViewProps) {
  const info = data.company[0];
  const quote = entry.slug === "bao-gia";
  const oilFields = {
    brand: "Thương hiệu",
    type: "Nhóm sản phẩm",
    application: "Ứng dụng",
    viscosity: "Cấp độ nhớt",
    packaging: "Đóng gói",
  };
  const details = Object.entries(oilFields)
    .filter(([key]) => param(q, key))
    .map(([key, label]) => label + " – " + param(q, key))
    .join("\n");
  return (
    <div className="wrap inquiry">
      <Breadcrumb entry={entry} data={data} />
      <div className="form-layout">
        <div>
          <h1>{entry.title}</h1>
          <p>{entry.summary}</p>
          <h2>{info.title}</h2>
          <ContactInfo info={info} />
          {quote ? (
            <More href="/dich-vu/van-chuyen-xe-bon#bao-gia">Báo giá vận chuyển theo tuyến</More>
          ) : (
            <More href="/bao-gia">Gửi yêu cầu báo giá</More>
          )}
        </div>
        <div className="soft form-box">
          {quote ? (
            <QuoteForm
              mode="quote"
              services={options(data)}
              selected={param(q, "san-pham")}
              message={details}
            />
          ) : (
            <ContactForm message={param(q, "noi-dung")} />
          )}
        </div>
      </div>
      {!info.demo && !quote && info.address && (
        <iframe
          className="map"
          title="Vị trí công ty trên Google Maps"
          loading="lazy"
          src={"https://maps.google.com/maps?q=" + encodeURIComponent(info.address) + "&output=embed"}
        />
      )}
    </div>
  );
}
export function Policy({ entry, data }: ViewProps) {
  const privacy = entry.slug === "chinh-sach-bao-mat";
  return (
    <div className="wrap policy">
      <Breadcrumb entry={entry} data={data} />
      <h1>{entry.title}</h1>
      {entry.body ? (
        <Body html={entry.body} />
      ) : (
        <div className="prose">
          {privacy ? (
            <>
              <h2>Thông tin được tiếp nhận</h2>
              <p>
                Khi bạn gửi biểu mẫu, My Sơn lưu họ tên, đơn vị, số điện thoại, email và thông tin về sản
                phẩm, tuyến xe hoặc yêu cầu mà bạn cung cấp.
              </p>
              <h2>Mục đích và quyền truy cập</h2>
              <p>
                Người phụ trách kinh doanh và quản trị viên sử dụng dữ liệu để liên hệ, tư vấn báo giá và theo
                dõi yêu cầu. Website dùng cookie phiên khi quản trị viên đăng nhập và giới hạn tần suất gửi
                biểu mẫu để giảm thư rác.
              </p>
              <h2>Quản lý dữ liệu của bạn</h2>
              <p>
                Yêu cầu được lưu trong hệ thống cho đến khi người có quyền xóa. Bạn có thể đề nghị kiểm tra,
                sửa hoặc xóa dữ liệu qua trang <a href="/lien-he">Liên hệ</a>. Vui lòng nêu thời điểm và số
                điện thoại đã dùng khi gửi yêu cầu.
              </p>
            </>
          ) : (
            <>
              <h2>Thông tin sản phẩm và dịch vụ</h2>
              <p>
                Nội dung giới thiệu giúp bạn lựa chọn nhóm hàng và chuẩn bị yêu cầu. Chủng loại, giá, lịch
                giao, thông số và trách nhiệm các bên được xác nhận trong báo giá hoặc hợp đồng cụ thể.
              </p>
              <h2>Hình ảnh và tài liệu</h2>
              <p>
                Hình ảnh minh họa mô phỏng bối cảnh công nghiệp. Quy mô thực tế của đội xe, kho bãi và dự án
                cần đối chiếu với hồ sơ do công ty xác nhận. Chỉ sử dụng tài liệu theo quyền của chủ sở hữu.
              </p>
              <h2>Trao đổi và phản hồi</h2>
              <p>
                Vui lòng cung cấp thông tin liên hệ chính xác và chỉ gửi dữ liệu bạn có quyền chia sẻ. Nếu
                phát hiện nội dung cần điều chỉnh, hãy <a href="/lien-he">gửi phản hồi</a> tới My Sơn.
              </p>
            </>
          )}
        </div>
      )}
    </div>
  );
}
