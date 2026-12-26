import { Action } from "@/components/common";
export default function Missing() {
  return (
    <div className="wrap block">
      <h1>Không tìm thấy trang</h1>
      <p className="block">Nội dung có thể đã được chuyển hoặc chưa được công bố.</p>
      <Action href="/">Về trang chủ</Action>
    </div>
  );
}
