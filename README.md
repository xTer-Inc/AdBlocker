<div align="center">

<img src="Glossy%20xTer%20Inc%20Ad%20Block%20Shield.png" alt="AdBlocker by xTer-Inc Logo" width="128" height="128" />

# AdBlocker by xTer-Inc

**Tiện ích mở rộng chặn quảng cáo hiệu năng cao cho trình duyệt nhân Chromium: triệt tiêu quảng cáo YouTube tận gốc không đứng hình, chuyển đổi giao diện Sáng/Tối linh hoạt, diệt Clickjacking/Popunder và tàng hình trước mọi hệ thống Anti-AdBlock.**

[![Version](https://img.shields.io/badge/Version-1.5.0-16a34a?style=for-the-badge)](https://github.com/xTer-Inc)
[![Manifest](https://img.shields.io/badge/Manifest-V3-2563eb?style=for-the-badge&logo=googlechrome&logoColor=white)](https://developer.chrome.com/docs/extensions/mv3/intro/)
[![Browser](https://img.shields.io/badge/Chrome%20%7C%20Edge%20%7C%20C%E1%BB%91c%20C%E1%BB%91c%20%7C%20Brave-Supported-f59e0b?style=for-the-badge)](#)
[![GitHub](https://img.shields.io/badge/GitHub-xTer--Inc-0f172a?style=for-the-badge&logo=github)](https://github.com/xTer-Inc)
[![Facebook](https://img.shields.io/badge/Facebook-richardisme.us-1877F2?style=for-the-badge&logo=facebook&logoColor=white)](https://www.facebook.com/richardisme.us/)

</div>

---

## 📖 Tổng quan

**AdBlocker by xTer-Inc** là tiện ích mở rộng (Browser Extension) chuẩn **Manifest V3** hoạt động trên toàn bộ trang web (`<all_urls>`). Tiện ích kết hợp 3 tầng phòng thủ độc lập:

1. **Tầng mạng (`declarativeNetRequest`):** Chặn 25 nhóm máy chủ quảng cáo, tracker và popunder trước khi trình duyệt tải tài nguyên.
2. **Tầng dữ liệu & DOM (`MAIN World Injection`):** Gỡ bỏ luồng quảng cáo trực tiếp từ dữ liệu API của YouTube, tiêu hủy lớp phủ vô hình đánh lừa cú nhấp chuột (**Clickjacking**) và chặn mở tab quảng cáo ngầm (**Popunder**).
3. **Tầng ngụy trang tàng hình (`Stealth Anti-AdBlock`):** Đánh lừa toàn diện các thuật toán quét trình chặn quảng cáo trên các trang báo, phim và dịch vụ trực tuyến.

---

## 🆕 Có gì mới trong phiên bản `1.5.0`?

- 🎬 **Triệt tiêu quảng cáo YouTube tận gốc & Sửa dứt điểm lỗi đứng yên ở cuối quảng cáo:**
  - Can thiệp trực tiếp vào dữ liệu khởi tạo (`ytInitialPlayerResponse`, `JSON.parse`, `Response.prototype.json`) để gỡ bỏ hoàn toàn các khóa quảng cáo (`adPlacements`, `adSlots`, `playerAds`) trước khi trình phát kịp nạp quảng cáo.
  - Bổ sung cơ chế kích hoạt sự kiện `ended` hợp lệ và API chuyển luồng nội bộ của trình phát khi gặp quảng cáo dự phòng, giải quyết hoàn toàn hiện tượng tua tới điểm cuối quảng cáo nhưng video bị đứng yên.
- 🌗 **Chế độ Sáng / Tối (Light / Dark Mode) trên Popup:**
  - Tích hợp nút chuyển đổi nhanh **☀️ / 🌙** ngay trên thanh tiêu đề của Popup.
  - Trạng thái giao diện được lưu tự động và đồng bộ với cả thanh thông báo nổi (Toast) trên các trang web.
- 🥷 **Cơ chế Stealth Anti-AdBlock Bypass thế hệ mới (Chống phát hiện tuyệt đối):**
  - **Ngụy trang `Function.prototype.toString`:** Che giấu toàn bộ các hàm gốc bị ghi đè (`fetch`, `XMLHttpRequest`, `JSON.parse`, `window.open`, `getComputedStyle`, `getBoundingClientRect`), luôn trả về `[native code]` khi trang web kiểm tra chữ ký hàm.
  - **Đánh lừa kiểm tra hiển thị (`getComputedStyle` & `getBoundingClientRect`):** Các phần tử mồi nhử (`adsbox`, `ad-banner`, `pub_300x250`) luôn báo cáo trạng thái hiển thị hợp lệ (`display: block`, `visibility: visible`, kích thước `300x250`) đối với script kiểm tra của website.
  - **Giả lập SDK quảng cáo hoàn chỉnh:** Mô phỏng đầy đủ `window.adsbygoogle`, `window.googletag` (GPT) và trả về phản hồi `200 OK` cho các yêu cầu thăm dò file script quảng cáo.

---

## ✨ Tính năng nổi bật

- 🌐 **Bảo vệ toàn diện & Công tắc theo từng trang:** Gạt Bật/Tắt nhanh riêng cho từng tên miền ngay trên Popup, tự động lưu ngoại lệ tầng mạng và tải lại trang.
- 📞 **Tương thích hoàn hảo với ứng dụng gọi video:** Miễn trừ thông minh trên `facebook.com`, `messenger.com`, `meet.google.com`, `zalo.me`, `discord.com` để các cửa sổ gọi video hoạt động bình thường.
- 🔔 **Thông báo nổi không chặn luồng kiểu Cốc Cốc:** Hiển thị thanh thông báo nhỏ gọn ở góc trên bên phải trong 8 giây khi chặn chuyển hướng lạ, cho phép bấm **Cho phép trên trang này** theo phiên (`sessionStorage`).
- 📊 **Thống kê & Nhật ký chi tiết:** Hiển thị bộ đếm thời gian thực trên biểu tượng Extension (**Badge**) và danh sách chi tiết từng URL quảng cáo đã chặn theo tab hoặc toàn bộ trình duyệt.

---

## 🗂️ Cấu trúc thư mục

```text
AdBlocker-by-xTer-Inc/
├── Glossy xTer Inc Ad Block Shield.png  # Biểu tượng (Icon/Logo) của Extension
├── manifest.json                        # Cấu hình lõi Extension (Manifest V3)
├── rules.json                           # 25 quy tắc chặn quảng cáo & popunder ở tầng mạng
├── background.js                        # Service Worker quản lý ngoại lệ domain, nhật ký & Badge
├── inject.js                            # Lõi lọc QC YouTube, Stealth Anti-AdBlock & diệt Clickjacking
├── bridge.js                            # Cầu nối ISOLATED world đồng bộ trạng thái Bật/Tắt & giao diện
├── content.css                          # CSS ẩn khung quảng cáo Web/YouTube & giao diện Toast Sáng/Tối
├── popup.html                           # Giao diện bảng điều khiển hỗ trợ Dark/Light Mode
├── popup.js                             # Logic xử lý chuyển giao diện, công tắc trang & nhật ký
└── README.md                            # Tài liệu hướng dẫn cài đặt và sử dụng
```

---

## 🛠️ Hướng dẫn cài đặt lên trình duyệt

1. **Tải mã nguồn:**
   - Nhấn nút **Code** > **Download ZIP** trên GitHub và giải nén ra một thư mục (hoặc clone bằng Git):
     ```bash
     git clone [https://github.com/xTer-Inc/AdBlocker.git](https://github.com/xTer-Inc/AdBlocker.git)
     ```
2. **Mở trang quản lý Extension:**
   - **Google Chrome:** Truy cập `chrome://extensions/`
   - **Microsoft Edge:** Truy cập `edge://extensions/`
   - **Cốc Cốc:** Truy cập `coccoc://extensions/`
   - **Brave:** Truy cập `brave://extensions/`
3. **Bật chế độ nhà phát triển:**
   - Gạt bật công tắc **Chế độ dành cho nhà phát triển (Developer mode)** ở góc trên bên phải.
4. **Nạp tiện ích:**
   - Nhấn nút **Tải tiện ích đã giải nén (Load unpacked)** ở góc trên bên trái.
   - Chọn thư mục chứa toàn bộ các file mã nguồn **AdBlocker by xTer-Inc**.
5. **Ghim lên thanh công cụ:**
   - Nhấn vào biểu tượng mảnh ghép (**Extensions**) trên thanh địa chỉ và chọn **Ghim (Pin)** bên cạnh **AdBlocker by xTer-Inc** để dễ dàng bật/tắt theo từng trang web và chuyển đổi chế độ Sáng/Tối.

---

## 🤝 Đóng góp & Liên hệ

- **GitHub:** [xTer-Inc](https://github.com/xTer-Inc)
- **Facebook:** [richardisme.us](https://www.facebook.com/richardisme.us/)
- **Báo lỗi & Góp ý:** Mở **Issue** hoặc gửi **Pull Request** trực tiếp trên repository nếu bạn phát hiện trang web mới cần bổ sung quy tắc chặn.
