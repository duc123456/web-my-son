"use client";
import { ArrowLeft, ArrowRight, Play, X, ZoomIn } from "lucide-react";
import { useRef, useState } from "react";
import { Photo } from "./photo";

export type MediaItem = { src: string; title: string; video?: boolean; demo?: boolean };
export function ImageGallery({ items, compact = false }: { items: MediaItem[]; compact?: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState<number | null>(null);
  const selected = index === null ? null : items[index];
  const move = (dir: number) => setIndex((i) => ((i || 0) + items.length + dir) % items.length);
  if (!items.length) return null;
  return (
    <>
      <div className={compact ? "gallery compact" : "gallery"}>
        {items.map((item, i) => (
          <button
            key={item.src + i}
            type="button"
            onClick={() => {
              setIndex(i);
              dialog.current?.showModal();
            }}
            aria-label={"Xem " + item.title}
          >
            <div className="media-frame">
              {item.video ? (
                <video preload="metadata" muted src={item.src} />
              ) : (
                <Photo src={item.src} alt={item.title} eager={compact && i === 0} />
              )}
              <span>{item.video ? <Play /> : <ZoomIn />}</span>
            </div>
            {!compact && <span>{item.title}</span>}
          </button>
        ))}
      </div>
      <dialog
        ref={dialog}
        className="viewer"
        aria-label="Xem tư liệu"
        onClose={() => setIndex(null)}
        onKeyDown={(e) => {
          if (selected?.video) return;
          if (e.key === "ArrowLeft") move(-1);
          if (e.key === "ArrowRight") move(1);
        }}
        onClick={(e) => {
          if (e.currentTarget === e.target) dialog.current?.close();
        }}
      >
        {selected && (
          <>
            <div className="row">
              <div>
                {selected.title} {selected.demo && " · Minh họa"}
              </div>
              <button onClick={() => dialog.current?.close()} aria-label="Đóng">
                <X />
              </button>
            </div>
            {selected.video ? (
              <video src={selected.src} controls autoPlay playsInline />
            ) : (
              <img src={selected.src} alt={selected.title} />
            )}
            {items.length > 1 && (
              <div className="row">
                <button aria-label="Mục trước" onClick={() => move(-1)}>
                  <ArrowLeft />
                </button>
                <span aria-live="polite">
                  {(index || 0) + 1} / {items.length}
                </span>
                <button aria-label="Mục tiếp theo" onClick={() => move(1)}>
                  <ArrowRight />
                </button>
              </div>
            )}
          </>
        )}
      </dialog>
    </>
  );
}
