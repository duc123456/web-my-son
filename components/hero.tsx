"use client";
import { useState, useRef } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import type { Entry } from "@/lib/model";
import { Photo } from "./photo";

export function HeroBanner({ slides }: { slides: Entry[] }) {
  const [index, setIndex] = useState(0);
  const start = useRef(0);
  const slide = slides[index];
  function move(offset: number) {
    setIndex((i) => (i + slides.length + offset) % slides.length);
  }
  return (
    <section
      className="hero"
      aria-label="Sản phẩm và vận tải"
      aria-roledescription="Trình chiếu"
      onTouchStart={(e) => (start.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        const distance = start.current - e.changedTouches[0].clientX;
        if (Math.abs(distance) > 70) move(distance > 0 ? 1 : -1);
      }}
    >
      <div className={"hero-art" + (slide.mobile ? " portrait" : "")} key={slide.image}>
        <Photo src={slide.image} mobile={slide.mobile} eager />
      </div>
      <div className="wrap hero-inner">
        <div className="hero-copy" aria-live="polite">
          <div className="kicker">MY SON COMPANY LTD</div>
          <div key={slide.id} className="hero-story">
            <h1>
              {slide.title.replace(/vật liệu|vận tải|công nghiệp|xe bồn/gi, (word) =>
                word.replace(" ", "\u00a0"),
              )}
            </h1>
            <p>{slide.summary}</p>
          </div>
          <div className="actions">
            <a className="ts-button red" href="/bao-gia">
              Nhận báo giá <ArrowUpRight size={20} />
            </a>
            <a className="ts-button ghost" href={slide.link}>
              {slide.action}
              <ArrowRight size={19} />
            </a>
          </div>
        </div>
        {slides.length > 1 && (
          <div className="slider-bar">
            <div className="progress" aria-label={"Ảnh " + (index + 1) + " trên " + slides.length}>
              <b>{String(index + 1).padStart(2, "0")}</b>
              <span>
                {slides.map((s, i) => (
                  <button
                    key={s.id}
                    aria-label={s.title}
                    aria-pressed={index === i}
                    onClick={() => setIndex(i)}
                  />
                ))}
              </span>
              {String(slides.length).padStart(2, "0")}
            </div>
            <div className="arrows">
              <button aria-label="Ảnh trước" onClick={() => move(-1)}>
                <ArrowLeft />
              </button>
              <button aria-label="Ảnh tiếp theo" onClick={() => move(1)}>
                <ArrowRight />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
