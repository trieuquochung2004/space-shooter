# 🚀 SPACE SHOOTER — Galactic Arcade Edition

Game bắn phi thuyền không gian 2D chạy trực tiếp trên trình duyệt, xây dựng bằng **React**, **HTML5 Canvas**, **Tailwind CSS**, **Web Audio API** và **Supabase** cho bảng xếp hạng trực tuyến.

## ✨ Tính năng nổi bật

### 1. Gameplay & Chiến đấu
* **3 loại thiên thạch đa giác xoay:** Đá xám cổ điển, Sao băng nham thạch có vệt lửa rơi nhanh và Đá tinh thể tím bay lượn sóng (Zigzag).
* **Boss nhiều cấp vô tận (Endless Boss):** Xuất hiện theo mốc điểm với tạo hình, thanh máu và kiểu bắn riêng biệt:
  * **Cấp 1 — Chiến Giáp Đỏ:** Bắn đạn 3 tia.
  * **Cấp 2 — Bạch Tuộc Không Gian:** Xúc tu uốn lượn động, bắn quạt 5 tia.
  * **Cấp 3+ — Chúa Tể Hư Không:** Có hào quang năng lượng, bắn quạt 5 tia kèm đạn ngắm thẳng vào người chơi.
* **Kỹ năng tối thượng — Bom hạt nhân (`E`):** Tích năng lượng từ 0–100% khi hạ địch để quét sạch thiên thạch, xóa toàn bộ đạn Boss và gây sát thương lớn lên Boss.
* **Hệ thống Combo (`x1` → `x5`):** Tiêu diệt liên tiếp trong thời gian ngắn để nhân điểm và hiển thị chữ bay nổi trực tiếp trên màn hình.
* **4 Vật phẩm hỗ trợ (Power-Ups):**
  * `P` — Đạn chùm (6 giây)
  * `S` — Khiên năng lượng (chặn 1 lần sát thương)
  * `H` — Hồi +1 máu
  * `X` — Nhân đôi điểm số (8 giây)
* **Hangar & Cửa hàng nâng cấp:** Nhặt Xu (`$`) rơi ra trong trận để mở khóa **4 mẫu phi thuyền** (*Vệ Binh Cổ Điển*, *Tia Chớp Striker*, *Pháo Đài Titan*, *Hủy Diệt Phantom*) và nâng cấp vĩnh viễn **3 chỉ số** (*Hỏa Lực Đạn*, *Nòng Bắn Nhanh*, *Nam Châm Hút Xu*).

### 2. Hiệu ứng & Trải nghiệm (Game Juice)
* **3 mức độ khó (Dễ / Thường / Khó):** Lưu tự động trong `localStorage`, điều chỉnh lượng máu khởi đầu, tốc độ địch, độ dày Boss và hệ số thưởng điểm/Xu.
* **Màn hình chính sinh động:** Tự động vẽ nền vũ trụ động (tinh vân, hành tinh vành đai, sao băng) hoặc tự nạp ảnh tùy chỉnh nếu đặt file `menu-bg.jpg` / `.png` / `.webp` trong thư mục `public/`.
* **Hiệu ứng chiến đấu:** Nền sao 3 lớp Parallax, rung màn hình mượt (Screen Shake), khựng khung hình (Hitstop), chớp trắng khi mục tiêu trúng đạn (Hit-Flash), cảnh báo Boss xuất hiện, chớp đỏ khi mất máu kèm viền cảnh báo khi còn 1 máu và 1.5 giây bất tử sau khi trúng đạn.
* **Âm thanh Retro 2 kênh (Web Audio API):** Tổng hợp trực tiếp nhạc nền riêng cho Màn hình chính, Chiến đấu và Boss cùng các hiệu ứng âm thanh (bắn, nổ nhiễu trắng, nhặt xu, còi báo Boss...) mà không cần file âm thanh ngoài. Hỗ trợ nút bật/tắt riêng **Nhạc nền (`🎵`)** và **Âm hiệu (`🔊`)**.
* **HUD trực quan & Hỗ trợ Mobile:** Hiển thị thanh đếm ngược Power-Up (nhấp nháy cảnh báo khi còn dưới 2 giây), menu Tạm dừng (`P`) đầy đủ tùy chọn và cụm nút điều khiển cảm ứng trên điện thoại.

