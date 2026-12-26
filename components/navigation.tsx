"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { ArrowRight, ChevronDown, Menu, X, Mail, Phone, Clock3, ArrowUpRight } from "lucide-react";
import { type Entry, nav, pages, pic, subpages } from "@/lib/model";
import { Brand, Photo } from "./photo";

type MenuItem = { title: string; path: string; image?: string; summary?: string };
function sectionLinks(section: string, groups: MenuItem[]) {
  if (section === "san-pham") return groups;
  return subpages(section).map((path, index) => ({
    title: pages[path][0],
    path,
    summary: pages[path][1],
    image: pic((section === "dich-vu" ? ["van-tai", "nha-may"] : ["doi-xe", "kho-bai", "giao-nhan"])[index]),
  }));
}

function MegaMenu({ items }: { items: MenuItem[] }) {
  return (
    <div className="mega">
      <div className="wrap">
        {items.map((it) => (
          <a key={it.path} href={"/" + it.path}>
            <Photo src={it.image} alt="" />
            <div>
              <b>
                {it.title} <ArrowUpRight size={17} />
              </b>
              <p>{it.summary}</p>
            </div>
          </a>
        ))}
      </div>
    </div>
  );
}

export function Header({ company, groups }: { company: Entry; groups: MenuItem[] }) {
  const pathname = usePathname();
  const [open, setOpen] = useState("");
  const drawer = useRef<HTMLDialogElement>(null);
  const active = (path: string) =>
    pathname === "/" + path || (!!path && pathname.startsWith("/" + path + "/"));
  useEffect(() => {
    const escape = (ev: KeyboardEvent) => {
      if (ev.key === "Escape") {
        if (open) document.getElementById("open-" + open)?.focus();
        setOpen("");
      }
    };
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, [open]);

  return (
    <>
      <a href="#noi-dung" className="skip">
        Đến nội dung
      </a>
      <div className="utility">
        <div className="wrap">
          <a href={company.demo ? "/lien-he" : "tel:" + company.phone?.replace(/\s/g, "")}>
            <Phone />
            {company.phone}
          </a>
          <a href={company.demo ? "/lien-he" : "mailto:" + company.email}>
            <Mail />
            {company.email}
          </a>
          {company.hours && (
            <span>
              <Clock3 />
              {company.hours}
            </span>
          )}
          <a href="/doi-tac">Đối tác</a>
          <a href="/thu-vien">Thư viện</a>
        </div>
      </div>
      <header
        className="main-header"
        onMouseLeave={() => setOpen("")}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) setOpen("");
        }}
      >
        <div className="wrap header-inner">
          <Brand />
          <nav aria-label="Menu chính" className="desktop-nav">
            {nav.map((path) => {
              const items = sectionLinks(path, groups);
              return (
                <div
                  key={path}
                  className={"nav-item" + (active(path) ? " active" : "")}
                  onMouseEnter={() => setOpen(items.length ? path : "")}
                >
                  <a
                    aria-current={pathname === "/" + path ? "page" : undefined}
                    href={"/" + path}
                    onFocus={() => setOpen("")}
                  >
                    {pages[path][0]}
                  </a>
                  {items.length > 0 && (
                    <>
                      <button
                        id={"open-" + path}
                        type="button"
                        aria-expanded={open === path}
                        aria-label={"Danh mục " + pages[path][0]}
                        onClick={(e) => setOpen(open === path && e.detail === 0 ? "" : path)}
                      >
                        <ChevronDown size={15} />
                      </button>
                      {open === path && <MegaMenu items={items} />}
                    </>
                  )}
                </div>
              );
            })}
          </nav>
          <a className="ts-button head-quote" href="/bao-gia">
            Nhận báo giá <ArrowUpRight size={19} />
          </a>
          <button className="mobile-toggle" aria-label="Mở menu" onClick={() => drawer.current?.showModal()}>
            <Menu />
          </button>
        </div>
      </header>
      <dialog
        className="drawer"
        ref={drawer}
        aria-label="Điều hướng"
        onClick={(e) => {
          if (e.currentTarget === e.target) drawer.current?.close();
        }}
      >
        <div>
          <div className="row">
            <Brand />
            <button aria-label="Đóng menu" onClick={() => drawer.current?.close()}>
              <X />
            </button>
          </div>
          <nav>
            {[...nav, "doi-tac", "thu-vien"].map((path) => {
              const items = sectionLinks(path, groups);
              return (
                <div key={path}>
                  <div className="row">
                    <a className={active(path) ? "current" : ""} href={"/" + path}>
                      {pages[path][0]}
                    </a>
                    {!!items.length && (
                      <button
                        aria-label={"Danh mục " + pages[path][0]}
                        aria-expanded={open === path}
                        onClick={() => setOpen(open === path ? "" : path)}
                      >
                        <ChevronDown />
                      </button>
                    )}
                  </div>
                  {open === path &&
                    items.map((it) => (
                      <a className="sub" key={it.path} href={"/" + it.path}>
                        {it.title}
                      </a>
                    ))}
                </div>
              );
            })}
          </nav>
          <a className="ts-button" href="/bao-gia">
            Nhận báo giá <ArrowRight size={19} />
          </a>
        </div>
      </dialog>
    </>
  );
}
