"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Image } from "@tiptap/extension-image";
import { TableKit } from "@tiptap/extension-table";
import { api } from "./client";
import { useState } from "react";

type Props = { value: string; change: (s: string) => void; loading: (state: boolean) => void };
export default function Editor({ value, change, loading }: Props) {
  const [error, setError] = useState("");
  const editor = useEditor({
    extensions: [
      StarterKit.configure({ heading: { levels: [2, 3] }, link: { openOnClick: false } }),
      Image,
      TableKit,
    ],
    immediatelyRender: false,
    content: value,
    editorProps: {
      attributes: {
        class: "prose",
        "aria-label": "Nội dung bài viết",
        role: "textbox",
        "aria-multiline": "true",
      },
    },
    onUpdate: ({ editor }) => change(editor.getHTML()),
  });
  if (!editor) return <p>Đang mở trình soạn thảo…</p>;
  const buttons: [string, () => void][] = [
    ["Đoạn", () => editor.chain().focus().setParagraph().run()],
    ["H2", () => editor.chain().focus().toggleHeading({ level: 2 }).run()],
    ["H3", () => editor.chain().focus().toggleHeading({ level: 3 }).run()],
    ["Đậm", () => editor.chain().focus().toggleBold().run()],
    ["Nghiêng", () => editor.chain().focus().toggleItalic().run()],
    ["Danh sách", () => editor.chain().focus().toggleBulletList().run()],
    ["Đánh số", () => editor.chain().focus().toggleOrderedList().run()],
    ["Trích dẫn", () => editor.chain().focus().toggleBlockquote().run()],
    [
      "Liên kết",
      () => {
        const href = prompt(
          "Địa chỉ liên kết. Để trống để bỏ liên kết.",
          editor.getAttributes("link").href || "",
        );
        if (href === null) return;
        if (!href) editor.chain().focus().unsetLink().run();
        else editor.chain().focus().setLink({ href }).run();
      },
    ],
    ["Bảng", () => editor.chain().focus().insertTable({ rows: 3, cols: 2, withHeaderRow: true }).run()],
    ["Thêm hàng", () => editor.chain().focus().addRowAfter().run()],
    ["Thêm cột", () => editor.chain().focus().addColumnAfter().run()],
    ["Xóa bảng", () => editor.chain().focus().deleteTable().run()],
    ["Hoàn tác", () => editor.chain().focus().undo().run()],
  ];
  async function insert(file: File) {
    const alt = prompt("Mô tả ảnh", file.name);
    if (alt === null) return;
    setError("");
    loading(true);
    try {
      const { src } = await api("upload", "POST", file);
      editor?.chain().focus().setImage({ src, alt }).run();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      loading(false);
    }
  }
  return (
    <div className="editor">
      <div className="toolbar">
        {buttons.map(([name, action]) => (
          <button type="button" onClick={action} key={name}>
            {name}
          </button>
        ))}
        <label>
          Chèn ảnh
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void insert(file);
              e.target.value = "";
            }}
          />
        </label>
      </div>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <EditorContent editor={editor} />
    </div>
  );
}
