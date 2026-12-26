import { pic } from "./model";

export const sources = {
  ash: "https://www.fhwa.dot.gov/PAVEMENT/recycling/fafacts.pdf",
  cement: "https://www.cement.org/cement-concrete/how-cement-is-made/",
  oil: "https://www.mobil.com/en/lubricants/for-businesses/industrial/lubricant-expertise/resources/high-viscosity-index-oils-help-improve-productivity",
  transport:
    "https://www.cementaustralia.com.au/wps/wcm/connect/website/packaged-products/home/hints-and-tips/FAQ-working-with-concrete",
};

export const articles = [
  {
    title: "Tro bay là gì? Ứng dụng trong sản xuất bê tông",
    slug: "tro-bay-la-gi",
    date: "2026-12-01",
    tags: "Bê tông, Phụ gia khoáng",
    category: "tro-bay",
    featured: true,
    image: pic("tro-bay"),
    source: sources.ash,
    summary:
      "Cùng là bột mịn màu xám, nhưng mỗi nguồn tro bay có thể ảnh hưởng khác nhau đến hỗn hợp bê tông. Trạm trộn cần kiểm tra những gì?",
    body: `<h2>Từ buồng đốt đến silo</h2>
    <p>Trong quá trình đốt than ở nhà máy nhiệt điện, một phần hạt khoáng rất nhỏ đi theo dòng khí. Hệ thống lọc tách những hạt này ra. Phần thu được gọi là tro bay. Tro khô có thể được chứa trong silo và chuyển đến trạm trộn bằng xe bồn.</p>
    <h2>Vì sao trạm trộn dùng tro bay?</h2>
    <p>Nhiều hạt tro có dạng cầu. Trong một số cấp phối, chúng giúp hỗn hợp bê tông tươi dễ thi công hơn. Một phần thành phần khoáng còn có thể phản ứng với sản phẩm thủy hóa của xi măng, góp phần tạo thêm chất kết dính.</p>
    <p>Hiệu quả tùy thuộc nguồn tro, xi măng đi cùng và điều kiện bảo dưỡng. Khi đổi nguồn, trạm nên xem lại kết quả thử trên chính cấp phối dự kiến.</p>
    <h2>Hồ sơ cần đối chiếu</h2>
    <ul><li>Nguồn gốc, thời gian lấy mẫu và mã lô.</li><li>Kết quả thử độ mịn, độ ẩm và mất khi nung.</li><li>Kết quả trộn thử và yêu cầu nghiệm thu của công trình.</li></ul>
    <p>Khi hỏi giá, hãy gửi kèm yêu cầu kỹ thuật và lượng dùng mỗi đợt. Hai thông tin này giúp đơn vị cung ứng kiểm tra nguồn và bố trí lịch xe.</p>`,
  },
  {
    title: "Xi măng rời được vận chuyển bằng xe bồn như thế nào?",
    slug: "van-chuyen-xi-mang-roi",
    date: "2026-11-27",
    tags: "Xe bồn, Silo",
    category: "van-tai",
    image: pic("van-tai"),
    source: sources.transport,
    summary: "Một chuyến xe cần khớp cả giờ nạp tại nhà máy lẫn khả năng tiếp nhận của silo ở đầu giao.",
    body: `<h2>Trước khi xe đến</h2><p>Xi măng rời được nạp trực tiếp vào bồn chuyên dụng. Tại trạm trộn, nơi nhận thường là silo chứa xi măng. Vì vậy, khi đặt xe, người phụ trách cần cho biết địa chỉ cổng vào, giờ mở trạm và sức chứa còn trống.</p>
    <h2>Giao hàng tại trạm</h2><p>Khác với hàng bao, xi măng rời được chuyển từ xe vào silo bằng hệ thống khí nén. Nhân sự vận hành tại trạm và nhà xe thống nhất đúng vị trí tiếp nhận theo quy trình của cơ sở.</p>
    <h2>Đối chiếu sau chuyến</h2><p>Đầu mối nhận hàng kiểm tra tên vật liệu, biển số xe, phiếu cân và thời điểm bàn giao. Nếu một đơn có nhiều chuyến, ghi riêng từng phiếu giúp đối chiếu phần đã giao và phần còn lại.</p>`,
  },
  {
    title: "Chọn dầu nhờn công nghiệp bắt đầu từ đâu?",
    slug: "chon-dau-nhon-cong-nghiep",
    date: "2026-11-22",
    category: "dau-nhon",
    tags: "Bảo trì, Độ nhớt",
    image: pic("dau-nhon"),
    source: sources.oil,
    summary: "Ba thông tin từ sổ tay thiết bị giúp bộ phận mua hàng thu hẹp danh sách dầu cần đối chiếu.",
    body: `<h2>Ghi đúng tên thiết bị</h2><p>Bắt đầu từ hãng, model và cụm máy cần bôi trơn. Trên cùng một dây chuyền, bộ truyền bánh răng và bộ nguồn thủy lực có thể yêu cầu hai loại dầu khác nhau.</p>
    <h2>Đọc yêu cầu về độ nhớt</h2><p>Độ nhớt thay đổi theo nhiệt độ. Ghi lại cấp độ nhớt được nhà sản xuất chỉ định cùng điều kiện làm việc thực tế, nhất là khi máy chạy ngoài trời hoặc nhiệt độ biến động theo ca.</p>
    <h2>Chuẩn bị yêu cầu mua hàng</h2><p>Gửi trang hướng dẫn bôi trơn, tên dầu hiện tại và lượng cần bổ sung. Khi nhận báo giá, đối chiếu tài liệu kỹ thuật của dầu đề xuất với mọi yêu cầu trong hướng dẫn máy trước khi quyết định.</p>`,
  },
  {
    title: "Xi măng bao hay xi măng rời cho điểm nhận của bạn?",
    slug: "xi-mang-bao-va-xi-mang-roi",
    date: "2026-11-16",
    category: "xi-mang",
    tags: "Xi măng, Kho bãi",
    image: pic("kho-bai"),
    source: sources.transport,
    summary:
      "Điều kiện lưu kho, nhịp sử dụng và cách dỡ hàng quyết định quy cách phù hợp với từng điểm giao.",
    body: `<h2>Bắt đầu từ nơi lưu trữ</h2><p>Một công trường sử dụng theo từng khu vực thường quan tâm đến cách chia lượng hàng và di chuyển bao. Trạm trộn dùng liên tục có thể nhận xi măng rời vào silo nếu có hệ thống tiếp nhận phù hợp.</p>
    <h2>So sánh điều kiện giao hàng</h2><table><tbody><tr><th>Quy cách</th><th>Thông tin cần xác nhận</th></tr><tr><td>Đóng bao</td><td>Khối lượng mỗi bao, vị trí dỡ và nơi lưu kho</td></tr><tr><td>Dạng rời</td><td>Sức chứa silo, tuyến xe và giờ nhận</td></tr></tbody></table>
    <h2>Tính theo từng đợt giao</h2><p>Chia nhu cầu tháng thành các đợt phù hợp với sức chứa. Khi so sánh báo giá, hãy kiểm tra chi phí vận chuyển, dỡ hàng và các hạng mục đã bao gồm.</p>`,
  },
  {
    title: "Lên lịch giao vật liệu theo ca sản xuất",
    slug: "lich-giao-vat-lieu",
    date: "2026-11-10",
    category: "van-tai",
    tags: "Điều phối, Trạm trộn",
    image: pic("giao-nhan"),
    summary: "Cách ghép lượng tồn đầu ca, tiến độ tiêu thụ và giờ xe vào trạm thành một kế hoạch giao hàng.",
    body: `<h2>Lập lịch từ giờ cần vật liệu</h2><p>Ghi từng ca sản xuất, nhóm vật liệu cần dùng và lượng còn trong kho. Đánh dấu thời điểm dự kiến phải bổ sung hàng để đối chiếu với khung giờ xe vào nhà máy.</p>
    <h2>Kiểm tra hai đầu tuyến</h2><p>Chọn giờ nạp hàng sau khi biết thời gian di chuyển và lịch tiếp nhận. Nếu nhiều đơn vị cùng giao vào một cổng, hãy thống nhất thứ tự với người trực ca.</p>
    <h2>Khi kế hoạch thay đổi</h2><p>Thông báo giờ mới cho người nạp, nhà xe và đầu mối nhận hàng. Ghi nhận khối lượng đã bàn giao để cập nhật phần việc của ca sau.</p>`,
  },
  {
    title: "Vai trò của tro bay trong cấp phối bê tông",
    slug: "tro-bay-trong-cap-phoi",
    date: "2026-11-05",
    category: "tro-bay",
    tags: "Cấp phối, Bê tông",
    image: pic("be-tong"),
    source: sources.ash,
    summary: "Những điểm cần theo dõi khi đưa một nguồn phụ gia khoáng vào mẻ trộn thử.",
    body: `<h2>Quan sát hỗn hợp tươi</h2><p>Hình dạng và độ mịn của hạt tro có thể ảnh hưởng đến tính công tác của hỗn hợp. Khi trộn thử, cần ghi nhận cả lượng nước lẫn phụ gia sử dụng để so sánh các mẻ trong cùng điều kiện.</p>
    <h2>Theo dõi sự phát triển cường độ</h2><p>Phản ứng của tro bay có thể diễn ra chậm hơn quá trình thủy hóa ban đầu của xi măng. Kết quả ở một tuổi thử riêng lẻ chưa mô tả toàn bộ diễn biến cường độ.</p>
    <h2>Lưu hồ sơ nguồn tro</h2><p>Ghi lại nguồn cấp, mã lô và phiếu thử tương ứng với từng mẫu. Bộ phận kỹ thuật của dự án quyết định cấp phối sử dụng dựa trên kết quả thí nghiệm.</p>`,
  },
];
