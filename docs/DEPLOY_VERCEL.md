# Hướng Dẫn Đưa Web Lên Vercel (Online)

Để cả lớp cùng xem được web, bạn có thể đưa web lên **Vercel** (miễn phí, tốc độ cao).

## ⚠️ Lưu Ý Quan Trọng (Về Dữ Liệu)
Web của chúng ta là **Web Tĩnh** (Static Website), không có máy chủ lưu trữ dữ liệu riêng (như Facebook hay Google).
*   **Vercel giúp gì?** Giúp mọi người truy cập web từ xa qua đường link `https://lop-a1k50.vercel.app`.
*   **Hạn chế:** Khi bạn thêm ảnh/thông báo mới trên Vercel, nó **không tự lưu** vĩnh viễn cho người khác thấy.

### 👉 Quy Trình "Đăng Bài" Chuẩn Cho Admin
Để thêm ảnh/thông báo mới cho cả lớp cùng xem, Admin cần làm theo quy trình:

1.  **Bước 1 (Trên máy Admin):** Mở web ở máy tính cá nhân (Local).
2.  **Bước 2:** Vào Admin Panel -> Upload ảnh (Dùng chế độ **Auto Upload ImgBB** để ảnh lên mây).
3.  **Bước 3:** Kéo xuống mục Media -> Bấm **"Xuất File Dữ Liệu"** -> Tải file `shared_data.js`.
4.  **Bước 4:** Chép đè file `shared_data.js` này vào thư mục code (`js/shared_data.js`).
5.  **Bước 5:** Đẩy code mới lên **GitHub**. Vercel sẽ tự động cập nhật web sau 1-2 phút.

---

## 🚀 Cách Triển Khai Lên Vercel
### Chuẩn bị
1.  Đăng ký tài khoản [GitHub](https://github.com/).
2.  Đăng ký tài khoản [Vercel](https://vercel.com/) (Dùng tài khoản GitHub để đăng nhập).
3.  Cài đặt [Git](https://git-scm.com/) trên máy tính.

### Bước 1: Đưa Code lên GitHub
1.  Vào GitHub -> Tạo Repository mới (New Repository) -> Đặt tên (ví dụ `web-lop-a1`).
2.  Trên máy tính, mở thư mục dự án -> Chuột phải -> **Open Git Bash Here** (hoặc CMD).
3.  Gõ các lệnh sau:
    ```bash
    git init
    git add .
    git commit -m "First commit"
    git branch -M main
    git remote add origin https://github.com/TEN_CUA_BAN/web-lop-a1.git
    git push -u origin main
    ```

### Bước 2: Kết nối Vercel
1.  Vào [Vercel Dashboard](https://vercel.com/dashboard) -> Bấm **"Add New..."** -> **"Project"**.
2.  Chọn **Continue with GitHub**.
3.  Tìm repository `web-lop-a1` vừa tạo -> Bấm **Import**.
4.  Ở màn hình "Configure Project":
    *   **Framework Preset**: Chọn **Other** (hoặc để mặc định Vite nếu web dùng Vite).
    *   **Root Directory**: `./` (để mặc định).
5.  Bấm **Deploy**.

Sau khi chạy xong, bạn sẽ có link web (VD: `web-lop-a1.vercel.app`). Gửi link này cho cả lớp nhé! 🎉
