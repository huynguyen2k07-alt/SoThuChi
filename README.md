# Sổ Thu Chi Cá Nhân (Java Swing)

Đồ án môn **Lập trình hướng đối tượng**: ứng dụng ghi lại các khoản thu và chi, tự tính số dư, tìm kiếm, lọc theo tháng và vẽ biểu đồ chi tiêu theo danh mục.

## Chức năng

- Thêm, sửa, xóa giao dịch (xóa có hỏi xác nhận).
- Bấm vào một dòng trong bảng thì dữ liệu hiện lên form để sửa.
- Ba thẻ tổng quan: **Tổng thu**, **Tổng chi**, **Số dư** (số dư âm sẽ chuyển sang màu cam).
- Tìm theo mô tả hoặc danh mục, lọc theo loại (Thu/Chi) và theo tháng.
- Trang **Thống kê**: biểu đồ cột cho biết tiền chi vào danh mục nào nhiều nhất.
- Kiểm tra dữ liệu nhập: số tiền phải là số lớn hơn 0, ngày phải đúng dạng `ngày/tháng/năm`.
- Tự lưu vào file `data/sothuchi.csv` sau mỗi thao tác. Lần chạy đầu tiên app tạo sẵn 12 giao dịch mẫu.

## Cách chạy

Cần **JDK 8 trở lên** (khuyên dùng JDK 17 hoặc 21).

**Trong VS Code**
1. Cài extension **Extension Pack for Java** (của Microsoft).
2. `File → Open Folder…` rồi chọn thư mục `SoThuChi`.
3. Mở `src/sothuchi/Main.java` và bấm **Run** phía trên hàm `main`, hoặc nhấn **F5**.

**Bằng Terminal**
- Linux / macOS: `./run.sh`
- Windows: bấm đúp vào `run.bat`

Muốn quay về dữ liệu mẫu ban đầu thì xóa file `data/sothuchi.csv` rồi chạy lại.

## Tải về và dùng ngay (máy tính và điện thoại)

