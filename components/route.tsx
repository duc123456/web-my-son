import { notFound } from "next/navigation";
import { Inquiry, Services, About, OperationDetail, Capacity, Policy, Transport } from "./operations";
import { Products, ProductDetail, type ViewProps } from "./products";
import { Projects, ProjectDetail, Library, Partnership } from "./collections";
import { News, Article } from "./news";
import { Home } from "./home";

const templates: Record<string, React.ComponentType<ViewProps>> = {
  "": Home,
  "gioi-thieu": About,
  "san-pham": Products,
  "nang-luc": Capacity,
  "dich-vu": Services,
  "dich-vu/van-chuyen-xe-bon": Transport,
  "dich-vu/giai-phap-cung-ung": OperationDetail,
  "nang-luc/doi-xe": OperationDetail,
  "nang-luc/kho-bai": OperationDetail,
  "nang-luc/quan-ly-chat-luong": OperationDetail,
  "lien-he": Inquiry,
  "bao-gia": Inquiry,
  "tin-tuc": News,
  "du-an": Projects,
  "doi-tac": Partnership,
  "thu-vien": Library,
  "dieu-khoan-su-dung": Policy,
  "chinh-sach-bao-mat": Policy,
  product: ProductDetail,
  group: ProductDetail,
  article: Article,
  topic: News,
  project: ProjectDetail,
};

export function RouteContent(props: ViewProps) {
  const { entry } = props;
  const Template = templates[entry.kind === "page" ? entry.slug : entry.kind];
  if (!Template) notFound();
  return <Template {...props} />;
}
