"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowUpRight, LogOut, Plus } from "lucide-react";
import {
  type Account,
  type Entry,
  type Section,
  allowed,
  fold,
  hrefFor,
  roles,
  sections,
  statuses,
} from "@/lib/model";
import { reserved } from "@/lib/fields";
import { Brand } from "@/components/photo";
import { api, type Records, type Row } from "./client";
import { EditorFields } from "./fields";

export function Login() {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api("session", "POST", Object.fromEntries(new FormData(e.currentTarget)));
      location.reload();
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }
  return (
    <main className="login">
      <form onSubmit={submit}>
        <Brand />
        <h1>Đăng nhập quản trị</h1>
        <label>
          Email
          <input type="email" name="email" required autoComplete="username" />
        </label>
        <label>
          Mật khẩu
          <input type="password" name="password" required autoComplete="current-password" />
        </label>
        {error && (
          <p role="alert" className="error">
            {error}
          </p>
        )}
        <button className="ts-button" disabled={busy}>
          {busy ? "Đang đăng nhập…" : "Đăng nhập"}
        </button>
        <a href="/">Về trang chủ</a>
      </form>
    </main>
  );
}

const modes: Record<string, string> = { contact: "Liên hệ", quote: "Báo giá", transport: "Vận tải" };
const recordName = (r: Row) => String(r.title || r.name || r.email);
function describe(row: Row, section: Section) {
  if (section === "lead") return modes[String(row.mode)] + " · " + row.phone;
  if (section === "user") return roles[row.role as Account["role"]];
  return row.category || row.slug || "/";
}
function statusOf(row: Row, section: Section) {
  if (section === "lead") return row.status;
  if (section === "user") return row.active ? "Đang hoạt động" : "Đã khóa";
  return row.published ? "Đã xuất bản" : "Bản nháp";
}
function blank() {
  return {
    title: "",
    published: false,
    role: "editor",
    active: true,
    date: new Date().toISOString().slice(0, 10),
    author: "Ban biên tập My Sơn",
    order: "1",
  };
}

