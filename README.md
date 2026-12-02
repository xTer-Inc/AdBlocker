<div align="center">

<img src="Glossy%20xTer%20Inc%20Ad%20Block%20Shield.png" alt="AdBlocker by xTer-Inc Logo" width="128" height="128" />

# AdBlocker by xTer-Inc

**Tiện ích mở rộng chặn quảng cáo cực mạnh trên mọi trang web, tự động bỏ qua quảng cáo YouTube tức thì không cần bấm Skip, diệt Clickjacking/Popunder kiểu Cốc Cốc và vượt qua hệ thống phát hiện trình chặn quảng cáo (Anti-AdBlock Bypass).**

[![Version](https://img.shields.io/badge/Version-1.3.0-16a34a?style=for-the-badge)](https://github.com/xTer-Inc)
[![Manifest](https://img.shields.io/badge/Manifest-V3-2563eb?style=for-the-badge&logo=googlechrome&logoColor=white)](https://developer.chrome.com/docs/extensions/mv3/intro/)
[![Browser](https://img.shields.io/badge/Chrome%20%7C%20Edge%20%7C%20C%E1%BB%91c%20C%E1%BB%91c%20%7C%20Brave-Supported-f59e0b?style=for-the-badge)](#)
[![GitHub](https://img.shields.io/badge/GitHub-xTer--Inc-0f172a?style=for-the-badge&logo=github)](https://github.com/xTer-Inc)
[![Facebook](https://img.shields.io/badge/Facebook-richardisme.us-1877F2?style=for-the-badge&logo=facebook&logoColor=white)](https://www.facebook.com/richardisme.us/)

</div>

---

## 📖 Tổng quan

**AdBlocker by xTer-Inc** là tiện ích mở rộng (Browser Extension) hiệu năng cao dành cho các trình duyệt nhân Chromium. Tiện ích hoạt động trên **tất cả các trang web**, giúp loại bỏ triệt để banner quảng cáo, tự động bỏ qua quảng cáo video YouTube tức thì mà không làm hỏng trình phát, tiêu hủy lớp phủ vô hình đánh lừa cú nhấp chuột (**Clickjacking**) và chặn các kịch bản bật tab quảng cáo ngầm (**Popunder / Auto-Redirect**) đồng thời qua mặt các cơ chế quét trình chặn quảng cáo (**Anti-AdBlock**).

Thay vì sử dụng hộp thoại cảnh báo truyền thống gây đứng trang (`window.confirm`), tiện ích áp dụng cơ chế **thông báo nổi không chặn luồng (Non-blocking Toast)** ở góc màn hình tương tự trình duyệt Cốc Cốc, đảm bảo trải nghiệm duyệt web mượt mà, không bị gián đoạn.

---

## 🆕 Có gì mới trong phiên bản `1.3.0`?

- ⚡ **Tự động bỏ qua quảng cáo YouTube tức thì — Không cần chờ bấm nút Skip (`Zero-Click Skip`):**
  - Kết hợp vòng lặp `requestAnimationFrame` và `MutationObserver` phản ứng tức thì ngay khoảnh khắc trình phát chuyển sang luồng quảng cáo.
  - Tự động tua thẳng tới điểm kết thúc quảng cáo (`currentTime = duration`, kể cả quảng cáo không có nút Skip), tự động kích hoạt chuỗi sự kiện chuột với tọa độ thật vào toàn bộ các biến thể nút Skip mới nhất của YouTube, ẩn lớp phủ quảng cáo và khôi phục nguyên trạng âm thanh/tốc độ phát gốc.
  - Bảo toàn 100% tính toàn vẹn dữ liệu giải mã luồng phát của YouTube (`0%` nguy cơ gặp lỗi `282054944`).
- 🚀 **Mở rộng lên 25 bộ quy tắc chặn mạng (`rules.json`):** Bổ sung thêm các mạng quảng cáo và popunder quốc tế (`adsco.re`, `acscdn`, `onclkds`, `trafficjunky`, `juicyads`...).
- 🛡️ **Diệt lớp phủ Clickjacking & Chống nhảy tab cá độ toàn trang (`animevietsub.zone` & các web phim/anime):** Tiêu hủy các lớp phủ vô hình đè lên trình phát video và chặn đứng hành vi ép chuyển hướng qua `location.assign` / `location.replace`.

---

## ✨ Tính năng nổi bật

- 🌐 **Hoạt động trên mọi trang web (`<all_urls>`):** Bảo vệ toàn diện trên tất cả các tên miền bạn truy cập, kèm công tắc bật/tắt linh hoạt cho từng trang.
- 🎬 **Chặn quảng cáo YouTube mượt mà:** Tự động bỏ qua quảng cáo video YouTube trong tích tắc không cần thao tác tay và dọn dẹp sạch banner quảng cáo trên trang chủ.
- 📞 **Tương thích hoàn hảo với Facebook / Messenger Video Call:** Tự động nhận diện và miễn trừ kiểm soát pop-up trên `facebook.com` và `messenger.com`, đảm bảo gọi video (`facebook.com/messages/`) hoạt động bình thường.
- 🚀 **Chặn tận gốc ở tầng mạng (`declarativeNetRequest`):** Triệt tiêu 25 nhóm mạng quảng cáo, tracker và mã nhúng popunder ngay từ trước khi trình duyệt tải về.
- 🎨 **Dọn dẹp giao diện sạch sẽ:** Tự động ẩn các vùng chứa banner đầu trang, banner chân trang (catfish), khung quảng cáo YouTube/Google Ads và textlink rác mà không để lại khoảng trống thừa.
- 🔔 **Thông báo nổi kiểu Cốc Cốc:** Khi phát hiện liên kết chuyển hướng ngoài ý muốn, một thanh thông báo nhỏ gọn sẽ trượt ra ở góc trên bên phải màn hình trong 8 giây với tùy chọn **Chặn** hoặc **Cho phép trên trang này**.
- 💾 **Ghi nhớ thông minh theo phiên (`sessionStorage`):** Khi bạn bấm **Cho phép** trên một trang web, tiện ích sẽ ghi nhớ cho suốt phiên làm việc của tab đó và tự động đặt lại khi đóng tab.
- 📊 **Popup thống kê & Nhật ký chi tiết:**
  - Bộ đếm số lượng quảng cáo đã chặn theo thời gian thực hiển thị trực tiếp trên biểu tượng Extension (**Badge**).
  - Thanh gạt **Bật/Tắt riêng cho từng trang web** ngay trên Popup.
  - Nút **Xem danh sách đã chặn** (dạng mở rộng/thu gọn) giúp tra cứu chi tiết từng URL quảng cáo, loại chặn, thời gian và tên miền nguồn mà không làm vướng giao diện trang web.

---

## 🗂️ Cấu trúc thư mục

```text
AdBlocker-by-xTer-Inc/
├── Glossy xTer Inc Ad Block Shield.png  # Biểu tượng (Icon/Logo) chính thức của Extension
├── manifest.json                        # Cấu hình lõi Extension (Manifest V3, quyền hạn & icons)
├── rules.json                           # 25 quy tắc chặn mạng quảng cáo & popunder ở tầng mạng
├── background.js                        # Service Worker quản lý ngoại lệ theo domain, nhật ký & Badge
├── inject.js                            # Lõi YouTube Instant Skipper, diệt Clickjacking, Anti-AdBlock & Toast UI
├── bridge.js                            # Cầu nối ISOLATED world đồng bộ trạng thái Bật/Tắt & log về Storage
├── content.css                          # CSS ẩn khung quảng cáo Web/YouTube, Catfish, Bait Elements & Toast
├── popup.html                           # Giao diện bảng điều khiển, công tắc Bật/Tắt & danh sách chi tiết
├── popup.js                             # Logic xử lý công tắc theo trang, thống kê & lọc nhật ký trên Popup
└── README.md                            # Tài liệu hướng dẫn dự án
```

---

## ⚙️ Kiến trúc & Cơ chế hoạt động

```mermaid
graph LR
    A[Trang Web / YouTube tải] --> B{Trang có bị tắt?}
    B -- Đã tắt trên Popup --> C[Cho phép hoạt động bình thường]
    B -- Đang bật --> D[Tầng mạng: rules.json]
    D --> E[Tầng DOM & JS: inject.js]
    E --> F[YouTube Instant Skipper + Diệt Clickjacking]
    F --> G[Anti-AdBlock Bypass / Chặn Popunder]
    G --> H[bridge.js gửi log qua postMessage]
    H --> I[background.js lưu Storage & Cập nhật Badge]
```

1. **Tầng mạng (`rules.json`):** Sử dụng API `declarativeNetRequest` của Manifest V3 để chặn 25 nhóm mạng quảng cáo và popunder phổ biến với mức tiêu thụ tài nguyên gần như bằng 0.
2. **Tầng trình phát & Diệt Clickjacking (`inject.js` & `content.css`):** Tự động tua qua quảng cáo YouTube và gửi sự kiện nhấn nút Skip tức thì ở tầng khung hình `<video>`, giữ nguyên tính toàn vẹn luồng dữ liệu chính, đồng thời tiêu hủy các lớp phủ vô hình chặn cú nhấp chuột trên web phim/anime.
3. **Đồng bộ & Quản lý theo trang (`bridge.js` & `background.js`):** Mọi lượt chặn đều được gửi qua cầu nối `ISOLATED` world về `chrome.storage.local` (lưu tối đa 200 mục gần nhất). Khi người dùng gạt tắt extension trên một trang web, `background.js` tự động cập nhật `dynamicRules` để miễn trừ hoàn toàn trang web đó.

---

## 🛠️ Hướng dẫn cài đặt (Chế độ nhà phát triển)

1. **Tải mã nguồn:**
   - Nhấn nút **Code** > **Download ZIP** ở góc trên repository này và giải nén ra một thư mục (hoặc sử dụng lệnh Git):
     ```bash
     git clone [https://github.com/xTer-Inc/AdBlocker.git](https://github.com/xTer-Inc/AdBlocker.git)
     ```
2. **Mở trang quản lý tiện ích trên trình duyệt:**
   - **Google Chrome:** Truy cập `chrome://extensions/`
   - **Microsoft Edge:** Truy cập `edge://extensions/`
   - **Cốc Cốc:** Truy cập `coccoc://extensions/`
   - **Brave:** Truy cập `brave://extensions/`
3. **Bật chế độ nhà phát triển:**
   - Gạt bật công tắc **Chế độ dành cho nhà phát triển (Developer mode)** ở góc trên bên phải.
4. **Nạp tiện ích:**
   - Nhấn nút **Tải tiện ích đã giải nén (Load unpacked)** ở góc trên bên trái.
   - Chọn thư mục chứa mã nguồn **AdBlocker by xTer-Inc** vừa giải nén.
5. **Ghim tiện ích:**
   - Nhấn vào biểu tượng mảnh ghép (Extensions) trên thanh công cụ trình duyệt và bấm nút **Ghim (Pin)** bên cạnh **AdBlocker by xTer-Inc** để tiện theo dõi số lượng quảng cáo bị chặn hoặc bật/tắt nhanh theo từng trang web.

---

## 🤝 Đóng góp & Liên hệ

- **GitHub:** [xTer-Inc](https://github.com/xTer-Inc)
- **Facebook:** [richardisme.us](https://www.facebook.com/richardisme.us/)
- **Báo lỗi & Đề xuất:** Nếu bạn gặp trang web nào vẫn còn lọt quảng cáo hoặc kích hoạt cảnh báo AdBlock mới, hãy mở một **Issue** hoặc gửi **Pull Request** bổ sung tên miền vào `rules.json` và `inject.js` để cùng hoàn thiện bộ lọc!
