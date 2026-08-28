# Skills Training Center

Hệ thống quản lý trung tâm đào tạo (AI Agent Demo)

## Kiến trúc (Architecture)
Ứng dụng được xây dựng hoàn toàn ở phía Client-side (Frontend-only) bằng React, TypeScript, Tailwind CSS v4 và Vite. Hệ thống không sử dụng Backend hay Database truyền thống. Toàn bộ dữ liệu (Courses, Users, Rooms, Enrollments) được xử lý thông qua mô hình Service Layer Pattern (`src/services/`) và lưu trữ bền vững tại `localStorage` của trình duyệt. 

Trạng thái toàn cục (Global State) được quản lý tập trung và phân phối thông qua React Context (`StoreContext`). Các nghiệp vụ phức tạp như quét xung đột trùng lịch học hay ngăn chặn xóa dữ liệu tham chiếu (Cascade Delete) được thực thi trực tiếp bằng JavaScript trong bộ nhớ, đảm bảo ứng dụng phản hồi tức thời không độ trễ.

## Hướng dẫn Cài đặt & Chạy ứng dụng

1. **Cài đặt thư viện:**
   Đảm bảo máy tính của bạn đã cài đặt Node.js. Mở terminal tại thư mục dự án và chạy:
   ```bash
   npm install
   ```

2. **Khởi chạy Server:**
   ```bash
   npm run dev
   ```

3. **Sử dụng:**
   - Mở trình duyệt truy cập vào `http://localhost:5173` (hoặc cổng hiển thị trên terminal).
   - **Mẹo**: Dữ liệu nằm trong `localStorage`, vì vậy sẽ không mất đi khi bạn tải lại trang (F5). Nếu muốn làm sạch dữ liệu, hãy mở DevTools (F12) -> Application -> Local Storage và chọn Clear All.
