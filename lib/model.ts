export const sections = {
  lead: "Yêu cầu khách hàng",
  article: "Bài viết",
  topic: "Danh mục tin",
  product: "Sản phẩm",
  group: "Nhóm sản phẩm",
  project: "Dự án",
  partner: "Đối tác",
  banner: "Banner trang chủ",
  media: "Ảnh, video và tài liệu",
  company: "Thông tin công ty",
  page: "Nội dung trang & SEO",
  user: "Tài khoản",
} as const;

export type Section = keyof typeof sections;
export type Kind = Exclude<Section, "lead" | "user">;
export type Role = "admin" | "editor" | "sales";
export type Account = { id: string; email: string; role: Role; active: boolean };
export const roles = { admin: "Quản trị viên", editor: "Biên tập viên", sales: "Kinh doanh" };
export const statuses = ["Mới", "Đang xử lý", "Đã xử lý"] as const;
export function allowed(role: Role, section: Section) {
  if (role === "admin") return true;
  if (role === "sales") return section === "lead";
  return !["user", "lead", "company"].includes(section);
}

export type Entry = {
  id: string;
  kind: Kind;
  title: string;
  slug: string;
  published: boolean;
  updated: string;
  views?: number;
  summary?: string;
  body?: string;
  image?: string;
  mobile?: string;
  gallery?: string;
  category?: string;
  tags?: string;
  author?: string;
  date?: string;
  source?: string;
  featured?: boolean;
  seoTitle?: string;
  seoDescription?: string;
  application?: string;
  specification?: string;
  packaging?: string;
  brand?: string;
  type?: string;
  viscosity?: string;
  document?: string;
  location?: string;
  needs?: string;
  scope?: string;
  results?: string;
  phone?: string;
  email?: string;
  hours?: string;
  social?: string;
  address?: string;
  demo?: boolean;
  order?: string;
  link?: string;
  action?: string;
  history?: string;
};

export type Catalog = Record<Kind, Entry[]>;
export type Query = Record<string, string | string[] | undefined>;
export function param(q: Query, key: string) {
  const val = q[key];
  return typeof val === "string" ? val.trim().slice(0, 250) : "";
}

export function fold(text: string) {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/đ/g, "d");
}
export const slugify = (s: string) =>
  fold(s)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
export const lines = (s?: string) =>
  s
    ?.split("\n")
    .map((v) => v.trim())
    .filter(Boolean) || [];
