# Bếp trưa · A Little Lunch Tomorrow

Một phiếu chọn bữa trưa cho thứ Sáu, 18.12.2026, từ khoản nợ in tài liệu 50k.

## Chạy tại máy

Dùng Node.js 22.12+ và npm. Chạy `npm ci`, sao chép `.env.example` thành `.env.local`, rồi chạy `npm run dev`. Mở http://localhost:3000.

## Gửi phiếu

Tạo bot qua BotFather, mở cuộc trò chuyện riêng với bot và gửi /start. Dùng phương thức getUpdates của Telegram Bot API để lấy message.chat.id. Điền TELEGRAM_BOT_TOKEN và TELEGRAM_CHAT_ID vào môi trường máy chủ. Khởi động lại ứng dụng sau khi đổi cấu hình. Không đặt tiền tố NEXT_PUBLIC_ cho hai biến này.

Thiếu một trong hai biến, trang hướng dẫn sao chép phiếu để gửi qua tin nhắn. Trình duyệt chặn clipboard sẽ hiện nội dung để sao chép thủ công. Chỉ nút chốt gửi mới gọi API. Bản nháp và trạng thái đã gửi lưu trong localStorage trên thiết bị. Nút gửi khóa trong lúc xử lý và sau khi gửi thành công. Đây là biện pháp chống bấm nhầm trên một thiết bị, không bảo đảm gửi đúng một lần giữa nhiều thiết bị.

## Nội dung

Chỉnh tên, ảnh minh họa món, mô tả, tiêu đề, món thêm và phương thức ăn tại lib/menu.ts. Mỗi mục sources ánh xạ mã hình thức ăn tới URL xác minh. Quán chưa có nguồn được xếp vào nhóm cần hỏi lại. Ảnh món minh họa từ Unsplash được phục vụ từ public/. Trang không dùng phân tích truy cập.

## Kiểm tra

Chạy npm run build, npm run typecheck và npm run lint. Cài Google Chrome hoặc chạy npx playwright install chrome, rồi npm test. Bài kiểm tra mở bản production tại cổng 3218 và vô hiệu hóa Telegram trong tiến trình kiểm thử.

## Triển khai lên Vercel

Import repo vào Vercel, chọn Next.js và để thư mục gốc là gốc repo. Thêm hai biến Telegram nếu muốn nhận phiếu tự động. Nếu dùng tên miền riêng, đặt SITE_URL thành URL HTTPS đầy đủ để ảnh chia sẻ dùng đúng tên miền. Bấm Deploy. Với Vercel CLI đã đăng nhập, chạy npx vercel --prod trong repo. Triển khai lại sau khi đổi biến môi trường.
