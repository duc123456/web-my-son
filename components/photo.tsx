import { labels, pic } from "@/lib/model";

type PhotoProps = { src?: string; alt?: string; eager?: boolean; mobile?: string; className?: string };
export function Photo({ src = pic("nha-may"), alt, eager, mobile, className }: PhotoProps) {
  const name = src.split("/").pop()?.split(".")[0] || "";
  const wide = ["xe-bon", "van-tai", "nha-may"].includes(name);
  return (
    <picture className={"photo " + (className || "")}>
      {mobile && <source media="(max-width: 680px)" srcSet={mobile} />}
      {wide && !mobile && <source media="(max-width: 900px)" srcSet={pic(name + "-sm")} />}
      <img
        src={src}
        width={wide ? 1920 : 762}
        height={wide ? 818 : 506}
        alt={alt ?? (labels[name] ? "Minh họa · " + labels[name] : "")}
        fetchPriority={eager ? "high" : undefined}
        decoding="async"
        loading={eager ? "eager" : "lazy"}
      />
    </picture>
  );
}

export function Brand() {
  return (
    <a className="brand" href="/" aria-label="MY SƠN COMPANY LTD – Trang chủ">
      <span>
        <img src={pic("logo")} alt="" width="480" height="404" />
      </span>
      <strong>
        MY SƠN<small>COMPANY LTD</small>
      </strong>
    </a>
  );
}
