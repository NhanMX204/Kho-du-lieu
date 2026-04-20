# BÁO CÁO BÀI TẬP LỚN
## MÔN: KHO DỮ LIỆU
### Đề tài: Thiết Kế và Cài Đặt Kho Dữ Liệu Hệ Thống Đặt Hàng

---

> **Sinh viên thực hiện:** [Họ và tên]
> **Mã sinh viên:** [MSSV]
> **Lớp:** [Tên lớp]
> **Giảng viên hướng dẫn:** [Tên GVHD]
> **Ngày nộp:** 20/04/2026

---

## MỤC LỤC

1. [Giới thiệu bài toán](#1)
2. [Phân tích cơ sở dữ liệu nguồn (BTL_IDB)](#2)
3. [Thiết kế kho dữ liệu (BTL_Kho)](#3)
4. [Thiết lập chiều thời gian và OLAP Cubes](#4)
5. [9 Yêu cầu nghiệp vụ — SQL & Kết quả](#5)
6. [Kiến trúc hệ thống & Dashboard](#6)
7. [Kết luận](#7)

---

## 1. Giới thiệu bài toán

Doanh nghiệp sở hữu nhiều **cửa hàng** phân bố tại nhiều **thành phố** và **bang** khác nhau trên toàn quốc. Hệ thống tiếp nhận đơn đặt hàng từ hai loại khách hàng:

- **Khách hàng du lịch**: thường được hướng dẫn viên du lịch dẫn đến cửa hàng.
- **Khách hàng bưu điện**: đặt hàng qua thư/bưu điện, nhận hàng tại địa chỉ đăng ký.

Để đáp ứng nhu cầu phân tích kinh doanh, hệ thống cần xây dựng một **Kho Dữ Liệu (Data Warehouse)** tích hợp dữ liệu từ hai cơ sở dữ liệu nguồn, cho phép thực hiện các thao tác **Phân tích Trực Tuyến (OLAP)** như: cuộn lên (roll-up), khoan xuống (drill-down), chọn (slice), chiếu (dice) theo các chiều thời gian, địa lý, sản phẩm và khách hàng.

### Mục tiêu

| Mục tiêu | Mô tả |
|-----------|--------|
| Tích hợp dữ liệu | Hợp nhất dữ liệu từ CSDL văn phòng đại diện và CSDL bán hàng |
| Thiết kế Star Schema | Bảng Fact + các bảng Dimension |
| Xây dựng OLAP Cubes | Hỗ trợ phân tích đa chiều qua SSAS |
| Dashboard trực quan | Giao diện web hiển thị biểu đồ và báo cáo |
| Đáp ứng 9 yêu cầu NV | Trả lời 9 câu hỏi nghiệp vụ từ dữ liệu |

---

## 2. Phân tích cơ sở dữ liệu nguồn (BTL_IDB)

### 2.1 Sơ đồ quan hệ thực thể (ERD)

CSDL nguồn `BTL_IDB` gồm **8 bảng** chính:

```
ThanhPho (maTP PK, tenTP, diachiVP, bang)
    │
    ├─── CuaHang (maCH PK, maTP FK, sodienthoai)
    │        │
    │        ├─── MatHangLuuKho (maCH FK, maMH FK, soluong) [PK(maCH,maMH)]
    │        │
    │        └─── DonDatHang (maDon PK, maKH FK, maCH FK, ngaydathang)
    │                  │
    │                  └─── ChiTietDatHang (maDon FK, maMH FK, soluongdat) [PK(maDon,maMH)]
    │
    └─── KhachHang (maKH PK, tenKH, maTP FK, ngaydathangdautien)
              │
              ├─── KhachHangDuLich (maKH PK FK, huongDanVien)
              └─── KhachHangBuuDien (maKH PK FK, diaChiThu)

MatHang (maMH PK, mota, kichco, trongluong, gia)
```

### 2.2 Mô tả các bảng

| Bảng | Mô tả | Số lượng mẫu |
|------|--------|--------------|
| **ThanhPho** | Thông tin thành phố + văn phòng đại diện | 5 TP |
| **CuaHang** | Cửa hàng với số điện thoại, liên kết TP | 5 CH |
| **KhachHang** | Thông tin khách hàng, ngày đặt hàng đầu tiên | 8 KH |
| **KhachHangDuLich** | KH du lịch + tên hướng dẫn viên | 4 KH |
| **KhachHangBuuDien** | KH bưu điện + địa chỉ nhận thư | 5 KH |
| **MatHang** | Mặt hàng: mô tả, kích cỡ, trọng lượng, giá | 8 MH |
| **MatHangLuuKho** | Tồn kho theo cửa hàng | 12 bản ghi |
| **DonDatHang** | Đơn đặt hàng | 15 đơn |
| **ChiTietDatHang** | Chi tiết mặt hàng trong đơn | 30 dòng |

### 2.3 Dữ liệu mẫu

**Thành phố:**

| maTP | tenTP | Địa chỉ VP | Bang |
|------|-------|------------|------|
| 1 | Hà Nội | 123 Hoàn Kiếm | Miền Bắc |
| 2 | Hồ Chí Minh | 456 Quận 1 | Miền Nam |
| 3 | Đà Nẵng | 789 Hải Châu | Miền Trung |
| 4 | Cần Thơ | 321 Ninh Kiều | Miền Nam |
| 5 | Hải Phòng | 654 Lê Chân | Miền Bắc |

**Mặt hàng:**

| maMH | Mô tả | Kích cỡ | Trọng lượng (g) | Đơn giá (đ) |
|------|-------|---------|-----------------|-------------|
| 1 | Áo thun | L | 300 | 150.000 |
| 2 | Quần jeans | 32 | 800 | 450.000 |
| 3 | Giày thể thao | 42 | 900 | 850.000 |
| 4 | Túi xách | M | 500 | 320.000 |
| 5 | Mũ lưỡi trai | Free | 100 | 120.000 |
| 6 | Áo khoác | XL | 700 | 650.000 |
| 7 | Dép sandal | 38 | 400 | 280.000 |
| 8 | Balo | L | 1.200 | 550.000 |

---

## 3. Thiết kế kho dữ liệu (BTL_Kho)

### 3.1 Mô hình Star Schema

Kho dữ liệu `BTL_Kho` được thiết kế theo mô hình **Star Schema** với **2 bảng Fact** và **6 bảng Dimension**:

```
                    Dim_ThoiGian
                       (maTG)
                          │
        Dim_KhachHang ────┼──── Dim_DiaChi
           (maKH)         │       (maTP)
                          │
                    Fact_DatHang ──── Dim_MatHang
                  (4 chiều: TG,MH,KH,TP)    (maMH)
                          │
                    Dim_CuaHang
                       (maCH)

       ┌─────────────────────────────────┐
       │          Fact_HangNhap          │
       │  (maCH, maMH, maTG, soluong)    │
       └─────────────────────────────────┘
```

### 3.2 Các bảng Dimension

| Bảng | Thuộc tính | Mô tả |
|------|-----------|--------|
| **Dim_ThoiGian** | maTG (CHAR 8), ngay, thang, quy, nam | Chiều thời gian dạng YYYYMMDD |
| **Dim_DiaChi** | maTP, tenTP, diachiVP, bang | Địa chỉ thành phố |
| **Dim_CuaHang** | maCH, maTP FK, sodienthoai | Thông tin cửa hàng |
| **Dim_KhachHang** | maKH, tenKH, ngaydathangdautien, **loaiKH**, maTP | Phân loại: Du lich / Buu dien / Ca hai |
| **Dim_MatHang** | maMH, mota, kichco, trongluong, gia | Thông tin sản phẩm |
| **Dim_VanPhongDaiDien** | maTP, tenTP, diachiVP, bang | Alias của DiaChi dùng trong SSAS |

> **Lưu ý:** Cột `loaiKH` trong `Dim_KhachHang` là kết quả ETL — tổng hợp từ hai bảng `KhachHangDuLich` và `KhachHangBuuDien` trong CSDL nguồn.

### 3.3 Các bảng Fact

**Fact_DatHang (4 chiều)**

```sql
CREATE TABLE Fact_DatHang (
    maTG       CHAR(8)  REFERENCES Dim_ThoiGian(maTG),
    maMH       INT      REFERENCES Dim_MatHang(maMH),
    maKH       INT      REFERENCES Dim_KhachHang(maKH),
    maTP       INT      REFERENCES Dim_DiaChi(maTP),
    soluongdat INT,
    tongtien   BIGINT,
    PRIMARY KEY (maTG, maMH, maKH, maTP)
);
```

| Chiều | Thuộc tính |
|-------|-----------|
| Thời gian | maTG → năm, quý, tháng, ngày |
| Mặt hàng | maMH → mô tả, kích cỡ, giá |
| Khách hàng | maKH → tên, loại, thành phố |
| Địa lý | maTP → thành phố, bang |

**Fact_HangNhap (3 chiều)**

```sql
CREATE TABLE Fact_HangNhap (
    maCH            INT    REFERENCES Dim_CuaHang(maCH),
    maMH            INT    REFERENCES Dim_MatHang(maMH),
    maTG            CHAR(8) REFERENCES Dim_ThoiGian(maTG),
    soluongtrongkho BIGINT,
    PRIMARY KEY (maCH, maMH, maTG)
);
```

### 3.4 Các bảng Fact rollup (2D và 3D)

| Bảng | Chiều | Mục đích |
|------|-------|---------|
| `Fact_DatHang_MatHang_KhachHang_ThoiGian` | 3D | Rollup bỏ chiều địa lý |
| `Fact_DatHang_MatHang_ThanhPho_ThoiGian` | 3D | Rollup bỏ chiều khách hàng |
| `Fact_HangNhap_MatHang_CuaHang` | 2D | Tổng tồn kho theo MH + CH |
| `Fact_HangNhap_MatHang_ThoiGian` | 2D | Tổng tồn kho theo MH + TG |

---

## 4. Thiết lập chiều thời gian và OLAP Cubes

### 4.1 Chiều thời gian

Bảng `Dim_ThoiGian` sử dụng khóa dạng `CHAR(8)` theo chuẩn `YYYYMMDD`.  
Phân cấp: **Ngày → Tháng → Quý → Năm**

```
Năm (2022, 2023, 2024)
  └── Quý (Q1, Q2, Q3, Q4)
        └── Tháng (1–12)
              └── Ngày (1–31)
```

### 4.2 OLAP Cubes (SSAS)

Hệ thống xây dựng **2 Cube OLAP** trong Microsoft Analysis Services (`BTL_Kho_OLAP_Multi`):

| Cube | Từ bảng Fact | Measures | Dimensions |
|------|-------------|----------|-----------|
| **4D_Cube_DatHang** | Fact_DatHang | Soluongdat, Tongtien | ThoiGian, MatHang, KhachHang, DiaChi |
| **2D_HangNhap_MH_CH** | Fact_HangNhap_MatHang_CuaHang | Soluongconlaitrongkho | MatHang, CuaHang |

**Ví dụ MDX query — Số lượng đặt theo mặt hàng:**
```mdx
SELECT
    {[Measures].[Soluongdat]} ON COLUMNS,
    [Dim Mat Hang].[Ma MH].[Ma MH].MEMBERS ON ROWS
FROM [4D_DatHang]
```

**Ví dụ MDX query — Tổng tiền theo bang:**
```mdx
SELECT
    {[Measures].[Tongtien]} ON COLUMNS,
    [Dim Dia Chi].[Bang].[Bang].MEMBERS ON ROWS
FROM [4D_DatHang]
```

---

## 5. 9 Yêu cầu nghiệp vụ — SQL & Kết quả

### YÊU CẦU 1
**Tìm tất cả các cửa hàng cùng với thành phố, bang, số điện thoại, mô tả, kích cỡ, trọng lượng và đơn giá của tất cả các mặt hàng được bán ở kho đó.**

```sql
SELECT
    ch.maCH,
    tp.tenTP,
    tp.bang,
    ch.sodienthoai,
    mh.mota,
    mh.kichco,
    mh.trongluong,
    mh.gia,
    mlk.soluong
FROM MatHangLuuKho mlk
JOIN CuaHang ch ON mlk.maCH = ch.maCH
JOIN ThanhPho tp ON ch.maTP = tp.maTP
JOIN MatHang  mh ON mlk.maMH = mh.maMH
ORDER BY ch.maCH, mh.maMH;
```

**Kết quả mẫu (12 bản ghi):**

| Mã CH | Thành Phố | Bang | SĐT | Mặt Hàng | Kích Cỡ | TL (g) | Đơn Giá | SL Kho |
|-------|-----------|------|-----|----------|---------|--------|---------|--------|
| 1 | Hà Nội | Miền Bắc | 024-1111-2222 | Áo thun | L | 300 | 150.000 | 50 |
| 1 | Hà Nội | Miền Bắc | 024-1111-2222 | Quần jeans | 32 | 800 | 450.000 | 30 |
| 1 | Hà Nội | Miền Bắc | 024-1111-2222 | Giày thể thao | 42 | 900 | 850.000 | 20 |
| 2 | Hồ Chí Minh | Miền Nam | 028-3333-4444 | Áo thun | L | 300 | 150.000 | 40 |
| 2 | Hồ Chí Minh | Miền Nam | 028-3333-4444 | Túi xách | M | 500 | 320.000 | 60 |
| 2 | Hồ Chí Minh | Miền Nam | 028-3333-4444 | Mũ lưỡi trai | Free | 100 | 120.000 | 100 |
| 3 | Đà Nẵng | Miền Trung | 0236-5555-6666 | Quần jeans | 32 | 800 | 450.000 | 25 |
| 3 | Đà Nẵng | Miền Trung | 0236-5555-6666 | Áo khoác | XL | 700 | 650.000 | 35 |
| 4 | Cần Thơ | Miền Nam | 0292-7777-8888 | Giày thể thao | 42 | 900 | 850.000 | 15 |
| 4 | Cần Thơ | Miền Nam | 0292-7777-8888 | Dép sandal | 38 | 400 | 280.000 | 45 |
| 5 | Hải Phòng | Miền Bắc | 0225-9999-0000 | Balo | L | 1.200 | 550.000 | 30 |
| 5 | Hải Phòng | Miền Bắc | 0225-9999-0000 | Áo thun | L | 300 | 150.000 | 55 |

---

### YÊU CẦU 2
**Tìm tất cả các đơn đặt hàng với tên khách hàng và ngày đặt hàng được thực hiện bởi khách hàng đó.**

```sql
SELECT
    d.maDon,
    k.tenKH,
    d.ngaydathang
FROM DonDatHang d
JOIN KhachHang k ON d.maKH = k.maKH
ORDER BY d.ngaydathang;
```

**Kết quả mẫu (15 đơn hàng):**

| Mã Đơn | Tên Khách Hàng | Ngày Đặt Hàng |
|--------|---------------|---------------|
| 1001 | Nguyễn Văn An | 2022-02-10 |
| 1002 | Trần Thị Bích | 2022-04-22 |
| 1003 | Lê Quốc Cường | 2022-06-15 |
| 1004 | Phạm Thu Dung | 2022-08-30 |
| 1005 | Hoàng Minh Đức | 2022-10-05 |
| 1006 | Đinh Thị Hoa | 2023-01-20 |
| 1007 | Vũ Trọng Nam | 2023-05-11 |
| 1008 | Bùi Lan Anh | 2023-07-14 |
| 1009 | Nguyễn Văn An | 2023-09-01 |
| 1010 | Trần Thị Bích | 2023-11-25 |
| … | … | … |

---

### YÊU CẦU 3
**Tìm tất cả các cửa hàng cùng với tên thành phố và số điện thoại mà có bán các mặt hàng được đặt bởi một khách hàng nào đó.**

*(Ví dụ: Khách hàng 1 — Nguyễn Văn An)*

```sql
SELECT DISTINCT
    ch.maCH,
    tp.tenTP,
    ch.sodienthoai,
    mh.mota AS tenMatHang
FROM DonDatHang d
JOIN ChiTietDatHang ct   ON d.maDon = ct.maDon
JOIN MatHangLuuKho mlk   ON ct.maMH = mlk.maMH
JOIN CuaHang ch          ON mlk.maCH = ch.maCH
JOIN ThanhPho tp         ON ch.maTP = tp.maTP
JOIN MatHang mh          ON ct.maMH = mh.maMH
WHERE d.maKH = 1         -- Thay số tương ứng với KH cần tra cứu
ORDER BY ch.maCH;
```

**Kết quả cho KH 1 (Nguyễn Văn An):**

| Mã CH | Thành Phố | SĐT | Mặt Hàng Đặt |
|-------|-----------|-----|--------------|
| 1 | Hà Nội | 024-1111-2222 | Áo thun |
| 1 | Hà Nội | 024-1111-2222 | Quần jeans |
| 2 | Hồ Chí Minh | 028-3333-4444 | Áo thun |
| 3 | Đà Nẵng | 0236-5555-6666 | Quần jeans |
| 5 | Hải Phòng | 0225-9999-0000 | Áo thun |
| 5 | Hải Phòng | 0225-9999-0000 | Balo |

---

### YÊU CẦU 4
**Tìm địa chỉ văn phòng đại diện với tên thành phố, bang của tất cả các cửa hàng lưu kho một mặt hàng nào đó với số lượng trên mức cụ thể.**

*(Ví dụ: Mặt hàng 1 — Áo thun, số lượng > 30)*

```sql
SELECT
    ch.maCH,
    tp.tenTP,
    tp.diachiVP,
    tp.bang,
    mh.mota AS tenMatHang,
    mlk.soluong
FROM MatHangLuuKho mlk
JOIN CuaHang ch ON mlk.maCH = ch.maCH
JOIN ThanhPho tp ON ch.maTP = tp.maTP
JOIN MatHang  mh ON mlk.maMH = mh.maMH
WHERE mlk.maMH = 1 AND mlk.soluong > 30  -- Tham số động
ORDER BY mlk.soluong DESC;
```

**Kết quả (Áo thun, tồn kho > 30):**

| Mã CH | Thành Phố | Địa Chỉ VP | Bang | Mặt Hàng | SL Kho |
|-------|-----------|-----------|------|----------|--------|
| 5 | Hải Phòng | 654 Lê Chân | Miền Bắc | Áo thun | 55 |
| 1 | Hà Nội | 123 Hoàn Kiếm | Miền Bắc | Áo thun | 50 |
| 2 | Hồ Chí Minh | 456 Quận 1 | Miền Nam | Áo thun | 40 |

---

### YÊU CẦU 5
**Với mỗi một đơn đặt hàng của khách, liệt kê các mặt hàng được đặt cùng với mô tả, mã cửa hàng, tên thành phố và các cửa hàng có bán mặt hàng đó.**

*(Ví dụ: Đơn 1001)*

```sql
SELECT
    d.maDon,
    k.tenKH,
    d.ngaydathang,
    mh.mota        AS tenMatHang,
    ct.soluongdat,
    ch_don.maCH    AS maCH_DatHang,
    tp_don.tenTP   AS tenTP_DatHang,
    ch_kho.maCH    AS maCH_LuuKho,
    tp_kho.tenTP   AS tenTP_LuuKho,
    mlk.soluong    AS soLuongKho
FROM DonDatHang d
JOIN KhachHang k       ON d.maKH = k.maKH
JOIN ChiTietDatHang ct ON d.maDon = ct.maDon
JOIN MatHang mh        ON ct.maMH = mh.maMH
JOIN CuaHang ch_don    ON d.maCH = ch_don.maCH
JOIN ThanhPho tp_don   ON ch_don.maTP = tp_don.maTP
JOIN MatHangLuuKho mlk ON ct.maMH = mlk.maMH
JOIN CuaHang ch_kho    ON mlk.maCH = ch_kho.maCH
JOIN ThanhPho tp_kho   ON ch_kho.maTP = tp_kho.maTP
WHERE d.maDon = 1001
ORDER BY mh.maMH, ch_kho.maCH;
```

**Kết quả cho đơn 1001 (Nguyễn Văn An, 2022-02-10):**

| Mặt Hàng | SL Đặt | CH Đặt | TP Đặt | CH Lưu Kho | TP Kho | SL Kho |
|---------|--------|--------|--------|-----------|--------|--------|
| Áo thun | 3 | CH1 | Hà Nội | CH1 | Hà Nội | 50 |
| Áo thun | 3 | CH1 | Hà Nội | CH2 | HCM | 40 |
| Áo thun | 3 | CH1 | Hà Nội | CH5 | Hải Phòng | 55 |
| Quần jeans | 2 | CH1 | Hà Nội | CH1 | Hà Nội | 30 |
| Quần jeans | 2 | CH1 | Hà Nội | CH3 | Đà Nẵng | 25 |

---

### YÊU CẦU 6
**Tìm thành phố và bang mà một khách hàng nào đó sinh sống.**

*(Ví dụ: Khách hàng 3 — Lê Quốc Cường)*

```sql
SELECT k.tenKH, tp.tenTP, tp.bang
FROM KhachHang k
JOIN ThanhPho tp ON k.maTP = tp.maTP
WHERE k.maKH = 3;
```

**Kết quả:**

| Tên Khách Hàng | Thành Phố | Bang |
|---------------|-----------|------|
| Lê Quốc Cường | Đà Nẵng | Miền Trung |

---

### YÊU CẦU 7
**Tìm mức độ tồn kho của một mặt hàng cụ thể tại tất cả các cửa hàng ở một thành phố cụ thể nào đó.**

*(Ví dụ: Áo thun — MH1 tại Hà Nội — TP1)*

```sql
SELECT
    ch.maCH,
    tp.tenTP,
    tp.bang,
    mh.mota     AS tenMatHang,
    mlk.soluong AS tonKho
FROM MatHangLuuKho mlk
JOIN CuaHang ch ON mlk.maCH = ch.maCH
JOIN ThanhPho tp ON ch.maTP = tp.maTP
JOIN MatHang  mh ON mlk.maMH = mh.maMH
WHERE mlk.maMH = 1 AND ch.maTP = 1
ORDER BY mlk.soluong DESC;
```

**Kết quả:**

| Mã CH | Thành Phố | Bang | Mặt Hàng | Tồn Kho |
|-------|-----------|------|---------|---------|
| 1 | Hà Nội | Miền Bắc | Áo thun | 50 |

---

### YÊU CẦU 8
**Tìm các mặt hàng, số lượng đặt, khách hàng, cửa hàng và thành phố của một đơn đặt hàng.**

*(Ví dụ: Đơn hàng 1004)*

```sql
SELECT
    d.maDon,
    k.tenKH,
    d.ngaydathang,
    ch.maCH,
    tp.tenTP,
    mh.mota           AS tenMatHang,
    mh.kichco,
    ct.soluongdat,
    (ct.soluongdat * mh.gia) AS thanhTien
FROM DonDatHang d
JOIN KhachHang k       ON d.maKH = k.maKH
JOIN CuaHang   ch      ON d.maCH = ch.maCH
JOIN ThanhPho  tp      ON ch.maTP = tp.maTP
JOIN ChiTietDatHang ct ON d.maDon = ct.maDon
JOIN MatHang   mh      ON ct.maMH = mh.maMH
WHERE d.maDon = 1004
ORDER BY mh.maMH;
```

**Kết quả cho đơn 1004 (Phạm Thu Dung, CH4 — Cần Thơ, 2022-08-30):**

| Mã Đơn | Khách Hàng | Ngày Đặt | Mã CH | Thành Phố | Mặt Hàng | Kích Cỡ | SL Đặt | Thành Tiền |
|--------|-----------|---------|-------|-----------|---------|---------|--------|-----------|
| 1004 | Phạm Thu Dung | 2022-08-30 | 4 | Cần Thơ | Áo khoác | XL | 2 | 1.300.000 |
| 1004 | Phạm Thu Dung | 2022-08-30 | 4 | Cần Thơ | Dép sandal | 38 | 3 | 840.000 |

---

### YÊU CẦU 9
**Tìm các khách hàng du lịch, khách hàng đặt theo đường bưu điện và khách hàng thuộc cả hai loại.**

```sql
-- Khách hàng du lịch
SELECT k.maKH, k.tenKH, dl.huongDanVien
FROM KhachHangDuLich dl
JOIN KhachHang k ON dl.maKH = k.maKH
ORDER BY k.maKH;

-- Khách hàng bưu điện
SELECT k.maKH, k.tenKH, bd.diaChiThu
FROM KhachHangBuuDien bd
JOIN KhachHang k ON bd.maKH = k.maKH
ORDER BY k.maKH;

-- Khách hàng cả hai loại
SELECT k.maKH, k.tenKH
FROM KhachHang k
WHERE k.maKH IN (SELECT maKH FROM KhachHangDuLich)
  AND k.maKH IN (SELECT maKH FROM KhachHangBuuDien)
ORDER BY k.maKH;
```

**Kết quả:**

**Khách hàng du lịch (4 KH):**

| Mã KH | Tên | Hướng Dẫn Viên |
|-------|-----|----------------|
| 1 | Nguyễn Văn An | Hướng dẫn viên A |
| 3 | Lê Quốc Cường | Hướng dẫn viên B |
| 5 | Hoàng Minh Đức | Hướng dẫn viên C |
| 7 | Vũ Trọng Nam | Hướng dẫn viên D |

**Khách hàng bưu điện (5 KH):**

| Mã KH | Tên | Địa Chỉ Nhận Thư |
|-------|-----|-----------------|
| 2 | Trần Thị Bích | 456 Nguyễn Huệ, TP.HCM |
| 4 | Phạm Thu Dung | 123 Trần Phú, Cần Thơ |
| 5 | Hoàng Minh Đức | 789 Lạch Tray, Hải Phòng |
| 6 | Đinh Thị Hoa | 321 Hoàn Kiếm, Hà Nội |
| 8 | Bùi Lan Anh | 654 Phan Châu Trinh, Đà Nẵng |

**Khách hàng cả hai loại (1 KH):**

| Mã KH | Tên |
|-------|-----|
| 5 | Hoàng Minh Đức |

---

## 6. Kiến trúc hệ thống & Dashboard

### 6.1 Kiến trúc tổng thể

```
┌─────────────────────────────────────────────────────────────────┐
│                    NGUỒN DỮ LIỆU (BTL_IDB)                       │
│    KhachHang · CuaHang · MatHang · DonDatHang · ChiTietDatHang   │
└──────────────────────────┬──────────────────────────────────────┘
                           │  ETL (SQL INSERT/SELECT)
                           ▼
┌─────────────────────────────────────────────────────────────────┐
│               KHO DỮ LIỆU (BTL_Kho) — Star Schema               │
│    Dim_* · Fact_DatHang (4D) · Fact_HangNhap (3D/2D)             │
└──────────────────────────┬──────────────────────────────────────┘
                           │  SSAS Processing
                           ▼
┌─────────────────────────────────────────────────────────────────┐
│              OLAP CUBES (BTL_Kho_OLAP_Multi — SSAS)              │
│        4D_Cube_DatHang · 2D_HangNhap_MH_CH                       │
└──────────────────────────┬──────────────────────────────────────┘
                           │  MDX + SQL REST API
                           ▼
┌─────────────────────────────────────────────────────────────────┐
│              BACKEND API (ASP.NET Core 8)                        │
│  YeuCauController · FactDatHangController · FactHangNhapController│
│  CustomerController · SsasController · OrderController            │
└──────────────────────────┬──────────────────────────────────────┘
                           │  HTTP / JSON
                           ▼
┌─────────────────────────────────────────────────────────────────┐
│                  DASHBOARD (React 19 + Vite)                      │
│   9 Yêu Cầu NV · Recharts OLAP Charts · Dark Theme UI            │
└─────────────────────────────────────────────────────────────────┘
```

### 6.2 Back-end API — Danh sách endpoints

| Controller | Endpoint | Phương thức | Chức năng |
|------------|----------|------------|-----------|
| **YeuCauController** | `/api/yc/1` | GET | YC1: CH + MH trong kho |
| | `/api/yc/2` | GET | YC2: Tất cả đơn hàng |
| | `/api/yc/3?maKH=` | GET | YC3: CH bán MH của KH |
| | `/api/yc/4?maMH=&minSoLuong=` | GET | YC4: VP đại diện lưu kho |
| | `/api/yc/5?maDon=` | GET | YC5: Chi tiết đơn + CH |
| | `/api/yc/6?maKH=` | GET | YC6: Vị trí KH |
| | `/api/yc/7?maMH=&maTP=` | GET | YC7: Tồn kho theo TP |
| | `/api/yc/8?maDon=` | GET | YC8: Chi tiết đơn đầy đủ |
| | `/api/yc/9` | GET | YC9: Phân loại KH |
| **FactDatHangController** | `/api/factdathang/nam-soluong` | GET | SL đặt theo năm (SQL) |
| | `/api/factdathang/quy-soluong` | GET | SL đặt theo quý |
| | `/api/factdathang/thang-soluong` | GET | SL đặt theo tháng |
| | `/api/factdathang/ngay-soluong` | GET | SL đặt theo ngày |
| | `/api/factdathang/mh-soluong` | GET | SL đặt theo MH (MDX) |
| | `/api/factdathang/bang-tongtien` | GET | Tổng tiền theo bang (MDX) |
| **FactHangNhapController** | `/api/facthanhnhap/mh` | GET | Tồn kho theo MH (MDX) |
| | `/api/facthanhnhap/ch` | GET | Tồn kho theo CH (MDX) |
| **SsasController** | `/api/ssas/yc1` | GET | YC1 qua MDX |
| | `/api/ssas/yc2` | GET | YC2 qua SQL |

### 6.3 Dashboard — Giao diện người dùng

Dashboard được xây dựng bằng **React 19 + Vite**, thiết kế theo phong cách **Dark Glassmorphism** với các thành phần:

**📊 Phân tích OLAP:**
- **Hàng Nhập Kho**: Biểu đồ cột tồn kho theo mặt hàng / cửa hàng (SSAS MDX)
- **Phân Tích Đặt Hàng**: Biểu đồ cột theo Năm/Quý/Tháng/Ngày + Donut chart theo bang/TP

**📋 9 Yêu cầu nghiệp vụ:**

| Route | Giao diện | Tính năng tương tác |
|-------|---------|-------------------|
| `/yc/1` | Bảng đầy đủ | Lọc theo thành phố, tìm kiếm |
| `/yc/2` | Bảng tất cả đơn hàng | Tìm kiếm tên KH / mã đơn |
| `/yc/3` | Dropdown + bảng kết quả | Chọn khách hàng |
| `/yc/4` | Dropdown + input số lượng | Chọn MH + ngưỡng SL |
| `/yc/5` | Dropdown đơn hàng | Xem chi tiết MH + CH |
| `/yc/6` | Dropdown + card địa điểm | Chọn khách hàng |
| `/yc/7` | Dropdown kép + bảng | Chọn MH + TP |
| `/yc/8` | Dropdown + info cards | Chọn đơn hàng |
| `/yc/9` | Tab switcher + bảng | Du Lịch / Bưu Điện / Cả Hai |

### 6.4 Công nghệ sử dụng

| Tầng | Công nghệ |
|------|-----------|
| CSDL nguồn | Microsoft SQL Server (LocalDB) |
| ETL | SQL Script (INSERT INTO … SELECT …) |
| Kho dữ liệu | MS SQL Server — Star Schema |
| OLAP | Microsoft Analysis Services (SSAS) — MDX |
| Backend API | ASP.NET Core 8 — C# |
| Frontend | React 19, Vite, Recharts, Inter Font |
| Styling | Vanilla CSS — Dark Glassmorphism |

---

## 7. Kết luận

### 7.1 Kết quả đạt được

| Hạng mục | Trạng thái |
|----------|-----------|
| Thiết kế CSDL nguồn (BTL_IDB) với 8 bảng | ✅ Hoàn thành |
| Thiết kế kho dữ liệu Star Schema (BTL_Kho) | ✅ Hoàn thành |
| ETL nạp dữ liệu từ IDB vào Kho | ✅ Hoàn thành |
| Xây dựng chiều thời gian Dim_ThoiGian | ✅ Hoàn thành |
| Tạo 2 OLAP Cubes trong SSAS | ✅ Hoàn thành |
| Viết 9 câu truy vấn SQL đáp ứng yêu cầu NV | ✅ Hoàn thành |
| REST API với ASP.NET Core 8 | ✅ Hoàn thành |
| Dashboard trực quan với React + Recharts | ✅ Hoàn thành |
| Hỗ trợ phân tích OLAP (drill-down, slice) | ✅ Hoàn thành |

### 7.2 Hạn chế và hướng phát triển

**Hạn chế hiện tại:**
- Dữ liệu mẫu còn nhỏ (8 KH, 5 CH, 15 đơn hàng)
- Chưa có tính năng xác thực người dùng (authentication)
- ETL chưa tự động hóa (cần chạy script thủ công)

**Hướng phát triển:**
- Tích hợp SSIS để ETL tự động theo lịch
- Mở rộng dữ liệu thực tế với nhiều năm hơn
- Thêm biểu đồ map địa lý theo tỉnh thành
- Xuất báo cáo PDF/Excel từ dashboard
- Triển khai lên cloud (Azure SQL + Azure Analysis Services)

---

*Báo cáo được tạo ngày 20/04/2026*
*Dự án: KhoDL-backend | Branch: main*
