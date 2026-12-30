# IN4203 - Kiểm tra thực hành - Đề số 01

## Thông tin sinh viên

- **Họ và tên:** Huỳnh Quốc Lợi
- **Lớp:** ĐHCNTT24E-IT
- **MSSV:** `0024419432`
- **GitHub:** https://github.com/loicd217/IN4203-KT-0024419432.git

---

## Phần 1 – Chức năng bắt buộc (8/8 hoàn thành)

| TT  | Chức năng                                                                  | Kết quả | File thực hiện                                                                          |
| --- | -------------------------------------------------------------------------- | ------- | --------------------------------------------------------------------------------------- |
| 1   | Mở ứng dụng, tiêu đề `"Homestay - 0024419432"`                             | xong    | `App.tsx`, `theme.ts`                                                                   |
| 2   | Thẻ homestay (props, chữ cái đầu, tên, khu vực, giá `"350.000 đ"`)         | xong    | `components/HomestayCard.tsx`, `utils/homestayImages.ts`                                |
| 3   | Danh sách 6 homestay (`fetchHomestays()`, `ActivityIndicator`, `FlatList`) | xong    | `screens/HomeScreen.tsx`                                                                |
| 4   | Tìm kiếm theo tên (không phân biệt hoa/thường, `"Không tìm thấy"`)         | xong    | `screens/HomeScreen.tsx`                                                                |
| 5   | Chi tiết (tên, giá, mô tả, khoảng cách `distanceKm()` làm tròn 1 chữ số)   | xong    | `screens/DetailScreen.tsx`                                                              |
| 6   | Đặt phòng (Họ tên, SĐT 10 số bắt đầu bằng `0`, `Switch` ăn sáng, báo lỗi)  | xong    | `screens/BookingScreen.tsx`                                                             |
| 7   | `Modal` xác nhận (`Huỷ` giữ dữ liệu, `Đồng ý` báo thành công về `Home`)    | xong    | `screens/BookingScreen.tsx`                                                             |
| 8   | Cử chỉ `onLongPress` bật/tắt yêu thích (hiện/ẩn trái tim đỏ)               | xong    | `components/HomestayCard.tsx`, `screens/HomeScreen.tsx`, `context/FavoritesContext.tsx` |

---

## Phần 2 – Nâng cao (Ý tưởng của em)

- **Tên chức năng:**
  1. Lọc & sắp xếp nhanh dạng chip (`Tất cả`, `Yêu thích`, `Giá tăng dần`, `Gần trường nhất`) trên bố cục lưới 2 cột.
  2. Chọn ngày & giờ nhận/trả phòng bằng **Bottom Sheet** kèm tự động tính tổng tiền.
  3. **Lịch sử đặt phòng** (`HistoryScreen`) & chức năng **Huỷ phòng** (giữ lại lịch sử trạng thái).
  4. Hiệu ứng chuyển động mượt với **`Animated`** (`useNativeDriver: true`).
- **Giúp ai / giải quyết vấn đề gì:**
  - Giúp sinh viên nhanh chóng tìm homestay đúng nhu cầu (yêu thích, rẻ nhất, gần trường nhất) trên giao diện lưới gọn dễ quan sát.
  - Giúp người đặt chọn rõ ngày/giờ nhận–trả phòng (không cần cài thư viện lịch), biết trước tổng tiền theo số đêm và tuỳ chọn ăn sáng (`+50.000 đ`).
  - Giúp theo dõi lại các đơn đã đặt, huỷ phòng khi đổi kế hoạch mà vẫn lưu vết trạng thái (`Đã xác nhận` / `Đã huỷ`).
  - Giúp thao tác chạm/giữ và chuyển màn hình sinh động, rõ phản hồi.
