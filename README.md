# Đá Cùng

[Đá Cùng](https://da-cung.t-h-ch-1372.chatgpt.site) là ứng dụng quản lý đội bóng trên điện thoại và máy tính. Bạn có thể cài dưới dạng ứng dụng web (PWA) từ trình duyệt.

## Mời cả đội

1. Mở đội của bạn rồi chọn **Mời bạn**. Đưa mã QR cho đồng đội quét hoặc bấm **Tải mã QR** để lưu ảnh PNG và gửi vào nhóm.
2. Người nhận mở mã trong trình duyệt, chọn **Tham gia đội** và gửi hồ sơ. Họ có thể điểm danh ngay. Đội trưởng hoặc đội phó duyệt thông tin để cấp dấu xác nhận.
3. Đội riêng tư có thể **Đổi mã** để vô hiệu hóa mã và link cũ cho người chưa tham gia. Thành viên hiện tại vẫn ở trong đội.

Mỗi trình duyệt được cấp đội mẫu riêng khi mở trang chủ lần đầu. Để cùng thử trên một đội, hãy gửi mã QR hoặc đường dẫn từ mục **Mời bạn**, tránh gửi đường dẫn trang chủ.

## Dùng thử

- Mở **FC Ban Mai → Điểm danh**, trả lời rồi bấm **Chia đội**. Chạm áo trên sân để đổi người. Khi chốt trận, kiểm tra danh sách thực đá trước khi chia sẻ đường dẫn nhập bàn thắng và kiến tạo.
- Chạm tên trong bảng cầu thủ để lật thẻ. Bảng trên trang đội tính theo tháng, thẻ tính toàn thời gian.
- Nhấn ảnh đại diện để đóng vai đội trưởng, đội phó, quản lý quỹ, cầu thủ hoặc khách mới. Sau khi tham gia, chọn **Hồ sơ tự tạo** để quay lại cầu thủ mới trên cùng trình duyệt.
- Đội trưởng và đội phó quản lý đội, xác nhận hồ sơ, điều hành trận và gửi thông báo. Đội trưởng phân quyền. Người đã gửi sửa đổi không thể tự duyệt. Cần một đội phó nếu muốn duyệt thay đổi của đội trưởng.
- Người quản lý quỹ hoặc đội trưởng tạo đợt thu tháng cho những người đăng ký, đợt thu trận cho người thực đá còn lại và phiếu phạt có lý do. Hệ thống chặn ghi phí trận trùng quỹ tháng. Số dư chỉ tính tiền đã xác nhận và các khoản ghi sổ. Để sửa khoản ghi sổ sai, ghi một giao dịch bù kèm lý do.
- Đội trưởng có thể khôi phục FC Ban Mai trên màn hình đổi vai. Việc này làm mới toàn bộ dữ liệu mẫu từ ngày hiện tại, không thay đổi đội tự tạo.

## Phát triển

Dùng Node.js 24 và npm. Dự án sử dụng React, TypeScript, Vinext, Cloudflare Workers, D1 (DB) và R2 (BUCKET). Bản dựng tạo cấu hình Wrangler và đóng gói migration của D1.

```sh
npm ci
npm test
npx tsc --noEmit
npm run build
node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0000_teams.sql
npm run dev
```

Chạy migration một lần với cơ sở dữ liệu cục bộ mới. Dữ liệu mẫu xuất hiện ở lần đọc đầu. Giao diện nằm trong `app/page.tsx`, quy tắc đội và quỹ trong `lib/service.ts`, thuật toán chia đội trong `lib/club.ts`. API lưu đội theo phiên bản để phát hiện thao tác đồng thời. Tải danh sách tỉnh thành từ [Province Open API v2](https://provinces.open-api.vn/api/v2/p/) rồi dùng danh sách tích hợp khi không kết nối được. Ảnh đội và chân dung mẫu là ảnh minh họa.

## GitHub Pages

`npm run build:pages` tạo bản giao diện tĩnh ở `outputs/pages/`. Nhánh `gh-pages` chứa các file của thư mục này ở thư mục gốc, bao gồm `.nojekyll`. Cấu hình xuất bản của repo dùng **Settings → Pages → Deploy from a branch → gh-pages → /(root)**. Nhánh `main` lưu đầy đủ mã nguồn ứng dụng, API, migration, bộ kiểm thử và tài nguyên.

Giao diện dùng chung mã React với bản chạy trên Worker. API và ảnh người dùng kết nối đến máy chủ ở `lib/web.ts`. Đồng bộ địa chỉ nguồn và thư mục triển khai ở đó với `scripts/build-pages.mjs` khi đổi repo hoặc tên miền. Dữ liệu D1, ảnh tải lên, thư mục phụ thuộc và thông tin đăng nhập không nằm trong Git.

## Giới hạn bản thử

Không cần tài khoản ChatGPT. Nên dùng thông tin mẫu khi thử. Quyền truy cập hiện gắn với trình duyệt theo tên miền. Hãy giữ nguyên trình duyệt và địa chỉ đã dùng khi tạo hoặc gia nhập đội. Đổi trình duyệt hoặc xóa dữ liệu trang có thể khiến bạn mất quyền quản lý. Chức năng đổi vai chỉ áp dụng cho bản FC Ban Mai do chính trình duyệt đó sở hữu. Google chưa được tích hợp. Phần quỹ dùng để ghi sổ, chưa có thanh toán ngân hàng.

Thông báo trong ứng dụng cập nhật khi mở trang. Thông báo hệ thống cần người dùng cấp quyền và ứng dụng đang chạy. PWA có trang báo mất mạng, dữ liệu và thao tác cần kết nối. Trước khi mở rộng cho nhiều đội, cần định danh tài khoản trên máy chủ, tắt đổi vai demo, tách bản ghi theo từng nghiệp vụ và thiết lập dịch vụ Web Push.
