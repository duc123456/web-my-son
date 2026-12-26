"use client";
import { useEffect, useState } from "react";
import { Share2 } from "lucide-react";

export function Share({ id, title }: { id: string; title: string }) {
  const [result, setResult] = useState("");
  useEffect(() => {
    const key = "read:" + id;
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
    fetch("/api/views", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    }).catch(() => sessionStorage.removeItem(key));
  }, [id]);
  async function share() {
    try {
      const url = location.href;
      if (navigator.share) return await navigator.share({ title, url });
      await navigator.clipboard.writeText(url);
      setResult("Đã sao chép liên kết");
    } catch (e) {
      if ((e as Error).name !== "AbortError") setResult(location.href);
    }
  }
  return (
    <>
      <button className="more" onClick={share}>
        <Share2 size={16} /> Chia sẻ
      </button>
      <small role="status">{result}</small>
    </>
  );
}