export const pic = (name: string) => "/images/" + name + ".webp";
export const labels: Record<string, string> = {
  "xe-bon": "Xe bồn chở vật liệu rời bên các silo xi măng",
  "van-tai": "Xe bồn đi qua cầu giữa vùng núi",
  "nha-may": "Toàn cảnh khu sản xuất xi măng",
  "tro-bay": "Mẫu tro bay dạng bột mịn",
  "xi-mang": "Hệ thống silo chứa xi măng",
  "dau-nhon": "Dầu bôi trơn trên bánh răng",
  "doi-xe": "Xe bồn tập kết tại trạm nạp vật liệu",
  "giao-nhan": "Nhân viên nhận hàng tại nhà máy",
  "kho-bai": "Vật liệu đóng bao trong kho",
  "be-tong": "Bê tông tươi tại công trường",
  "thung-dau": "Dầu nhờn đóng phuy tại kho",
};
export const business = ["Tro bay", "Xi măng", "Vận chuyển xe bồn", "Dầu nhờn"];
export const mediaGroups = [
  "Đội xe",
  "Sản phẩm",
  "Kho bãi",
  "Giao nhận",
  "Video",
  "Catalogue",
  "Hồ sơ năng lực",
  "Tài liệu kỹ thuật",
];
export const pages: Record<string, [string, string]> = {
  "": [
    "Trang chủ",
    "My Sơn phân phối tro bay, xi măng, dầu nhờn công nghiệp và vận chuyển vật liệu rời bằng xe bồn cho nhà máy, trạm trộn và công trường.",
  ],
  "gioi-thieu": [
    "Giới thiệu",
    "Tìm hiểu Công ty TNHH My Sơn, định hướng cung ứng vật liệu và cách chúng tôi phối hợp với doanh nghiệp.",
  ],
  "san-pham": [
    "Sản phẩm",
    "Tìm hiểu tro bay, xi măng và dầu nhờn theo ứng dụng, hình thức giao hàng và yêu cầu kỹ thuật của nhà máy.",
  ],
  "dich-vu": [
    "Dịch vụ",
    "Từ một chuyến hàng rời đến kế hoạch cấp vật liệu theo ca, My Sơn cùng bạn xác định phương tiện và lịch giao nhận.",
  ],
  "dich-vu/van-chuyen-xe-bon": [
    "Vận chuyển xe bồn",
    "Vận chuyển xi măng rời và tro bay từ điểm nạp đến silo tiếp nhận. Gửi tuyến đường và khối lượng để nhận báo giá.",
  ],
  "dich-vu/giai-phap-cung-ung": [
    "Giải pháp cung ứng",
    "Phối hợp nguồn hàng, lịch xe và sức chứa tại điểm nhận theo tiến độ sản xuất của doanh nghiệp.",
  ],
  "nang-luc": [
    "Năng lực",
    "Tìm hiểu cách My Sơn kết nối nguồn cung, phương tiện, kho bãi và kiểm soát chất lượng từng đợt giao hàng.",
  ],
  "nang-luc/doi-xe": [
    "Đội xe vận tải",
    "Chọn xe bồn theo vật liệu, khối lượng từng chuyến và điều kiện ra vào điểm giao.",
  ],
  "nang-luc/kho-bai": [
    "Kho bãi",
    "Đối chiếu sức chứa, quy cách lưu kho và thời gian tiếp nhận trước khi lên lịch giao hàng.",
  ],
  "nang-luc/quan-ly-chat-luong": [
    "Quản lý chất lượng",
    "Đối chiếu tiêu chí kỹ thuật, hồ sơ lô hàng và chứng từ bàn giao qua từng khâu cung ứng.",
  ],
  "du-an": [
    "Dự án",
    "Tra cứu các dự án cung ứng vật liệu và vận tải theo lĩnh vực, tên hoặc địa điểm thực hiện.",
  ],
  "doi-tac": [
    "Khách hàng và đối tác",
    "Hợp tác phân phối vật liệu, dầu nhờn và tổ chức giao nhận cho các đơn vị sản xuất, xây dựng và vận tải.",
  ],
  "tin-tuc": [
    "Tin tức",
    "Kiến thức về vật liệu xây dựng, dầu nhờn công nghiệp và kinh nghiệm tổ chức vận tải hàng rời.",
  ],
  "thu-vien": [
    "Thư viện",
    "Xem hình ảnh theo lĩnh vực và tra cứu tài liệu sản phẩm, hồ sơ năng lực, video của doanh nghiệp.",
  ],
  "lien-he": ["Liên hệ", "Trao đổi trực tiếp với My Sơn về sản phẩm, dịch vụ hoặc cơ hội hợp tác."],
  "bao-gia": [
    "Yêu cầu báo giá",
    "Gửi loại vật liệu, khối lượng và địa điểm giao hàng để My Sơn tư vấn phương án cung ứng và chi phí.",
  ],
  "chinh-sach-bao-mat": [
    "Chính sách bảo mật",
    "Thông tin về việc tiếp nhận, lưu trữ và xử lý dữ liệu khi bạn liên hệ với My Sơn.",
  ],
  "dieu-khoan-su-dung": [
    "Điều khoản sử dụng",
    "Điều kiện sử dụng thông tin, hình ảnh và tài liệu trên website Công ty TNHH My Sơn.",
  ],
};
export const nav = ["", "gioi-thieu", "san-pham", "dich-vu", "nang-luc", "du-an", "tin-tuc", "lien-he"];
export const subpages = (section: string) =>
  Object.keys(pages).filter((path) => path.startsWith(section + "/"));
export const hrefFor = (entry: Entry) => {
  const prefix = {
    group: "san-pham",
    product: "san-pham",
    article: "tin-tuc",
    topic: "tin-tuc/danh-muc",
    project: "du-an",
  }[entry.kind as "group" | "product" | "article" | "topic" | "project"];
  return prefix ? "/" + prefix + "/" + entry.slug : "/" + entry.slug;
};
export const formatDate = (day?: string) => day?.slice(0, 10).split("-").reverse().join("/") || "";
export function options(data: Catalog) {
  return [...data.group, ...data.product]
    .map((e) => e.title)
    .concat(subpages("dich-vu").map((key) => pages[key][0]));
}
