"use client";
import { useState } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { type Entry, hrefFor, lines } from "@/lib/model";
import { Photo } from "./photo";

export function Applications({ items }: { items: Entry[] }) {
  const [selection, setSelection] = useState(0);
  const product = items[selection];
  const example = lines(product.gallery)[0] || product.image;
  return (
    <section className="block wrap use-cases">
      <div className="section-heading">
        <h2>Chọn vật liệu theo nhu cầu sản xuất</h2>
        <a className="more" href="/san-pham">
          Danh mục sản phẩm <ArrowUpRight size={18} />
        </a>
      </div>
      <div className="split">
        <div>
          <div className="choices" role="group" aria-label="Xem ứng dụng theo sản phẩm">
            {items.map((item, i) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={i === selection}
                onClick={() => setSelection(i)}
              >
                {item.title}
              </button>
            ))}
          </div>
          <div aria-live="polite">
            <dl key={product.id}>
              <dt>Ứng dụng</dt>
              <dd>{product.application}</dd>
              <dt>Quy cách cung ứng</dt>
              <dd>{product.packaging}</dd>
            </dl>
            <div className="actions">
              <a className="more" href={hrefFor(product) + "#thong-so"}>
                Thông số kỹ thuật <ArrowUpRight size={17} />
              </a>
              <a className="more" href={"/bao-gia?san-pham=" + encodeURIComponent(product.title)}>
                Nhận báo giá <ArrowRight size={17} />
              </a>
            </div>
          </div>
        </div>
        <Photo src={example} key={example} className="use-photo" />
      </div>
    </section>
  );
}
