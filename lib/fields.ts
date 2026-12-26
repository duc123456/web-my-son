import { type Entry, type Kind } from "./model";

export const fieldLabels = {
  title: "Tiêu đề",
  slug: "Đường dẫn (slug)",
  summary: "Mô tả ngắn",
  body: "Nội dung",
  category: "Danh mục",
  author: "Tác giả",
  date: "Ngày đăng",
  tags: "Thẻ, phân cách bằng dấu phẩy",
  image: "Ảnh đại diện",
  mobile: "Ảnh điện thoại",
  gallery: "Bộ ảnh",
  source: "Đường dẫn nguồn",
  featured: "Bài nổi bật",
  seoTitle: "Tiêu đề SEO",
  seoDescription: "Mô tả SEO",
  document: "Tài liệu PDF",
  phone: "Hotline",
  address: "Địa chỉ",
  email: "Email",
  hours: "Giờ làm việc",
  social: "Trang mạng xã hội",
  demo: "Thông tin mẫu hoặc ảnh minh họa",
  order: "Thứ tự",
  link: "Đích liên kết",
  action: "Tên nút",
  application: "Ứng dụng",
  packaging: "Quy cách cung ứng",
  specification: "Thông số, mỗi dòng ghi Chỉ tiêu|Giá trị",
  type: "Nhóm sử dụng",
  brand: "Thương hiệu",
  viscosity: "Cấp độ nhớt",
  location: "Địa điểm",
  needs: "Nhu cầu khách hàng",
  scope: "Phạm vi công việc",
  results: "Kết quả đã xác minh",
  history: "Lịch sử phát triển",
  video: "Video MP4",
} as const;
export type Field = keyof typeof fieldLabels;
const seo: Field[] = ["seoTitle", "seoDescription"];
const productFields: Field[] = [
  "title",
  "slug",
  "summary",
  "image",
  "gallery",
  "application",
  "packaging",
  "specification",
  "body",
  "document",
  "source",
  ...seo,
];
const fields: Record<Kind, Field[]> = {
  company: [
    "title",
    "summary",
    "phone",
    "email",
    "address",
    "hours",
    "social",
    "demo",
    "history",
    "document",
  ],
  page: ["title", "summary", "body", ...seo],
  banner: ["title", "summary", "image", "mobile", "order", "link", "action"],
  topic: ["title", "slug", ...seo],
  article: [
    "title",
    "slug",
    "summary",
    "category",
    "author",
    "date",
    "tags",
    "featured",
    "image",
    "body",
    "source",
    ...seo,
  ],
  group: productFields,
  product: ["category", "brand", "type", "viscosity", ...productFields],
  project: [
    "title",
    "slug",
    "summary",
    "category",
    "location",
    "needs",
    "scope",
    "results",
    "image",
    "gallery",
    "body",
    ...seo,
  ],
  partner: ["title", "category", "image"],
  media: ["title", "category", "image", "demo"],
};
export function formFields(kind: Kind, category?: string): Field[] {
  if (kind !== "media") return fields[kind];
  if (category === "Video") return ["title", "category", "video"];
  if (["Catalogue", "Hồ sơ năng lực", "Tài liệu kỹ thuật"].includes(category || ""))
    return ["title", "category", "document"];
  return fields.media;
}
export function reserved(record: Partial<Entry>) {
  return (
    record.kind === "page" ||
    record.kind === "company" ||
    ["group-tro-bay", "group-xi-mang", "group-dau-nhon"].includes(record.id || "")
  );
}
export const fileTypes: Record<string, string> = {
  document: "application/pdf",
  video: "video/mp4",
  image: "image/jpeg,image/png,image/webp",
};
export const leadFields: Record<string, string> = {
  name: "Người liên hệ",
  company: "Doanh nghiệp",
  phone: "Điện thoại",
  email: "Email",
  interest: "Nhu cầu",
  cargo: "Loại hàng",
  quantity: "Khối lượng",
  pickup: "Điểm lấy hàng",
  destination: "Điểm giao hàng",
  schedule: "Thời gian dự kiến",
  message: "Nội dung",
};