- **Dùng kiến thức bài nào:**
  - **Props & State:** truyền dữ liệu cho `HomestayCard`, quản lý form, bộ lọc, số đêm, giờ nhận/trả bằng `useState` và tối ưu tính toán bằng `useMemo`.
  - **Danh sách & Bố cục:** `FlatList` (`numColumns={2}`), `ScrollView` cuộn ngang cho chip lọc và chọn ngày.
  - **Navigation:** `@react-navigation/native-stack` (4 màn hình `Home` → `Detail` → `Booking` và `History`), `useLayoutEffect` gắn nút vàng `Lịch sử (X)` trên header, `animation: 'slide_from_right'`.
  - **Context API:** `FavoritesContext` (đồng bộ tim yêu thích giữa `Home` và `Detail`) và `BookingContext` (`addBooking`, `cancelBooking`).
  - **Modal & Alert:** Bottom Sheet chọn ngày/giờ (`animationType="slide"`), `Modal` xác nhận đặt phòng và `Alert.alert` xác nhận huỷ phòng.
  - **Animated:** `spring` (thu nhỏ thẻ khi chạm), `sequence` (nhịp nảy trái tim), `parallel` + `timing` (fade-in/slide-up nối tiếp theo `index`).
  - **JavaScript:** `.filter()`, `.sort()`, đối tượng `Date`, regex kiểm tra SĐT và tái sử dụng `distanceKm()` từ `utils/distance.ts`.
- **Cách dùng thử:**
  1. **Danh sách, lọc & yêu thích:** Mở `HomeScreen` → xem lưới 2 cột (fade-in lần lượt) → chạm thử các chip `Tất cả`, `Yêu thích`, `Giá tăng dần`, `Gần trường nhất` → nhấn giữ thẻ (hoặc nút tim ở `DetailScreen`) để bật/tắt yêu thích.
  2. **Chi tiết:** Chạm vào 1 thẻ → xem ảnh Hero tràn viền, badge khoảng cách vàng `Cách trường X.X km`, giá thuê và mô tả → bấm **`ĐẶT PHÒNG`**.
  3. **Bottom Sheet & đặt phòng:** Nhập Họ tên, SĐT hợp lệ → chạm dòng `Nhận phòng` hoặc `Trả phòng` để mở Bottom Sheet chọn ngày (10 ngày tới) và giờ (`06:00`–`22:00` hoặc chỉnh lẻ `- / +`), bấm **`Xong`** → chỉnh nhanh số đêm `- / +` và bật/tắt `Có ăn sáng (+50.000 đ)` → bấm **`Xác nhận đặt phòng`** → bấm **`Đồng ý`** ở Modal.
  4. **Lịch sử & huỷ phòng:** Quay về `HomeScreen` → bấm nút vàng **`Lịch sử (X)`** trên header → xem đơn vừa đặt (badge xanh `Đã xác nhận`) → bấm **`Huỷ phòng`** → chọn **`Đồng ý huỷ`** để chuyển sang badge đỏ `Đã huỷ`.

---

## Minh chứng

Danh sách 5 ảnh chụp màn hình trong thư mục `MinhChung/`:

- [`MinhChung/giao-dien-chinh.jpg`](MinhChung/giao-dien-chinh.jpg) — Màn hình danh sách lưới 2 cột, tìm kiếm & chip lọc (`HomeScreen`)
- [`MinhChung/chi-tiet-phong.jpg`](MinhChung/chi-tiet-phong.jpg) — Màn hình chi tiết homestay (`DetailScreen`)
- [`MinhChung/dien-thong-tin-dat-phong.jpg`](MinhChung/dien-thong-tin-dat-phong.jpg) — Màn hình điền thông tin đặt phòng & chọn ngày/giờ (`BookingScreen`)
- [`MinhChung/xác-nhan-dat-phong.jpg`](MinhChung/xác-nhan-dat-phong.jpg) — Modal xác nhận đặt phòng (`BookingScreen`)
- [`MinhChung/huy-phong.jpg`](MinhChung/huy-phong.jpg) — Màn hình lịch sử & huỷ phòng (`HistoryScreen`)
