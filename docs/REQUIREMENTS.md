# Yêu cầu web tốt nghiệp

## 1. Mục tiêu

- Mỗi khách nhận một link riêng và thấy thiệp có tên mình.
- Danh sách khách được giấu kín, khách không biết còn ai được mời.
- Khách xác nhận tham dự và gửi lời chúc được cho Trinh.
- Web kể lại hành trình đại học của Trinh.
- Cảm giác chung: trưởng thành, chỉn chu, có tính nghệ thuật. Không trẻ con.

Phần lớn khách mở link bằng điện thoại, trong Zalo hoặc Messenger. Ưu tiên điện thoại.

## 2. Thiết kế đã chốt

| File | Dùng để |
|---|---|
| `design/envelope-demo.html` | Bản mẫu chạy được: phong bì, chuyển động mở và đóng |
| `design/poster.html` | Poster khổ chuẩn 1080 × 1920 |
| `design/1-…png`, `2-…png`, `3-…png`, `poster.png` | Ảnh chụp để so sánh |
| `design/assets/` | Nơ, logo trường, giấy màu nước, nền vải, sao kim tuyến |
| `design/fonts/`, `design/fonts.css` | Font, đã có đủ dấu tiếng Việt |

Mở `design/envelope-demo.html` bằng trình duyệt và bấm thử trước khi code. Phần script trong đó là bản chuyển đổi từ công cụ thiết kế: giữ hình ảnh và nhịp chuyển động, viết lại code cho gọn.

**Màu**

| Màu | Mã | Dùng cho |
|---|---|---|
| Xanh áo cử nhân | `#1841C2` | Tiêu đề khung, bóng khối, liên kết |
| Xanh navy | `#0B1A5C` | Chữ chính, viền |
| Vàng | `#FFD21F` | Bảng tên khách, sao |
| Vàng nhạt | `#FFE08A` | Chữ "Tuyết Trinh" |
| Vàng kim | `#C99A2E` | Viền nút, chi tiết phong bì |
| Nền nhạt | `#EEF2FC` | Nền trang |

**Font**

- **Anton**: tiêu đề và tên khách trên poster.
- **Great Vibes**: "Tuyết Trinh" trên poster và tên khách trên phong bì.
- **Be Vietnam Pro**: toàn bộ chữ còn lại.

Dùng font trong `design/fonts/`, không tải từ Google Fonts.

## 3. Nội dung trang, theo thứ tự

### 3.1 Phong bì

- Ghi "Thương gửi" và tên khách. Dòng gợi ý: "Chạm vào nơ để mở".
- Chạm vào thì nắp mở, **chính tấm poster** trượt ra rồi phóng to vừa màn hình, phong bì lùi xuống. Không hiện một tấm thiệp khác.
- Poster hiện xong thì có nút "Đóng thư" và gợi ý cuộn xuống xem tiếp.
- Trước khi mở phong bì, trang chưa cuộn được xuống phần dưới.
- Máy bật chế độ giảm chuyển động thì mở thẳng ra poster.
- Phải mở được bằng bàn phím.

### 3.2 Poster

- Tên khách nằm trong bảng vàng. Chữ là HTML thật, không phải ảnh.
- Tên dài thì tự thu nhỏ để vừa một dòng, không tràn. Thử với "Anh" và "Gia đình cô Nguyễn Thị Phương Thảo".
- 7 ảnh lấy từ `photos/poster-1` đến `poster-6` và `poster-main` (PNG đã tách nền). 6 ảnh phụ có lớp phủ xanh và chấm bi như bản mẫu, ảnh chính giữ màu gốc và có viền trắng theo dáng người. Chưa có ảnh thì giữ ô màu nhạt, bỏ chữ "Ảnh 1".
- Thời gian, địa điểm, liên hệ, chỗ gửi xe lấy từ dữ liệu, không viết cứng.

### 3.3 Lời nhắn riêng

