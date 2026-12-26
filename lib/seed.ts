import { type Entry, type Kind, labels, pages, pic } from "./model";
import { articles, sources } from "./articles";

const updated = "2026-12-01T00:00:00Z";
function item(kind: Kind, slug: string, title: string, fields: Partial<Entry> = {}): Entry {
  return {
    id: kind + "-" + (slug || "home").replaceAll("/", "-"),
    kind,
    slug,
    title,
    updated,
    published: true,
    ...fields,
  };
}

const groups = [
  item("group", "tro-bay", "Tro bay", {
    summary: "Phụ gia khoáng cho bê tông thương phẩm và sản xuất vật liệu xây dựng.",
    body: "<h2>Nguồn gốc và đặc điểm</h2><p>Tro bay là phần hạt mịn được thu từ dòng khí thải khi đốt than trong nhà máy nhiệt điện. Thành phần của tro thay đổi theo nguồn than và công nghệ đốt.</p><p>Khi chọn tro bay cho bê tông, đơn vị sản xuất cần đối chiếu kết quả thí nghiệm của nguồn tro với cấp phối dự kiến.</p><h2>Bảo quản</h2><p>Trao đổi về silo chứa riêng, điều kiện giữ khô và cách nhận diện từng lô với bộ phận vận hành trạm trộn.</p>",
    application: "Trạm trộn bê tông, sản xuất xi măng và cấu kiện đúc sẵn theo cấp phối được duyệt.",
    packaging: "Trao đổi lượng tro khô cần nhận mỗi đợt và điều kiện tiếp nhận xe bồn tại silo.",
    specification:
      "Độ mịn|Theo phiếu thử của nguồn tro\nĐộ ẩm|Đối chiếu theo lô\nMất khi nung|Theo kết quả kiểm nghiệm\nThành phần hóa học|Theo hồ sơ kỹ thuật của nhà cung cấp",
    image: pic("tro-bay"),
    gallery: pic("be-tong") + "\n" + pic("doi-xe"),
    source: sources.ash,
  }),
  item("group", "xi-mang", "Xi măng", {
    summary: "Vật liệu kết dính cho trạm trộn, nhà máy cấu kiện và công trình xây dựng.",
    body: "<h2>Chọn chủng loại xi măng</h2><p>Xi măng tạo hồ kết dính khi trộn với nước. Tên loại và cấp cường độ cần căn cứ vào hồ sơ thiết kế, cấp phối bê tông hoặc yêu cầu của nhà thầu.</p><h2>Giao nhận và lưu kho</h2><p>Với xi măng rời, hãy cho biết vị trí silo và khung giờ xe có thể vào trạm. Với hàng bao, hãy xác nhận quy cách bao, vị trí dỡ hàng và khả năng lưu kho khô ráo.</p>",
    packaging:
      "Dạng rời hoặc đóng bao tùy nguồn hàng. Chủng loại, thương hiệu và quy cách được xác nhận khi báo giá.",
    application: "Bê tông thương phẩm, vữa xây và sản xuất cấu kiện theo yêu cầu của từng công trình.",
    specification:
      "Chủng loại và cấp cường độ|Theo hồ sơ thiết kế\nThời gian đông kết|Đối chiếu phiếu thử\nĐộ mịn|Theo tài liệu của nhà sản xuất",
    image: pic("xi-mang"),
    gallery: pic("kho-bai") + "\n" + pic("be-tong"),
    source: sources.cement,
  }),
  item("group", "dau-nhon", "Dầu nhờn công nghiệp", {
    summary: "Chọn dầu bôi trơn theo thiết bị, điều kiện vận hành và khuyến nghị của nhà sản xuất.",
    body: "<h2>Đối chiếu theo thiết bị</h2><p>Gửi model máy hoặc ảnh nhãn loại dầu đang dùng khi trao đổi với bộ phận tư vấn. Thông tin về tải và nhiệt độ làm việc giúp xác định tài liệu cần kiểm tra.</p><h2>Nhóm ứng dụng</h2><p>Động cơ, hệ thống thủy lực và hộp bánh răng có yêu cầu bôi trơn riêng. Cần đối chiếu cả cấp độ nhớt và yêu cầu tính năng với sổ tay của máy.</p>",
    packaging: "Cung cấp dung tích cần dùng và quy cách can hoặc phuy mong muốn để kiểm tra nguồn hàng.",
    application: "Thiết bị nhà máy, dây chuyền sản xuất, máy công trình và phương tiện vận tải.",
    specification:
      "Cấp độ nhớt|Theo hướng dẫn thiết bị\nLoại dầu và tính năng|Đối chiếu tài liệu sản phẩm\nDung tích|Xác nhận theo quy cách đặt hàng",
    image: pic("dau-nhon"),
    gallery: pic("thung-dau"),
    source: sources.oil,
  }),
];
const topics = [
  ["cong-ty", "Tin tức công ty"],
  ["thi-truong", "Tin tức thị trường"],
  ["tro-bay", "Kiến thức về tro bay"],
  ["xi-mang", "Kiến thức về xi măng"],
  ["van-tai", "Vận tải và logistics"],
  ["dau-nhon", "Kiến thức dầu nhờn"],
  ["hoat-dong", "Hoạt động doanh nghiệp"],
];
const media = [
  "Đội xe",
  "Đội xe",
  "Kho bãi",
  "Sản phẩm",
  "Kho bãi",
  "Sản phẩm",
  "Đội xe",
  "Giao nhận",
  "Kho bãi",
  "Giao nhận",
  "Sản phẩm",
];

