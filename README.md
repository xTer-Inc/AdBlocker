<div align="center">

<img src="Glossy%20xTer%20Inc%20Ad%20Block%20Shield.png" alt="AdBlocker by xTer-Inc Logo" width="128" height="128" />

# AdBlocker by xTer-Inc

**Siêu cấp tiện ích mở rộng chặn quảng cáo đa tầng cho trình duyệt nhân Chromium: triệt tiêu quảng cáo YouTube tận gốc, mở menu tài khoản mượt mà không xung đột UI, bật chế độ tối riêng cho từng trang web và tàng hình trước mọi hệ thống Anti-AdBlock.**

[![Version](https://img.shields.io/badge/Version-1.5.1-16a34a?style=for-the-badge)](https://github.com/xTer-Inc)
[![Manifest](https://img.shields.io/badge/Manifest-V3-2563eb?style=for-the-badge&logo=googlechrome&logoColor=white)](https://developer.chrome.com/docs/extensions/mv3/intro/)
[![Browser](https://img.shields.io/badge/Chrome%20%7C%20Edge%20%7C%20C%E1%BB%91c%20C%E1%BB%91c%20%7C%20Brave-Supported-f59e0b?style=for-the-badge)](#)
[![GitHub](https://img.shields.io/badge/GitHub-xTer--Inc-0f172a?style=for-the-badge&logo=github)](https://github.com/xTer-Inc)
[![Facebook](https://img.shields.io/badge/Facebook-richardisme.us-1877F2?style=for-the-badge&logo=facebook&logoColor=white)](https://www.facebook.com/richardisme.us/)

</div>

---

## 📖 Tổng quan

**AdBlocker by xTer-Inc** là tiện ích mở rộng (Browser Extension) chuẩn **Manifest V3** hoạt động trên toàn bộ trang web (`<all_urls>`). Tiện ích kết hợp 3 tầng phòng thủ độc lập:

1. **Tầng mạng (`declarativeNetRequest`):** Chặn 40 nhóm máy chủ quảng cáo, tracker và popunder trước khi trình duyệt tải tài nguyên.
2. **Tầng dữ liệu & DOM (`MAIN World Injection`):** Gỡ bỏ luồng quảng cáo trực tiếp từ dữ liệu API của YouTube, tiêu hủy lớp phủ vô hình đánh lừa cú nhấp chuột (**Clickjacking**) và chặn mở tab quảng cáo ngầm (**Popunder**) mà vẫn bảo vệ trọn vẹn các nút điều hướng tài khoản trên website.
3. **Tầng ngụy trang tàng hình (`Stealth Anti-AdBlock`):** Đánh lừa toàn diện các thuật toán quét trình chặn quảng cáo trên các trang báo, phim và dịch vụ trực tuyến.

---

## 🆕 Có gì mới trong phiên bản `1.5.1`?

- 👤 **Khắc phục triệt để lỗi bấm vào logo hồ sơ / avatar không hiện menu:**
  - Tích hợp bộ nhận diện thông minh các thành phần giao diện hợp lệ (`header`, `nav`, `dropdown`, `avatar`, `user-menu`, `role="menu"`), đảm bảo mọi thao tác bấm xem hồ sơ, lịch sử, cài đặt trên trang web hoạt động mượt mà mà không cần tắt Extension.
- 🌙 **Bổ sung công tắc Chế độ Tối riêng cho trang web (`Web Dark Mode`):**
  - Cho phép bật/tắt chế độ nền tối cho từng trang web cụ thể ngay trên bảng điều khiển mà **không làm ảnh hưởng** tới giao diện Sáng/Tối của bản thân Extension Popup.
  - Tự động bảo toàn màu sắc gốc của hình ảnh, video và trình phát đa phương tiện (không bị âm bản).
- 🚀 **Nâng cấp bộ lọc siêu cấp 40 quy tắc tầng mạng & chống gài bẫy `body.onclick`:**
  - Mở rộng bộ quy tắc `rules.json` lên 40 mạng quảng cáo, tự động gỡ bỏ các bẫy chuyển hướng gài trực tiếp trên thẻ `<body>` và chặn `navigator.sendBeacon` theo dõi hành vi.

---

## ✨ Tính năng nổi bật

- 🌐 **Bảo vệ toàn diện & Công tắc theo từng trang:** Gạt Bật/Tắt nhanh riêng cho từng tên miền ngay trên Popup, tự động lưu ngoại lệ tầng mạng và tải lại trang.
- 🎬 **Triệt tiêu quảng cáo YouTube tận gốc:** Gỡ bỏ dữ liệu quảng cáo từ JSON Player Response trước khi trình phát nạp quảng cáo và tự động chuyển luồng mượt mà không đứng hình.
- 🥷 **Stealth Anti-AdBlock Bypass:** Ngụy trang `Function.prototype.toString`, `getComputedStyle`, `getBoundingClientRect` và giả lập SDK `adsbygoogle` / `googletag` để vượt qua các thông báo yêu cầu tắt AdBlock.
- 🔔 **Thông báo nổi không chặn luồng kiểu Cốc Cốc:** Hiển thị thanh thông báo nhỏ gọn ở góc trên bên phải trong 8 giây khi chặn chuyển hướng lạ, cho phép bấm **Cho phép trên trang này** theo phiên (`sessionStorage`).
- 📊 **Thống kê & Nhật ký chi tiết:** Hiển thị bộ đếm thời gian thực trên biểu tượng Extension (**Badge**) và danh sách chi tiết từng URL quảng cáo đã chặn theo tab hoặc toàn bộ trình duyệt.

---

## 🗂️ Cấu trúc thư mục

```text
AdBlocker-by-xTer-Inc/
├── Glossy xTer Inc Ad Block Shield.png  # Biểu tượng (Icon/Logo) của Extension
├── manifest.json                        # Cấu hình lõi Extension (Manifest V3)
├── rules.json                           # 40 quy tắc chặn quảng cáo & popunder ở tầng mạng
├── background.js                        # Service Worker quản lý ngoại lệ domain, nhật ký & Badge
├── inject.js                            # Lõi lọc QC YouTube, bảo vệ UI menu, Stealth Anti-AdBlock
├── bridge.js                            # Cầu nối ISOLATED world đồng bộ Bật/Tắt & Web Dark Mode
├── content.css                          # CSS ẩn khung quảng cáo & bộ lọc Web Dark Mode
├── popup.html                           # Giao diện bảng điều khiển tách biệt Popup Theme & Web Dark Mode
├── popup.js                             # Logic xử lý công tắc trang, Web Dark Mode & nhật ký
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
   - Nhấn vào biểu tượng mảnh ghép (**Extensions**) trên thanh địa chỉ và chọn **Ghim (Pin)** bên cạnh **AdBlocker by xTer-Inc** để dễ dàng bật/tắt chặn quảng cáo hoặc bật chế độ tối cho từng trang web.

---

## 🤝 Đóng góp & Liên hệ

- **GitHub:** [xTer-Inc](https://github.com/xTer-Inc)
- **Facebook:** [richardisme.us](https://www.facebook.com/richardisme.us/)
- **Báo lỗi & Góp ý:** Mở **Issue** hoặc gửi **Pull Request** trực tiếp trên repository nếu bạn phát hiện trang web mới cần bổ sung quy tắc chặn.
