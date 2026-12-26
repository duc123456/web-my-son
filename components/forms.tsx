"use client";

import { useRef, useState } from "react";
import { ArrowRight, CircleCheck, LoaderCircle } from "lucide-react";

type Mode = "contact" | "quote" | "transport";
type Props = { mode: Mode; services?: string[]; selected?: string; message?: string };
export function QuoteForm({ mode, services, selected, message }: Props) {
  const [state, setState] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [error, setError] = useState("");
  const request = useRef({ key: "", data: "" });
  const sending = useRef(false);
  const contact = mode === "contact";
  const transport = mode === "transport";
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sending.current) return;
    const value = { ...Object.fromEntries(new FormData(e.currentTarget)), mode };
    const data = JSON.stringify(value);
    if (request.current.data !== data) request.current = { key: crypto.randomUUID(), data };
    sending.current = true;
    setState("sending");
    try {
      const res = await fetch("/api/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...value, id: request.current.key }),
      });
      const result = await res.json();
      if (!res.ok || !result.saved) {
        setError(result.error || "Chưa lưu được yêu cầu. Vui lòng thử lại.");
        setState("error");
      } else setState("success");
    } catch {
      setError("Chưa xác nhận được yêu cầu. Hãy kiểm tra kết nối rồi gửi lại.");
      setState("error");
    } finally {
      sending.current = false;
    }
  }
  if (state === "success")
    return (
      <div className="success" role="status">
        <CircleCheck size={42} />
        <h2>Đã nhận yêu cầu</h2>
        <p>My Sơn đã lưu thông tin để bộ phận kinh doanh liên hệ với bạn.</p>
        <button
          className="more"
          onClick={() => {
            request.current = { key: "", data: "" };
            setState("idle");
          }}
        >
          Gửi yêu cầu khác <ArrowRight />
        </button>
      </div>
    );
  return (
    <form className="request-form" onSubmit={submit} aria-busy={state === "sending"}>
      <div className="form-fields">
        <label>
          {transport ? "Người liên hệ" : "Họ và tên"} *
          <input required minLength={2} maxLength={100} name="name" autoComplete="name" />
        </label>
        <label>
          Tên doanh nghiệp{!contact && " *"}
          <input name="company" required={!contact} maxLength={150} autoComplete="organization" />
        </label>
        <label>
          Số điện thoại *
          <input
            type="tel"
            name="phone"
            pattern={"\\+?[0-9][0-9 .\\-]{8,18}"}
            title="Nhập số điện thoại có từ 9 đến 15 chữ số"
            required
            autoComplete="tel"
          />
        </label>
        <label>
          Email{mode === "quote" && " *"}
          <input type="email" name="email" required={mode === "quote"} maxLength={160} autoComplete="email" />
        </label>
        {!contact && (
          <>
            {transport ? (
              <label>
                Loại hàng hóa *
                <input required name="cargo" placeholder="Xi măng rời, tro bay…" maxLength={150} />
              </label>
            ) : (
              <label>
                Sản phẩm hoặc dịch vụ *
                <select
                  required
                  name="interest"
                  defaultValue={services?.includes(selected || "") ? selected : ""}
                >
                  <option value="">Chọn nhu cầu</option>
                  {services?.map((it) => (
                    <option key={it}>{it}</option>
                  ))}
                </select>
              </label>
            )}
            <label>
              {transport ? "Khối lượng" : "Số lượng hoặc khối lượng"} dự kiến *
              <input required name="quantity" placeholder="Ví dụ, 30 tấn" maxLength={100} />
            </label>
            {transport && (
              <label>
                Điểm lấy hàng *<input name="pickup" required maxLength={240} />
              </label>
            )}
            <label>
              Địa điểm giao hàng *<input name="destination" required maxLength={240} />
            </label>
            <label>
              Thời gian dự kiến *
              <input name="schedule" required maxLength={100} placeholder="Ngày, giờ hoặc lịch định kỳ" />
            </label>
          </>
        )}
        <label className="span">
          {contact ? "Nội dung liên hệ *" : "Yêu cầu bổ sung"}
          <textarea defaultValue={message} rows={4} name="message" maxLength={3000} required={contact} />
        </label>
      </div>
      <div className="trap" aria-hidden="true">
        <input type="text" name="website" autoComplete="off" tabIndex={-1} aria-label="Website" />
      </div>
      <label className="agree">
        <input type="checkbox" name="consent" required />
        <span>
          Tôi đồng ý với{" "}
          <a href="/chinh-sach-bao-mat" target="_blank" rel="noreferrer">
            chính sách bảo mật
          </a>{" "}
          của My Sơn.
        </span>
      </label>
      {state === "error" && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <button type="submit" className="ts-button" disabled={state === "sending"}>
        {state === "sending" ? (
          <>
            Đang gửi <LoaderCircle size={18} />
          </>
        ) : (
          <>
            {contact ? "Gửi liên hệ" : "Gửi yêu cầu báo giá"}
            <ArrowRight size={19} />
          </>
        )}
      </button>
    </form>
  );
}

export function ContactForm({ message }: { message: string }) {
  return <QuoteForm mode="contact" message={message} />;
}