export const seed: Entry[] = [
  item("company", "my-son", "Công ty TNHH My Sơn", {
    phone: "0901 234 567",
    email: "info@myson.example",
    address: "123 Đường số 1, Khu công nghiệp, TP. Hồ Chí Minh",
    hours: "Thứ 2 – Thứ 7, 8:00 – 17:00",
    demo: true,
    summary:
      "My Sơn phân phối tro bay, xi măng và dầu nhờn công nghiệp, đồng thời vận chuyển vật liệu rời bằng xe bồn.",
  }),
  item("banner", "cung-ung", "Giải pháp cung ứng vật liệu và vận tải công nghiệp", {
    summary:
      "My Sơn cung cấp tro bay, xi măng, dầu nhờn và dịch vụ vận chuyển bằng xe bồn cho nhà máy, trạm trộn và công trường.",
    image: pic("xe-bon"),
    mobile: pic("mobile"),
    link: "/nang-luc",
    action: "Khám phá năng lực",
    order: "1",
  }),
  item("banner", "nguon-hang", "Nguồn vật liệu cho từng ca sản xuất", {
    summary:
      "Chọn tro bay và xi măng theo hồ sơ kỹ thuật, lên lịch cấp hàng theo sức chứa của trạm và tiến độ thi công.",
    image: pic("nha-may"),
    link: "/san-pham",
    action: "Xem sản phẩm",
    order: "2",
  }),
  item("banner", "giao-hang", "Vận chuyển xe bồn từ nhà máy đến trạm trộn", {
    summary:
      "Gửi điểm lấy hàng, điểm giao và khối lượng dự kiến. My Sơn cùng bạn sắp xếp chuyến xe theo lịch tiếp nhận của trạm.",
    image: pic("van-tai"),
    link: "/dich-vu/van-chuyen-xe-bon",
    action: "Xem dịch vụ",
    order: "3",
  }),
  ...groups,
  ...topics.map(([slug, title]) => item("topic", slug, title)),
  ...articles.map((a) => item("article", a.slug, a.title, { author: "Ban biên tập My Sơn", ...a })),
  ...Object.entries(labels).map(([name, title], i) =>
    item("media", name, title, { image: pic(name), category: media[i], demo: true }),
  ),
  ...Object.entries(pages).map(([path, [title, summary]]) => item("page", path, title, { summary })),
];
