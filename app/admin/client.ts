export async function api(path: string, method = "GET", data?: unknown) {
  const file = data instanceof File;
  const res = await fetch("/api/" + path, {
    method,
    cache: "no-store",
    headers: { "Content-Type": file ? data.type : "application/json" },
    body: file ? data : data ? JSON.stringify(data) : undefined,
  });
  if (res.status === 401 && path !== "session") {
    throw new Error("Phiên đăng nhập hết hạn. Mở /admin ở thẻ mới để đăng nhập rồi lưu lại.");
  }
  const result = await res.json().catch(() => null);
  if (!res.ok || !result) throw new Error(result?.error || "Vui lòng kiểm tra kết nối và thử lại.");
  return result;
}

export type Row = Record<string, string | boolean>;
export type Records = {
  items: Row[];
  parents?: { title: string; slug: string }[];
  images?: { src: string; title: string }[];
};