- Hiện lời nhắn riêng của khách. Nếu để trống thì dùng lời nhắn chung của nhóm (mục 5).

### 3.4 Hành trình đại học

- Các mốc theo thời gian, lấy từ `content/journey.json`: thời gian, tiêu đề, vài câu kể, ảnh.
- Hiện dần nhẹ nhàng khi cuộn tới. Nội dung vẫn phải đọc được nếu hiệu ứng không chạy.
- Phong cách nối tiếp poster: ảnh viền trắng nghiêng nhẹ, nền giấy nhạt, sao vàng dùng ít.

### 3.5 Đường đi và gửi xe

- Địa điểm kèm nút mở Google Maps. Danh sách bãi xe, mỗi nơi có nút chỉ đường riêng. Hiện đủ mọi chỗ trong `guiXe` kèm `chiTiet`; chỗ có `trenPoster: false` thì chỉ hiện ở đây, không hiện trên poster.
- Nút gọi điện cho người liên hệ (`tel:`).
- Nút thêm vào lịch (file `.ics`, múi giờ Asia/Ho_Chi_Minh).

### 3.6 Xác nhận tham dự

- Ba lựa chọn: "Mình sẽ đến", "Chưa chắc", "Mình không đến được".
- Chọn đến thì hỏi số người, từ 1 tới số tối đa của thiệp đó. Tối đa là 1 thì không hỏi.
- Gửi xong vẫn sửa lại được. Mở lại link thì thấy câu trả lời cũ.

### 3.7 Lời chúc

- Một ô nhập, tối đa 500 ký tự, có đếm ký tự. Sửa lại được sau khi gửi.
- **Lời chúc chỉ Trinh đọc được**, vì hiện công khai sẽ làm lộ tên khách khác. Ghi rõ điều này cạnh ô nhập.

### 3.8 Lời cảm ơn cuối trang

### Cách xưng hô

Mọi câu nói với khách dùng đúng `goi` (gọi khách) và `xung` (Trinh xưng) của khách đó, kể cả nút bấm và thông báo. Ví dụ với cô giáo là "Cô sẽ đến", không phải "Mình sẽ đến".

### Mở web không có mã, hoặc mã sai

- Hiện phong bì không tên và câu "Bạn mở giúp Trinh đúng link trong tin nhắn nha".
- Không hiện ngày giờ, địa điểm, số điện thoại. Không nói mã sai hay mã không tồn tại.

## 4. Dữ liệu và bảo mật

Link thiệp: `https://teaching2504.github.io/graduation/?m=<mã 12 ký tự>`. Giữ đúng dạng này vì Google Sheet của Trinh đã tạo sẵn link theo dạng đó.

### Firestore

`guests/{mã}`, mã thiệp chính là ID của document:

| Trường | Kiểu | Ghi chú |
|---|---|---|
| `ten` | string | Tên hiện trên thiệp |
| `goi`, `xung` | string | Cách xưng hô |
| `loiNhan` | string | Đã ghép sẵn, có thể là lời riêng hoặc lời chung |
| `toiDa` | number | Số người tối đa, mặc định 1 |
| `suKien` | map | Ngày giờ, địa điểm, liên hệ, gửi xe, chép từ `private/su-kien.json` |

`suKien` được chép vào từng thiệp để chỉ người có mã mới đọc được, và số điện thoại không nằm trong repo. Khi đổi giờ hay địa điểm thì chạy lại script nhập.

`guests/{mã}/replies/thamDu`: `traLoi` (`co`, `chuaChac`, `khong`), `soNguoi`, `capNhat`.

`guests/{mã}/replies/loiChuc`: `noiDung`, `capNhat`.

