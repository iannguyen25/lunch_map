# Bếp trưa · A Little Lunch Tomorrow

Một phiếu chọn bữa trưa cho thứ Sáu, 18.12.2026, từ khoản nợ in tài liệu 50k.

## Chạy tại máy

Dùng Node.js 22.12+ và npm. Chạy `npm ci`, sao chép `.env.example` thành `.env.local`, rồi chạy `npm run dev`. Mở http://localhost:3000.

## Gửi phiếu

Tạo bot qua BotFather, mở cuộc trò chuyện riêng với bot và gửi /start. Dùng phương thức getUpdates của Telegram Bot API để lấy message.chat.id. Điền TELEGRAM_BOT_TOKEN và TELEGRAM_CHAT_ID vào môi trường máy chủ. Khởi động lại ứng dụng sau khi đổi cấu hình. Không đặt tiền tố NEXT_PUBLIC_ cho hai biến này.

Khi chạy local, tạo `.env.local` từ `.env.example` và điền hai biến trên nếu muốn thử gửi thật. `TELEGRAM_CHAT_ID` là cuộc trò chuyện nhận phiếu; API gửi tin nhắn từ bot vào chat đó. Có thể mở trang từ điện thoại bằng địa chỉ IP mạng LAN của máy đang chạy Next.js. Nếu thấy 403, kiểm tra địa chỉ mở trang và request có cùng host; API chỉ nhận yêu cầu từ chính trang web.

Thiếu một trong hai biến, trang hướng dẫn sao chép phiếu để gửi qua tin nhắn. Trình duyệt chặn clipboard sẽ hiện nội dung để sao chép thủ công. Chỉ nút chốt gửi mới gọi API. Bản nháp và trạng thái đã gửi lưu trong localStorage trên thiết bị. Nút gửi khóa trong lúc xử lý và sau khi gửi thành công. Đây là biện pháp chống bấm nhầm trên một thiết bị, không bảo đảm gửi đúng một lần giữa nhiều thiết bị.

## Nội dung

Chỉnh các quán trong khu Keangnam tại lib/menu.ts và combo, món đã kiểm chứng trong lib/curated.ts. Xem MENU_RESEARCH.md để đối chiếu nguồn chi nhánh. Ảnh món trong public/dishes/ là ảnh minh họa tạo riêng, không phải ảnh do quán chụp. Trang không dùng phân tích truy cập.

## Bản đồ và điểm đóng góp

Mở `/ban-do` để xem bản đồ quanh tòa Tasco và khu Landmark. Bản đồ dùng MapLibre với tile OpenFreeMap và giữ ghi công OpenStreetMap/OpenMapTiles. Điểm văn phòng có thể chỉnh trong `lib/neighborhood-map.ts`; hiện là tâm footprint tòa Tasco trên OSM, không phải vị trí cửa ra vào. Các quán cùng tòa được gom vào một ghim, không gán tọa độ cửa hàng khi chưa kiểm chứng. Xem `MAP_RESEARCH.md` để biết nguồn vị trí.

Lệnh `npm run dev` và `npm run build` tự sao chép MapLibre worker vào `public/vendor/`. Nếu đã chạy dev trước khi cập nhật bản đồ, hãy khởi động lại server rồi tải lại `/ban-do`.

Để tớ tự thêm và sửa điểm cho mọi người xem: trong Vercel Storage, tạo **Blob store loại Public** rồi kết nối với project. Vercel hiện mặc định dùng OIDC, tự cấp `BLOB_STORE_ID` cho project và xác thực trong Vercel Functions; không cần chép `BLOB_READ_WRITE_TOKEN`. Nếu chọn phương thức token cũ, dùng `BLOB_READ_WRITE_TOKEN` thay thế. Đặt `MAP_EDITOR_PASSWORD` là mật khẩu dài, ngẫu nhiên trong Environment Variables. Để thử tại máy, dùng `vercel link` rồi `vercel env pull .env.vercel.local`; sao chép riêng `BLOB_STORE_ID` và `VERCEL_OIDC_TOKEN` từ file tải về vào `.env.local` đang có để không ghi đè cấu hình Telegram. OIDC token có thời hạn ngắn, nên kéo lại khi hết hạn. Khởi động lại server sau khi đổi biến. Mở `/ban-do`, nhấn **Biên tập**, nhập mật khẩu, nhấn **Thêm điểm**, chạm vị trí trên bản đồ và điền nội dung. Có thể tải ảnh JPG/PNG/WebP dưới 4 MB, tối đa 8 ảnh cho một điểm. Lưu xong điểm hiện với mọi người khi mở hoặc tải lại bản đồ. Chỉ người có mật khẩu mới gọi được API ghi dữ liệu; cookie đăng nhập chỉ máy chủ đọc được. Không đặt tiền tố `NEXT_PUBLIC_` cho các biến này. Nếu chưa cấu hình Blob, bản đồ quán có sẵn vẫn hoạt động nhưng nút biên tập ẩn.

Ảnh và nội dung điểm đóng góp được lưu trong Blob công khai vì tất cả khách truy cập cần xem. Đừng đăng ảnh riêng tư hoặc thông tin cá nhân. Mật khẩu không được gửi cho khách. Nếu đổi mật khẩu, phiên biên tập cũ sẽ hết hiệu lực.

## Kiểm tra

Chạy npm run build, npm run typecheck và npm run lint. Cài Google Chrome hoặc chạy npx playwright install chrome, rồi npm test. Bài kiểm tra mở bản production tại cổng 3218 và vô hiệu hóa Telegram trong tiến trình kiểm thử.

## Triển khai lên Vercel

Import repo vào Vercel, chọn Next.js và để thư mục gốc là gốc repo. Thêm hai biến Telegram nếu muốn nhận phiếu tự động. Nếu dùng tên miền riêng, đặt SITE_URL thành URL HTTPS đầy đủ để ảnh chia sẻ dùng đúng tên miền. Bấm Deploy. Với Vercel CLI đã đăng nhập, chạy npx vercel --prod trong repo. Triển khai lại sau khi đổi biến môi trường.
