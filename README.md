# AI Pantry UI

Bản source này là một prototype giao diện **offline-first** cho AI Pantry, được làm lại theo hướng:

- phân trang và flow sử dụng rõ ràng hơn
- các nút bấm chính đều có logic local thật
- giao diện mobile-first, hiện đại, dễ dùng
- **chỉ riêng trang AI** là online-only

## Các trang hiện có

- `/` Dashboard tổng quan
- `/inventory` Kho thực phẩm có tìm kiếm, lọc, sắp xếp, phân trang
- `/inventory/[id]` Trang chi tiết từng món
- `/inventory/[id]/edit` Trang chỉnh sửa từng món
- `/add` Trang thêm mới bằng form riêng
- `/alerts` Trang cảnh báo món quá hạn / sắp hết hạn
- `/recipes` Trang món ăn offline, có lọc và xem cách nấu chi tiết
- `/ai` Khu AI demo online-only
- `/settings` Backup/import/reset demo và sơ đồ cấu trúc app

## Logic đã có sẵn

### Offline core

- thêm mới thực phẩm
- sửa thực phẩm
- xoá thực phẩm
- dùng bớt 1 đơn vị
- nhân bản một món
- dời hạn dùng thêm vài ngày
- lưu món ăn yêu thích
- export backup JSON
- import backup JSON
- nạp lại dữ liệu demo
- xoá toàn bộ dữ liệu local

### Online-only AI demo

- chọn mode AI
- chọn file ảnh / hoá đơn demo
- xem payload mẫu
- copy payload
- chạy phản hồi AI demo
- đẩy kết quả nhận diện về lại kho offline

## Công nghệ

- Next.js App Router
- React
- Tailwind CSS v4
- lucide-react icons
- localStorage cho bản offline prototype

## Cách chạy

```bash
npm install
npm run dev
```

Mở trình duyệt tại:

```bash
http://localhost:3000
```

## Gợi ý nâng cấp tiếp theo

- thay localStorage bằng IndexedDB để dùng offline mạnh hơn
- thêm Zustand hoặc TanStack Query nếu muốn quản lý state/network tốt hơn
- nối API thật cho `/ai`
- thêm auth và sync cloud cho nhiều thiết bị
- thêm unit test cho các helper và provider

## Lưu ý

Trong môi trường tạo source này, mình đã dựng lại source theo cấu trúc nhất quán và kiểm tra filesystem của project. Tuy nhiên mình chưa xác nhận build Next thực tế bằng `npm build` vì môi trường hiện chưa cài dependency của project.