Vào trang **[Releases](https://github.com/huynguyen2k07-alt/SoThuChi/releases/latest)** và tải file hợp với máy của bạn. Không cần cài Java hay công cụ gì thêm.

| Máy | File | Cách dùng |
|---|---|---|
| **Windows** | `SoThuChi-1.0.0.exe` | Bấm đúp để cài, rồi mở **SoThuChi** ở menu Start hoặc màn hình nền. Nếu hiện *"Windows đã bảo vệ máy tính của bạn"* thì bấm **Thông tin bổ sung → Vẫn chạy** (app chưa mua chữ ký số). |
| Windows, không muốn cài | `SoThuChi-1.0.0-windows-portable.zip` | Giải nén, mở `SoThuChi\SoThuChi.exe`. |
| **Android** | `SoThuChi-1.0.0.apk` | Tải trên điện thoại rồi mở file. Khi được hỏi thì cho phép *Cài ứng dụng không rõ nguồn gốc*. |
| **iPhone** / máy bất kỳ | Bản web | Mở **https://huynguyen2k07-alt.github.io/SoThuChi/** bằng Safari → nút Chia sẻ → **Thêm vào MH chính**. Sau lần mở đầu, không có mạng vẫn dùng được. |
| Ubuntu / Debian | `sothuchi_1.0.0_amd64.deb` | `sudo apt install ./sothuchi_1.0.0_amd64.deb`, rồi tìm **SoThuChi** trong menu ứng dụng. |
| Linux khác | `SoThuChi-1.0.0-linux.tar.gz` | Giải nén, chạy `SoThuChi/bin/SoThuChi`. |
| Máy đã có Java 11+ | `SoThuChi.jar` | Bấm đúp, hoặc `java -jar SoThuChi.jar`. |

Bản máy tính là app Java Swing trong `src/`. Bản điện thoại và bản web dùng chung thư mục `web/` (HTML, CSS, JavaScript, cùng màu sắc và chức năng với bản Java); bản Android chỉ là bản web được bọc thành app bằng [Capacitor](https://capacitorjs.com/).

**Dữ liệu lưu riêng trên từng máy:**
- Bản máy tính lưu ở `~/.sothuchi/sothuchi.csv` trong thư mục người dùng (thư mục cài app thường không cho ghi). Khi chạy từ mã nguồn thì vẫn dùng `data/sothuchi.csv`.
- Điện thoại và bản web lưu trong bộ nhớ của app hoặc trình duyệt. Gỡ app Android hay xóa dữ liệu trình duyệt là mất dữ liệu.

### Ra bản mới

Đẩy một tag tên dạng `v<số phiên bản>` lên GitHub:

```bash
git tag v1.0.1 && git push origin v1.0.1
```

Workflow [`.github/workflows/phat-hanh.yml`](.github/workflows/phat-hanh.yml) sẽ tự build trên máy của GitHub (Windows, Ubuntu), đăng tất cả file lên Releases và cập nhật bản web. Theo dõi ở tab **Actions** của repo.

File `mobile/debug.keystore` là khóa ký APK dùng chung cho mọi bản build, nhờ đó bản mới cài đè lên bản cũ mà không mất dữ liệu. Đây là khóa debug (mật khẩu `android`), chỉ phù hợp cho đồ án; muốn đưa lên CH Play thì phải tạo khóa riêng và giữ bí mật.

### Cài lên máy này (Ubuntu, không cần mật khẩu)

`./cai-dat.sh` đóng gói lại từ mã nguồn rồi cài app vào menu ứng dụng và màn hình nền. Sửa code xong chạy lại lệnh này là app được cập nhật. Gỡ app: `./cai-dat.sh go` (dữ liệu vẫn giữ ở `~/.sothuchi`).

### Tự đóng gói

Cần JDK 17 trở lên (có lệnh `jpackage`).

- **Linux:** `./dong-goi.sh` → tạo `dist/SoThuChi.jar`, `dist/sothuchi_1.0.0_amd64.deb` và thư mục app chạy ngay `dist/SoThuChi/bin/SoThuChi`.
- **Windows:** bấm đúp `dong-goi.bat` → tạo `dist\SoThuChi.jar` và `dist\SoThuChi\SoThuChi.exe` (đã kèm Java). Muốn có bộ cài `.exe` thì cài thêm [WiX Toolset](https://wixtoolset.org/).

`jpackage` chỉ tạo được gói cho hệ điều hành đang chạy: muốn có bản Windows thì phải chạy `dong-goi.bat` trên máy Windows (hoặc để GitHub Actions build như ở trên).

- **Bản web:** mở thẳng `web/index.html` trong trình duyệt, hoặc `python3 -m http.server -d web` rồi vào http://localhost:8000.
- **Android:** cần Node.js 20+, JDK 21 và Android SDK, rồi chạy `sh mobile/build-apk.sh` → `dist/SoThuChi-1.0.0.apk`. Biểu tượng app được vẽ bằng `python3 mobile/tao-hinh.py`.

## Cấu trúc thư mục

```
src/sothuchi/
├── Main.java                 Điểm bắt đầu: đọc dữ liệu rồi mở cửa sổ
├── model/                    DỮ LIỆU  (phần OOP chính)
│   ├── GiaoDich.java         Lớp trừu tượng (abstract) cho 1 giao dịch
│   ├── KhoanThu.java         extends GiaoDich
│   └── KhoanChi.java         extends GiaoDich
├── data/                     LƯU TRỮ
│   ├── LuuTru.java           Interface: luu() và doc()
│   └── FileLuuTru.java       implements LuuTru, lưu ra file CSV
├── service/                  XỬ LÝ NGHIỆP VỤ
│   └── QuanLyThuChi.java     Thêm/sửa/xóa, lọc, tính tổng, thống kê
├── util/
│   └── DinhDang.java         Định dạng tiền "1.500.000 đ", đọc ngày, đọc số tiền
└── view/                     GIAO DIỆN
    ├── ManHinhChinh.java     Cửa sổ chính (extends JFrame)
    ├── KhungChao.java        Dải chào màu xanh ở trên cùng
    ├── TheTongQuan.java      Thẻ Tổng thu/chi/số dư (extends KhungBo)
    ├── BieuDoPanel.java      Biểu đồ tự vẽ (extends JPanel)
    └── thanhphan/            Các "viên gạch" giao diện tự vẽ cho đẹp, KHÔNG chứa logic
        ├── BangMau.java      Bảng màu + font dùng chung
        ├── HieuUng.java      Công cụ tạo chuyển động (dùng javax.swing.Timer)
        ├── KhungBo.java      JPanel bo góc có bóng mờ
        ├── NutBo.java        Nút bo tròn, rê chuột vào đổi màu mượt
        ├── NutChon.java      Nút công tắc (Khoản chi | Khoản thu, Danh sách | Thống kê)
        ├── ONhap.java        Ô nhập bo tròn có chữ gợi ý mờ
        ├── VienBo.java       Viền bo tròn, đổi màu khi ô được chọn
        ├── HopChon.java      Combo box bo tròn
        ├── BangGiaoDich.java JTable đã trang trí (nhãn Thu/Chi, tô sáng dòng khi rê chuột)
        ├── ThanhCuonMong.java Thanh cuộn mảnh
        ├── KhungChuyenCanh.java Chuyển trang có hiệu ứng mờ dần
        └── ThongBaoNho.java  Thông báo nhỏ trượt lên rồi mờ dần
```

Luồng chạy: **Giao diện (view)** gọi **QuanLyThuChi (service)**, service làm việc với các đối tượng **GiaoDich (model)** và nhờ **LuuTru (data)** ghi ra file. Giao diện không tự tính toán hay đọc/ghi file.

## Giao diện và hiệu ứng

Tông màu xanh lá và kem cho nhẹ mắt; khung, nút và ô nhập đều bo tròn. Tất cả hiệu ứng dùng chung lớp `HieuUng`: một `javax.swing.Timer` gọi lại mỗi 15ms, tính tiến độ `t` từ 0 đến 1, rồi cập nhật giá trị và vẽ lại.

| Hiệu ứng | Ở đâu |
| --- | --- |
| Số tiền ở 3 thẻ chạy dần tới giá trị mới | `TheTongQuan.setGiaTri()` |
| Cột biểu đồ mọc dài ra | `BieuDoPanel.chayHieuUng()` |
| Chuyển Danh sách ⇄ Thống kê mờ dần và trượt lên | `KhungChuyenCanh.chuyenToi()` |
| Nút đổi màu từ từ khi rê chuột | `NutBo.doiMau()` |
| Thông báo "Đã thêm giao dịch" trượt lên rồi biến mất | `ThongBaoNho.hien()` |

Các lớp trong `thanhphan` đều **kế thừa** thành phần Swing có sẵn (`JPanel`, `JButton`, `JTable`...) rồi **ghi đè** `paintComponent()` để tự vẽ. Đây cũng là một ví dụ về kế thừa và đa hình: Swing gọi `paintComponent()` mà không cần biết đó là lớp nào, và phiên bản của lớp con sẽ được chạy.

## Sơ đồ lớp

```
              <<abstract>>
               GiaoDich
   - id, ngay, soTien, danhMuc, moTa
   + getLoai() : String        {abstract}
   + tinhAnhHuong() : long     {abstract}
                 ▲
         ┌───────┴────────┐
     KhoanThu          KhoanChi
  getLoai()="Thu"    getLoai()="Chi"
  tinhAnhHuong()=+    tinhAnhHuong()=-

   <<interface>>                QuanLyThuChi
      LuuTru      ◄──dùng───   - danhSach : List<GiaoDich>
   + luu(ds)                   - luuTru : LuuTru
   + doc()                     + them / sua / xoa / loc
       ▲                       + tongThu / tongChi / soDu
       │ implements            + chiTheoDanhMuc
   FileLuuTru

   ManHinhChinh (JFrame) ──dùng──► QuanLyThuChi
   ├── KhungChao (JPanel)
   ├── TheTongQuan (KhungBo ◄ JPanel) x3
   └── BieuDoPanel (JPanel)
```

## 4 tính chất OOP nằm ở đâu?

| Tính chất | Trong code | Giải thích ngắn |
| --- | --- | --- |
| **Đóng gói** | `GiaoDich`: thuộc tính `private`, có getter/setter | `setSoTien()` từ chối số ≤ 0, nên không ai gán bậy được số tiền âm. |
| **Kế thừa** | `KhoanThu`, `KhoanChi` **extends** `GiaoDich`. Ngoài ra `ManHinhChinh extends JFrame`, `TheTongQuan extends KhungBo extends JPanel` (kế thừa nhiều tầng) | Lớp con dùng lại toàn bộ thuộc tính và getter/setter của lớp cha, chỉ viết thêm phần khác biệt. |
| **Đa hình** | `QuanLyThuChi.soDu()` gọi `gd.tinhAnhHuong()` | Cùng một lời gọi nhưng Thu trả về số dương, Chi trả về số âm. Không cần `if` kiểm tra loại. `BieuDoPanel` ghi đè `paintComponent()` cũng là đa hình. |
| **Trừu tượng** | `abstract class GiaoDich` và `interface LuuTru` | Không thể `new GiaoDich()`. `LuuTru` chỉ nói "phải lưu và đọc được", còn lưu bằng file hay database là việc của lớp cài đặt. |

## Câu hỏi thầy cô hay hỏi

**Tại sao `GiaoDich` là abstract class mà không phải interface?**
Vì Thu và Chi có chung thuộc tính (ngày, số tiền, danh mục, mô tả) và chung code kiểm tra dữ liệu. Abstract class chứa được thuộc tính và code dùng chung, còn interface thì không có thuộc tính.

**Interface `LuuTru` để làm gì?**
Để `QuanLyThuChi` không phụ thuộc vào cách lưu. Muốn đổi sang MySQL chỉ cần viết `DatabaseLuuTru implements LuuTru` rồi sửa chỗ tạo đối tượng lưu trữ trong `Main`. `QuanLyThuChi` và toàn bộ giao diện giữ nguyên.

**Đổi một giao dịch từ Chi sang Thu thì sao?**
Hàm `sua()` tạo đối tượng mới đúng lớp (`KhoanThu`) với cùng mã, rồi thay vào đúng vị trí cũ trong danh sách.

**Tại sao số tiền dùng `long` mà không dùng `double`?**
Tiền Việt không có phần lẻ. `double` có thể sinh sai số khi cộng (ví dụ `0.1 + 0.2`), còn `long` thì cộng luôn chính xác.

**Dữ liệu lưu ở đâu?**
Ở file `data/sothuchi.csv`, mỗi dòng một giao dịch: `loai;id;ngay;soTien;danhMuc;moTa`. Mở bằng Notepad là đọc được.