### 3. Tài khoản, Hồ sơ & Bảng xếp hạng
* **Tài khoản & Chế độ Khách:** Đăng ký/đăng nhập lưu điểm cao, Xu, phi thuyền và tiến trình riêng theo từng tài khoản.
* **8 Huy hiệu thành tích (Achievements):** Tự động mở khóa và thưởng Xu cuối trận (*Phi Công Tập Sự*, *Kẻ Diệt Boss*, *Ác Mộng Thiên Hà*, *Bất Tử Qua Level 5*, *Thiện Xạ 10.000*, *Vua Combo*, *Chiến Binh Thép*, *Đại Gia Ngân Hà*). Có thể chọn đeo làm **Danh hiệu** hiển thị cạnh tên trên BXH.
* **Hồ sơ cá nhân:** Xem tổng thống kê (số trận, Boss đã hạ, Max Combo, Level cao nhất) và **lịch sử 5 trận gần nhất**.
* **Bảng xếp hạng Top 10 (Online & Local):** Đồng bộ điểm cao và danh hiệu lên máy chủ **Supabase** để đua Top trực tuyến, đồng thời có chế độ xem BXH cục bộ trên máy.

---

## 🎮 Điều khiển

| Thao tác | Máy tính (Desktop) | Điện thoại (Mobile) |
| :--- | :--- | :--- |
| Di chuyển | `W A S D` hoặc Phím mũi tên | Nút `⬅` / `➡` góc dưới trái |
| Bắn đạn | `Space` | Nút `BẮN` góc dưới phải |
| Bom hạt nhân (Ultimate) | `E` | Nút `💣` góc dưới phải |
| Tạm dừng | `P` hoặc nút `⏸️` trên HUD | Nút `⏸️` trên HUD |

---

## 🛠️ Công nghệ sử dụng

* **Frontend:** React, Vite, HTML5 Canvas 2D, Tailwind CSS
* **Âm thanh:** Web Audio API
* **Lưu trữ & BXH Online:** `localStorage` + Supabase REST API (`fetch`)
* **Triển khai:** Vercel

---

## 📂 Cấu trúc thư mục

```text
space-shooter/
├── public/
│   ├── ship.png                 # Ảnh phi thuyền mặc định
│   └── menu-bg.jpg              # (Tùy chọn) Ảnh nền màn hình chính (.jpg/.png/.webp)
├── src/
│   ├── components/
│   │   ├── AuthModal.jsx        # Đăng nhập / Đăng ký
│   │   ├── GameCanvas.jsx       # Vòng lặp game, Canvas, thiên thạch, Boss & hiệu ứng
│   │   ├── GameOver.jsx         # Màn hình kết thúc & thông báo huy hiệu mới
│   │   ├── HUD.jsx              # Điểm, máu, combo, thanh Ultimate & Power-Up
│   │   ├── Leaderboard.jsx      # Bảng xếp hạng Top 10 (Online & Local)
│   │   ├── MainMenu.jsx         # Màn hình chính, nền động & chọn độ khó
│   │   ├── ProfileModal.jsx     # Hồ sơ, 8 Huy hiệu & lịch sử 5 trận gần nhất
│   │   └── ShopModal.jsx        # Hangar phi thuyền & nâng cấp vĩnh viễn
│   ├── utils/
│   │   ├── cloudLeaderboard.js  # Kết nối Supabase REST API cho BXH Online
│   │   ├── difficulty.js        # Cấu hình 3 mức độ khó
│   │   ├── sound.js             # Tổng hợp nhạc nền & hiệu ứng Web Audio API
│   │   └── storage.js           # Quản lý tài khoản, Xu, nâng cấp, huy hiệu & lịch sử
│   ├── App.jsx
│   └── main.jsx
├── .env                         # Biến môi trường Supabase (không commit lên Git)
└── package.json