### Security Rules (bản nháp, phải kiểm thử bằng Firebase Emulator trước khi dùng)

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    function isAdmin() {
      return request.auth != null && request.auth.uid == 'UID_CUA_TRINH';
    }
    function guest(code) {
      return get(/databases/$(database)/documents/guests/$(code)).data;
    }

    match /guests/{code} {
      allow get: if true;
      allow list: if isAdmin();
      allow write: if false;

      match /replies/thamDu {
        allow get: if true;
        allow create, update: if exists(/databases/$(database)/documents/guests/$(code))
          && request.resource.data.keys().hasOnly(['traLoi', 'soNguoi', 'capNhat'])
          && request.resource.data.keys().hasAll(['traLoi', 'soNguoi', 'capNhat'])
          && request.resource.data.traLoi in ['co', 'chuaChac', 'khong']
          && request.resource.data.soNguoi is int
          && request.resource.data.soNguoi >= 0
          && request.resource.data.soNguoi <= guest(code).toiDa
          && request.resource.data.capNhat == request.time;
      }
      match /replies/loiChuc {
        allow get: if true;
        allow create, update: if exists(/databases/$(database)/documents/guests/$(code))
          && request.resource.data.keys().hasOnly(['noiDung', 'capNhat'])
          && request.resource.data.keys().hasAll(['noiDung', 'capNhat'])
          && request.resource.data.noiDung is string
          && request.resource.data.noiDung.size() > 0
          && request.resource.data.noiDung.size() <= 500
          && request.resource.data.capNhat == request.time;
      }
    }

    match /{path=**}/replies/{id} {
      allow read: if isAdmin();
    }
  }
}
```

Các trường hợp phải thử:

- Khách không đăng nhập đọc được đúng thiệp của mình khi có mã.
- Khách không liệt kê được `guests`, không truy vấn được collection group `replies`.
- Khách không sửa được `ten`, `toiDa` hay bất cứ trường nào của thiệp.
- Không ghi được câu trả lời cho mã không tồn tại, số người vượt `toiDa`, lời chúc dài quá 500, hay trường lạ.
- Tài khoản Google khác tài khoản Trinh không đọc được gì trong trang quản lý.

### Những điều cần nói thật với Trinh

- Ai có link thì xem được thiệp đó. Mã chỉ khó đoán, không phải mật khẩu.
- Ảnh và phần hành trình nằm trong repo công khai, người ngoài vẫn có thể tìm thấy. Ảnh nào riêng tư thì không đưa lên.

### Khác

- Thêm `<meta name="robots" content="noindex, nofollow">` và `<meta name="referrer" content="no-referrer">`.
- Ảnh xem trước khi gửi link qua Zalo, Messenger: dùng phong bì không tên, tiêu đề "Trinh có thư mời gửi bạn". Không có tên khách.
- Cấu hình web của Firebase (`apiKey`...) để công khai được. Khóa service account thì tuyệt đối không.

## 5. Nhập khách từ Google Sheet

Trinh quản lý khách trong Google Sheet riêng. Trinh tải tab **Khach moi** thành CSV, lưu vào `private/khach-moi.csv`.

Dòng 1 là tiêu đề cột, dòng 2 là ví dụ có STT là `VD` và phải bỏ qua:

`STT`, `Tên hiện trên thiệp *`, `Gọi khách là *`, `Bạn xưng là *`, `Nhóm *`, `Lời nhắn riêng`, `Số người tối đa`, `Mã thiệp (tự có)`, `Link thiệp (tự có)`, `Đã gửi link`, `Tham dự`, `Ghi chú cho bạn`

Viết `scripts/import-guests.mjs` (Node, firebase-admin, khóa ở `private/service-account.json`):

- Bỏ qua dòng chưa có tên. Sheet có sẵn 150 mã, nhiều dòng còn trống.
- Dòng có tên nhưng thiếu cột bắt buộc: báo rõ số dòng và dừng, chưa ghi gì.
- Báo lỗi nếu mã trùng hoặc không đúng 12 ký tự.
- "Số người tối đa" trống thì tính là 1.
- Không đưa cột "Ghi chú cho bạn" lên Firestore.
- Mặc định chỉ in ra những gì sẽ thay đổi. Thêm `--ghi` mới ghi thật.
- Chạy lại nhiều lần được, không đụng tới câu trả lời và lời chúc đã có. Khách bị xóa khỏi sheet thì liệt kê ra để Trinh quyết định, không tự xóa.

Lời nhắn chung theo nhóm nằm ở `content/group-messages.json`. Thay `{ten}`, `{goi}`, `{xung}` và viết hoa chữ đầu câu.

## 6. Trang quản lý `admin.html`

- Đăng nhập Google, chỉ tài khoản của Trinh vào được.
- Tổng số: sẽ đến, chưa chắc, không đến, chưa trả lời, tổng số người.
- Bảng khách kèm câu trả lời, tìm theo tên. Danh sách lời chúc, mới nhất trước.
- Nút tải CSV.
- Không có liên kết nào từ trang khách dẫn tới trang này.

## 7. Chất lượng

- Lần mở đầu trên 4G thấy phong bì trong khoảng 3 giây. Nén ảnh sang WebP, ảnh dưới màn hình đầu thì tải sau. `bow2.png` nặng 700 KB, cần nén.
- Mất mạng khi gửi: giữ lại chữ khách đã nhập, báo lỗi dễ hiểu, có nút thử lại.
- Tương phản chữ đủ đọc, nút cao ít nhất 44 px, có chữ thay thế cho ảnh.
- Chạy được trên Safari iPhone, Chrome Android, trình duyệt trong Zalo và Messenger.

## 8. Các giai đoạn

1. **Phong bì và poster** với khách mẫu. Xong khi chụp màn hình khớp ảnh trong `design/`, mở và đóng được nhiều lần.
2. **Các phần còn lại của trang**, dùng nội dung trong `content/`. Xong khi xem ổn ở 3 kích thước màn hình.
3. **Firebase**: rules, script nhập, đọc thiệp theo mã, tham dự, lời chúc. Xong khi mọi trường hợp ở mục 4 được thử bằng emulator.
4. **Trang quản lý.**
5. **Đưa lên GitHub Pages.** Thêm tên miền `github.io` vào Authorized domains của Firebase Auth. Thử với 2 khách giả trên điện thoại thật, xóa khách giả, rồi mới nhập khách thật.
6. **Kiểm tra lần cuối**: rà toàn bộ lịch sử git xem có lọt tên khách, mã, số điện thoại hay khóa không.

## 9. Cần Trinh cung cấp

- Ngày giờ chính thức và số điện thoại thật. Thông tin trong `design/` là mẫu.
- 7 ảnh cho poster.
- Nội dung hành trình trong `content/journey.json`.
- Xác nhận hình nơ được phép dùng. Hình giống ảnh xem trước của một trang bán ảnh.

## 10. Thay đổi Trinh đã chốt (29/12/2026)

Phần này được ưu tiên hơn các mục phía trên nếu có chỗ khác nhau.

- **Nền**: vàng gold, sang và gọn, thay cho nền vải xám trong `design/`. Ảnh xếp theo bố cục cố định: ảnh tập thể mờ phủ kín phía sau; trái là nhóm bạn cắt nền, chân dung cắt dán và hai khung ảnh; phải là chữ đặt thẳng trên mảng nâu trầm mờ, không có tờ giấy (thông tin từ `content/graduation.json`: "Lễ tốt nghiệp" và niên khóa màu trắng bằng Archivo, tên màu vàng nắng bằng Great Vibes chếch lên, ngành và trường màu trắng nép dưới bên phải bằng Bricolage Grotesque), hàng ba ảnh và nhóm bạn cắt nền; một dải phim trắng lớn ở chân màn hình và một dải nhỏ hơn luồn phía sau. Không rải ảnh hay nét vẽ lộn xộn, không tia sáng. Font: Be Vietnam Pro đi với chữ viết tay Great Vibes, không dùng chữ có chân. Phong bì và poster giữ nguyên thiết kế.
- **Trang thiệp trên điện thoại**: ảnh ghép (chân dung, hai nhóm bạn, năm khung ảnh) nằm ngay dưới phong bì, kéo xuống để xem; chân dung ló lên ở cuối màn hình đầu. Mở thư thì phần này ẩn đi.
- **Nền các trang Hành trình, Tham dự, Lời chúc**: giấy kem pastel loang nhẹ, mảng cong vàng mơ nhạt, ảnh Trinh cắt nền và vài đồ vật bay (mũ, hoa hướng dương, bằng). Trang Thiệp mời giữ nền vàng gold.
- **Các trang**: Thiệp mời, Hành trình ("Thanh xuân ở Mở"), Tham dự, Lời chúc ("Góc thương gửi"). **Không cần mã vẫn xem được**, trừ việc trả lời tham dự.
- **Album**: cuối trang Hành trình có album ảnh của Trinh, hiện 24 ảnh trước, bấm để xem thêm và bấm vào ảnh để phóng to.
- **Khách không đến được** thì trang Tham dự mời họ gửi lời chúc và dẫn sang trang Lời chúc.
- **Thiệp mời mọi người**: chưa có mã thì phong bì ghi "Mọi người" và mở ra thiệp chung lấy từ `content/general-invitation.json`, có ngày giờ và địa điểm nhưng không có số điện thoại (thay cho mục "Mở web không có mã"). Không hiện tên hay thiệp riêng của bất kỳ khách nào.
- **Nhập mã**: ô nhập mã nằm dưới phong bì chung, nhập đúng thì thư ghi tên khách. Link `?m=` vẫn mở thẳng thiệp riêng. Lời chúc thì không cần mã, chỉ cần để lại tên.
- **Lời chúc hiện cho mọi người vào web** (thay cho mục 3.7). Người gửi tự ghi tên (có mã thì được để trống) và chọn "Hiện cho mọi người cùng đọc" hoặc "Chỉ Tuyết Trinh đọc". Không tự lấy tên trong danh sách khách để hiện lên tường. Khách chọn một trong 6 màu giấy pastel (hồng, xanh dương, vàng, xanh lá, tím, cam đào), bấm vào thì lật ra mặt sau là hình, bấm nữa thì lật lại. Khách chèn được một hình; không có thì mặt sau là ảnh trong album của Trinh.
- **Khi làm Firestore**: lời chúc công khai phải nằm ở collection riêng với ID ngẫu nhiên. Tuyệt đối không dùng mã thiệp làm ID hay để mã trong dữ liệu, vì khách đọc được danh sách này sẽ mở được thiệp của người khác. Cần cách để Trinh ẩn lời chúc không phù hợp. Hình khách gửi đã thu nhỏ dưới 300 KB dạng data URL nên lưu thẳng trong document, không cần Firebase Storage; hình phải được Trinh duyệt rồi mới hiện công khai. Vì ai cũng gửi được, rules phải giới hạn độ dài, kiểu dữ liệu, và chống gửi hàng loạt.
- **Ảnh mẫu** trong `photos/samples/` và chỗ `[CẦN ĐIỀN]` chỉ hiện khi chạy trên máy, không hiện trên web thật.
- **Poster**: sáu ảnh phụ giữ màu gốc, bỏ lớp phủ xanh và chấm bi (thay cho mục 3). Có nút "Tải thư" xuất poster thành hình JPG 1080 × 1920 theo đúng tên khách, vẽ ngay trên máy khách (`js/download-letter.js`).
- **Xưng hô**: chữ khách nhìn thấy luôn ghi đủ "Tuyết Trinh", không ghi tắt "Trinh". Thiệp riêng vẫn xưng theo cột xưng của từng khách (mình, con, em).