export function Workspace({ user }: { user: Account }) {
  const keys = (Object.keys(sections) as Section[]).filter((k) => allowed(user.role, k));
  const [section, setSection] = useState(keys[0]);
  const [records, setRecords] = useState<Records | null>(null);
  const [version, setVersion] = useState(0);
  const [row, setRow] = useState<Row | null>(null);
  const [filter, setFilter] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [pending, setPending] = useState(0);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");
  const [dirty, setDirty] = useState(false);
  const lock = useRef(false);
  const lead = section === "lead";
  const path = "admin/" + section;
  useEffect(() => {
    let disposed = false;
    api(path)
      .then((data) => {
        if (!disposed) setRecords(data);
      })
      .catch((e) => {
        if (!disposed) setError(e.message);
      });
    return () => {
      disposed = true;
    };
  }, [path, version]);
  useEffect(() => {
    const prevent = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = true;
    };
    if (dirty) window.addEventListener("beforeunload", prevent);
    return () => window.removeEventListener("beforeunload", prevent);
  }, [dirty]);
  function open(next: Row | null, force = false) {
    if (dirty && !force && !confirm("Bỏ các thay đổi chưa lưu?")) return false;
    setRow(next);
    setDirty(false);
    setFeedback("");
    setError("");
    window.scrollTo(0, 0);
    return true;
  }
  function choose(key: Section) {
    if (busy || pending || !open(null)) return;
    setRecords(null);
    setSection(key);
    setFilter("");
    setStatus("");
    setVersion((v) => v + 1);
  }
  async function save(remove = false) {
    if (!row || lock.current || pending || (remove && !confirm("Xóa vĩnh viễn bản ghi này?"))) return;
    lock.current = true;
    setBusy(true);
    setError("");
    try {
      await api(path, remove ? "DELETE" : "POST", row);
      setRecords(null);
      open(null, true);
      setVersion((v) => v + 1);
      setFeedback(remove ? "Đã xóa bản ghi." : "Đã lưu thay đổi.");
      if (section === "user" && row.id === user.id && row.password) setTimeout(() => location.reload(), 150);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  const list = records?.items.filter(
    (r) =>
      fold(Object.values(r).join(" ")).includes(fold(filter)) && (!status || statusOf(r, section) === status),
  );
  const canDelete = row?.id && row.id !== user.id && !reserved(row) && (!lead || user.role === "admin");
  const publish = section !== "user" && !lead && row && !reserved(row);
  return (
    <div className="admin-shell">
      <aside className="admin-nav">
        <Brand />
        <nav aria-label="Quản trị">
          {keys.map((key) => (
            <button key={key} aria-current={section === key ? "page" : undefined} onClick={() => choose(key)}>
              {sections[key]}
            </button>
          ))}
        </nav>
      </aside>
      <main>
        <div className="admin-user">
          <span>
            {user.email} · {roles[user.role]}
          </span>
          <a href="/" target="_blank" rel="noreferrer">
            Website <ArrowUpRight size={16} />
          </a>
          <button
            onClick={async () => {
              if (!open(null)) return;
              try {
                await api("session", "DELETE");
                location.reload();
              } catch (e) {
                setError((e as Error).message);
              }
            }}
          >
            <LogOut size={17} /> Đăng xuất
          </button>
        </div>
        <div className="admin-content">
          {row && (
            <button className="more" disabled={busy || pending > 0} onClick={() => open(null)}>
              <ArrowLeft size={18} /> {sections[section]}
            </button>
          )}
          <div className="row">
            <h1>{row ? (row.id ? recordName(row) : "Thêm mới") : sections[section]}</h1>
            {!row && records && !["lead", "company", "page"].includes(section) && (
              <button className="ts-button" onClick={() => open(blank())}>
                <Plus size={18} />
                Thêm mới
              </button>
            )}
            {row?.published &&
              ["group", "product", "page", "topic", "article", "project"].includes(section) && (
                <a className="more" href={hrefFor(row as unknown as Entry)} target="_blank" rel="noreferrer">
                  Xem trang <ArrowUpRight size={17} />
                </a>
              )}
          </div>
          {feedback && (
            <p className="notice" role="status">
              {feedback}
            </p>
          )}
          {!records && !error && <p>Đang tải…</p>}
          {!row && error && (
            <p role="alert" className="error">
              {error}
            </p>
          )}
          {!row && records && (
            <>
              <div className="filters">
                <label>
                  Tìm kiếm
                  <input
                    type="search"
                    value={filter}
                    placeholder={lead ? "Tên, số điện thoại, doanh nghiệp…" : "Tìm trong danh sách…"}
                    onChange={(e) => setFilter(e.target.value)}
                  />
                </label>
                <label>
                  Trạng thái
                  <select value={status} onChange={(e) => setStatus(e.target.value)}>
                    <option value="">Tất cả</option>
                    {Array.from(new Set(records.items.map((r) => statusOf(r, section)))).map((s) => (
                      <option key={String(s)}>{s}</option>
                    ))}
                  </select>
                </label>
              </div>
              {!list?.length ? (
                <p className="empty">
                  {records.items.length ? "Không tìm thấy kết quả phù hợp." : "Chưa có bản ghi nào."}
                </p>
              ) : (
                <div className="admin-list">
                  {list.map((record) => (
                    <button
                      key={String(record.id)}
                      onClick={() => open({ ...record, previous: record.status })}
                    >
                      <strong>{recordName(record)}</strong>
                      <span>{describe(record, section)}</span>
                      <span>{String(record.created || record.updated || "").slice(0, 10)}</span>
                      <b>{statusOf(record, section)}</b>
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
          {row && records && (
            <form
              className="admin-form"
              onSubmit={(e) => {
                e.preventDefault();
                void save();
              }}
            >
              <fieldset disabled={busy || pending > 0}>
                <EditorFields
                  {...{ section, records, row }}
                  update={(fields) => {
                    setRow((r) => ({ ...r, ...fields }));
                    setDirty(true);
                  }}
                  loading={(on) => setPending((n) => n + (on ? 1 : -1))}
                />
              </fieldset>
              <div className="edit-actions">
                {error && (
                  <p role="alert" className="error">
                    {error}
                  </p>
                )}
                {lead && (
                  <label>
                    Trạng thái
                    <select
                      value={String(row.status)}
                      onChange={(e) => {
                        setRow({ ...row, status: e.target.value });
                        setDirty(true);
                      }}
                    >
                      {statuses.map((v) => (
                        <option key={v}>{v}</option>
                      ))}
                    </select>
                  </label>
                )}
                {publish && (
                  <label>
                    Hiển thị
                    <select
                      value={row.published ? "live" : "draft"}
                      onChange={(e) => {
                        setRow({ ...row, published: e.target.value === "live" });
                        setDirty(true);
                      }}
                    >
                      <option value="draft">Bản nháp</option>
                      <option value="live">Xuất bản</option>
                    </select>
                  </label>
                )}
                <button className="ts-button" disabled={busy || pending > 0}>
                  {busy ? "Đang lưu…" : pending ? "Đang tải tệp…" : "Lưu thay đổi"}
                </button>
                {canDelete && (
                  <button
                    className="remove"
                    type="button"
                    disabled={busy || pending > 0}
                    onClick={() => save(true)}
                  >
                    Xóa
                  </button>
                )}
              </div>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}
