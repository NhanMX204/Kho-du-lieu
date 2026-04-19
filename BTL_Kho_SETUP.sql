-- ============================================================
-- BTL KHO DỮ LIỆU - SCRIPT TẠO VÀ NẠP DỮ LIỆU ĐẦY ĐỦ
-- Tạo 2 database: BTL_IDB (nguồn) và BTL_Kho (data warehouse)
-- Chạy toàn bộ file này trong SQL Server Management Studio (SSMS)
-- ============================================================

--======================================================
-- PHẦN 1: DATABASE NGUỒN - BTL_IDB
--======================================================
IF NOT EXISTS (SELECT name FROM sys.databases WHERE name = 'BTL_IDB')
    CREATE DATABASE BTL_IDB;
GO

USE BTL_IDB;
GO

-- == Bảng ThanhPho (dùng chung cho cả 2 CSDL) ==
IF OBJECT_ID('ThanhPho', 'U') IS NULL
CREATE TABLE ThanhPho (
    maTP        INT PRIMARY KEY,
    tenTP       NVARCHAR(100),
    diachiVP    NVARCHAR(100),
    bang        NVARCHAR(100)
);
GO

-- == Bảng CuaHang ==
IF OBJECT_ID('CuaHang', 'U') IS NULL
CREATE TABLE CuaHang (
    maCH        INT PRIMARY KEY,
    maTP        INT REFERENCES ThanhPho(maTP),
    sodienthoai NVARCHAR(100)
);
GO

-- == Bảng KhachHang ==
IF OBJECT_ID('KhachHang', 'U') IS NULL
CREATE TABLE KhachHang (
    maKH                INT PRIMARY KEY,
    tenKH               NVARCHAR(100),
    maTP                INT REFERENCES ThanhPho(maTP),
    ngaydathangdautien  DATETIME
);
GO

-- == Bảng KhachHangDuLich ==
IF OBJECT_ID('KhachHangDuLich', 'U') IS NULL
CREATE TABLE KhachHangDuLich (
    maKH        INT PRIMARY KEY REFERENCES KhachHang(maKH),
    huongDanVien NVARCHAR(100)
);
GO

-- == Bảng KhachHangBuuDien ==
IF OBJECT_ID('KhachHangBuuDien', 'U') IS NULL
CREATE TABLE KhachHangBuuDien (
    maKH        INT PRIMARY KEY REFERENCES KhachHang(maKH),
    diaChiThu   NVARCHAR(200)
);
GO

-- == Bảng MatHang ==
IF OBJECT_ID('MatHang', 'U') IS NULL
CREATE TABLE MatHang (
    maMH        INT PRIMARY KEY,
    mota        NVARCHAR(100),
    kichco      NVARCHAR(100),
    trongluong  INT,
    gia         INT
);
GO

-- == Bảng MatHangLuuKho ==
IF OBJECT_ID('MatHangLuuKho', 'U') IS NULL
CREATE TABLE MatHangLuuKho (
    maCH        INT REFERENCES CuaHang(maCH),
    maMH        INT REFERENCES MatHang(maMH),
    soluong     INT,
    PRIMARY KEY (maCH, maMH)
);
GO

-- == Bảng DonDatHang ==
IF OBJECT_ID('DonDatHang', 'U') IS NULL
CREATE TABLE DonDatHang (
    maDon       INT PRIMARY KEY,
    maKH        INT REFERENCES KhachHang(maKH),
    maCH        INT REFERENCES CuaHang(maCH),
    ngaydathang DATE
);
GO

-- == Bảng ChiTietDatHang ==
IF OBJECT_ID('ChiTietDatHang', 'U') IS NULL
CREATE TABLE ChiTietDatHang (
    maDon       INT REFERENCES DonDatHang(maDon),
    maMH        INT REFERENCES MatHang(maMH),
    soluongdat  INT,
    PRIMARY KEY (maDon, maMH)
);
GO

-- ===================== DỮ LIỆU BTL_IDB =====================

-- ThanhPho
INSERT INTO ThanhPho VALUES (1, N'Hà Nội',       N'123 Hoàn Kiếm',    N'Miền Bắc');
INSERT INTO ThanhPho VALUES (2, N'Hồ Chí Minh',  N'456 Quận 1',       N'Miền Nam');
INSERT INTO ThanhPho VALUES (3, N'Đà Nẵng',      N'789 Hải Châu',     N'Miền Trung');
INSERT INTO ThanhPho VALUES (4, N'Cần Thơ',      N'321 Ninh Kiều',    N'Miền Nam');
INSERT INTO ThanhPho VALUES (5, N'Hải Phòng',    N'654 Lê Chân',      N'Miền Bắc');
GO

-- CuaHang
INSERT INTO CuaHang VALUES (1, 1, '024-1111-2222');
INSERT INTO CuaHang VALUES (2, 2, '028-3333-4444');
INSERT INTO CuaHang VALUES (3, 3, '0236-5555-6666');
INSERT INTO CuaHang VALUES (4, 4, '0292-7777-8888');
INSERT INTO CuaHang VALUES (5, 5, '0225-9999-0000');
GO

-- KhachHang (mix du lich + buu dien + ca hai)
INSERT INTO KhachHang VALUES (1, N'Nguyễn Văn An',   1, '2022-01-10');
INSERT INTO KhachHang VALUES (2, N'Trần Thị Bích',   2, '2022-03-15');
INSERT INTO KhachHang VALUES (3, N'Lê Quốc Cường',   3, '2022-05-20');
INSERT INTO KhachHang VALUES (4, N'Phạm Thu Dung',   4, '2022-07-08');
INSERT INTO KhachHang VALUES (5, N'Hoàng Minh Đức',  5, '2022-09-01');
INSERT INTO KhachHang VALUES (6, N'Đinh Thị Hoa',    1, '2023-01-05');
INSERT INTO KhachHang VALUES (7, N'Vũ Trọng Nam',    2, '2023-04-12');
INSERT INTO KhachHang VALUES (8, N'Bùi Lan Anh',     3, '2023-06-30');
GO

-- KhachHangDuLich
INSERT INTO KhachHangDuLich VALUES (1, N'Hướng dẫn viên A');
INSERT INTO KhachHangDuLich VALUES (3, N'Hướng dẫn viên B');
INSERT INTO KhachHangDuLich VALUES (5, N'Hướng dẫn viên C');
INSERT INTO KhachHangDuLich VALUES (7, N'Hướng dẫn viên D');
GO

-- KhachHangBuuDien
INSERT INTO KhachHangBuuDien VALUES (2, N'456 Nguyễn Huệ, TP.HCM');
INSERT INTO KhachHangBuuDien VALUES (4, N'123 Trần Phú, Cần Thơ');
INSERT INTO KhachHangBuuDien VALUES (5, N'789 Lạch Tray, Hải Phòng');
INSERT INTO KhachHangBuuDien VALUES (6, N'321 Hoàn Kiếm, Hà Nội');
INSERT INTO KhachHangBuuDien VALUES (8, N'654 Phan Châu Trinh, Đà Nẵng');
GO

-- MatHang
INSERT INTO MatHang VALUES (1, N'Áo thun',      N'L',  300, 150000);
INSERT INTO MatHang VALUES (2, N'Quần jeans',   N'32', 800, 450000);
INSERT INTO MatHang VALUES (3, N'Giày thể thao',N'42', 900, 850000);
INSERT INTO MatHang VALUES (4, N'Túi xách',     N'M',  500, 320000);
INSERT INTO MatHang VALUES (5, N'Mũ lưỡi trai', N'Free',100, 120000);
INSERT INTO MatHang VALUES (6, N'Áo khoác',     N'XL', 700, 650000);
INSERT INTO MatHang VALUES (7, N'Dép sandal',   N'38', 400, 280000);
INSERT INTO MatHang VALUES (8, N'Balo',         N'L',  1200, 550000);
GO

-- MatHangLuuKho
INSERT INTO MatHangLuuKho VALUES (1,1,50); INSERT INTO MatHangLuuKho VALUES (1,2,30);
INSERT INTO MatHangLuuKho VALUES (1,3,20); INSERT INTO MatHangLuuKho VALUES (2,1,40);
INSERT INTO MatHangLuuKho VALUES (2,4,60); INSERT INTO MatHangLuuKho VALUES (2,5,100);
INSERT INTO MatHangLuuKho VALUES (3,2,25); INSERT INTO MatHangLuuKho VALUES (3,6,35);
INSERT INTO MatHangLuuKho VALUES (4,3,15); INSERT INTO MatHangLuuKho VALUES (4,7,45);
INSERT INTO MatHangLuuKho VALUES (5,8,30); INSERT INTO MatHangLuuKho VALUES (5,1,55);
GO

-- DonDatHang
INSERT INTO DonDatHang VALUES (1001, 1, 1, '2022-02-10');
INSERT INTO DonDatHang VALUES (1002, 2, 2, '2022-04-22');
INSERT INTO DonDatHang VALUES (1003, 3, 3, '2022-06-15');
INSERT INTO DonDatHang VALUES (1004, 4, 4, '2022-08-30');
INSERT INTO DonDatHang VALUES (1005, 5, 5, '2022-10-05');
INSERT INTO DonDatHang VALUES (1006, 6, 1, '2023-01-20');
INSERT INTO DonDatHang VALUES (1007, 7, 2, '2023-05-11');
INSERT INTO DonDatHang VALUES (1008, 8, 3, '2023-07-14');
INSERT INTO DonDatHang VALUES (1009, 1, 4, '2023-09-01');
INSERT INTO DonDatHang VALUES (1010, 2, 5, '2023-11-25');
INSERT INTO DonDatHang VALUES (1011, 3, 1, '2024-01-08');
INSERT INTO DonDatHang VALUES (1012, 4, 2, '2024-03-19');
INSERT INTO DonDatHang VALUES (1013, 5, 3, '2024-05-23');
INSERT INTO DonDatHang VALUES (1014, 6, 4, '2024-07-07');
INSERT INTO DonDatHang VALUES (1015, 7, 5, '2024-09-16');
GO

-- ChiTietDatHang
INSERT INTO ChiTietDatHang VALUES (1001,1,3); INSERT INTO ChiTietDatHang VALUES (1001,2,2);
INSERT INTO ChiTietDatHang VALUES (1002,3,1); INSERT INTO ChiTietDatHang VALUES (1002,4,2);
INSERT INTO ChiTietDatHang VALUES (1003,5,5); INSERT INTO ChiTietDatHang VALUES (1003,1,4);
INSERT INTO ChiTietDatHang VALUES (1004,6,2); INSERT INTO ChiTietDatHang VALUES (1004,7,3);
INSERT INTO ChiTietDatHang VALUES (1005,8,1); INSERT INTO ChiTietDatHang VALUES (1005,2,2);
INSERT INTO ChiTietDatHang VALUES (1006,1,6); INSERT INTO ChiTietDatHang VALUES (1006,3,2);
INSERT INTO ChiTietDatHang VALUES (1007,4,3); INSERT INTO ChiTietDatHang VALUES (1007,5,4);
INSERT INTO ChiTietDatHang VALUES (1008,6,1); INSERT INTO ChiTietDatHang VALUES (1008,7,2);
INSERT INTO ChiTietDatHang VALUES (1009,8,2); INSERT INTO ChiTietDatHang VALUES (1009,1,3);
INSERT INTO ChiTietDatHang VALUES (1010,2,4); INSERT INTO ChiTietDatHang VALUES (1010,3,1);
INSERT INTO ChiTietDatHang VALUES (1011,4,2); INSERT INTO ChiTietDatHang VALUES (1011,5,3);
INSERT INTO ChiTietDatHang VALUES (1012,6,3); INSERT INTO ChiTietDatHang VALUES (1012,7,1);
INSERT INTO ChiTietDatHang VALUES (1013,8,2); INSERT INTO ChiTietDatHang VALUES (1013,2,5);
INSERT INTO ChiTietDatHang VALUES (1014,1,4); INSERT INTO ChiTietDatHang VALUES (1014,3,2);
INSERT INTO ChiTietDatHang VALUES (1015,4,1); INSERT INTO ChiTietDatHang VALUES (1015,5,6);
GO


--======================================================
-- PHẦN 2: DATA WAREHOUSE - BTL_Kho
--======================================================
IF NOT EXISTS (SELECT name FROM sys.databases WHERE name = 'BTL_Kho')
    CREATE DATABASE BTL_Kho;
GO

USE BTL_Kho;
GO

-- ======== BẢNG DIMENSION ========

-- Dim_ThoiGian (maTG dạng YYYYMMDD string 8 ký tự)
IF OBJECT_ID('Dim_ThoiGian', 'U') IS NULL
CREATE TABLE Dim_ThoiGian (
    maTG    CHAR(8) PRIMARY KEY,  -- ví dụ: '20220210'
    ngay    INT,
    thang   INT,
    quy     INT,
    nam     INT
);
GO

-- Dim_DiaChi
IF OBJECT_ID('Dim_DiaChi', 'U') IS NULL
CREATE TABLE Dim_DiaChi (
    maTP        INT PRIMARY KEY,
    tenTP       NVARCHAR(100),
    diachiVP    NVARCHAR(100),
    bang        NVARCHAR(100)
);
GO

-- Dim_CuaHang
IF OBJECT_ID('Dim_CuaHang', 'U') IS NULL
CREATE TABLE Dim_CuaHang (
    maCH        INT PRIMARY KEY,
    maTP        INT REFERENCES Dim_DiaChi(maTP),
    sodienthoai NVARCHAR(100)
);
GO

-- Dim_KhachHang
IF OBJECT_ID('Dim_KhachHang', 'U') IS NULL
CREATE TABLE Dim_KhachHang (
    maKH                INT PRIMARY KEY,
    tenKH               NVARCHAR(100),
    ngaydathangdautien  DATETIME,
    loaiKH              NVARCHAR(100),  -- 'Du lich', 'Buu dien', 'Ca hai'
    maTP                INT REFERENCES Dim_DiaChi(maTP)
);
GO

-- Dim_MatHang
IF OBJECT_ID('Dim_MatHang', 'U') IS NULL
CREATE TABLE Dim_MatHang (
    maMH        INT PRIMARY KEY,
    mota        NVARCHAR(100),
    kichco      NVARCHAR(100),
    trongluong  INT,
    gia         INT
);
GO

-- Dim_DonDatHang (dùng trong các cube 4D)
IF OBJECT_ID('Dim_DonDatHang', 'U') IS NULL
CREATE TABLE Dim_DonDatHang (
    maDon       INT PRIMARY KEY,
    ngaydathang CHAR(10),
    maKH        INT
);
GO

-- Dim_VanPhongDaiDien (alias của DiaChi, dùng trong SSAS)
IF OBJECT_ID('Dim_VanPhongDaiDien', 'U') IS NULL
CREATE TABLE Dim_VanPhongDaiDien (
    maTP        INT PRIMARY KEY,
    tenTP       NVARCHAR(100),
    diachiVP    NVARCHAR(100),
    bang        NVARCHAR(100)
);
GO

-- ======== BẢNG FACT ========

-- Fact_DatHang (4D chính)
IF OBJECT_ID('Fact_DatHang', 'U') IS NULL
CREATE TABLE Fact_DatHang (
    maTG        CHAR(8) REFERENCES Dim_ThoiGian(maTG),
    maMH        INT REFERENCES Dim_MatHang(maMH),
    maKH        INT REFERENCES Dim_KhachHang(maKH),
    maTP        INT REFERENCES Dim_DiaChi(maTP),
    soluongdat  INT,
    tongtien    BIGINT,
    PRIMARY KEY (maTG, maMH, maKH, maTP)
);
GO

-- Fact_DatHang_MatHang_KhachHang_ThoiGian (3D)
IF OBJECT_ID('Fact_DatHang_MatHang_KhachHang_ThoiGian', 'U') IS NULL
CREATE TABLE Fact_DatHang_MatHang_KhachHang_ThoiGian (
    maTG        CHAR(8) REFERENCES Dim_ThoiGian(maTG),
    maMH        INT REFERENCES Dim_MatHang(maMH),
    maKH        INT REFERENCES Dim_KhachHang(maKH),
    soluongdat  INT,
    tongtien    BIGINT,
    PRIMARY KEY (maTG, maMH, maKH)
);
GO

-- Fact_DatHang_MatHang_ThanhPho_ThoiGian (3D)
IF OBJECT_ID('Fact_DatHang_MatHang_ThanhPho_ThoiGian', 'U') IS NULL
CREATE TABLE Fact_DatHang_MatHang_ThanhPho_ThoiGian (
    maTG        CHAR(8) REFERENCES Dim_ThoiGian(maTG),
    maMH        INT REFERENCES Dim_MatHang(maMH),
    maTP        INT REFERENCES Dim_DiaChi(maTP),
    soluongdat  INT,
    tongtien    BIGINT,
    PRIMARY KEY (maTG, maMH, maTP)
);
GO

-- Fact_HangNhap (3D)
IF OBJECT_ID('Fact_HangNhap', 'U') IS NULL
CREATE TABLE Fact_HangNhap (
    maCH            INT REFERENCES Dim_CuaHang(maCH),
    maMH            INT REFERENCES Dim_MatHang(maMH),
    maTG            CHAR(8) REFERENCES Dim_ThoiGian(maTG),
    soluongtrongkho BIGINT,
    PRIMARY KEY (maCH, maMH, maTG)
);
GO

-- Fact_HangNhap_MatHang_CuaHang (2D)
IF OBJECT_ID('Fact_HangNhap_MatHang_CuaHang', 'U') IS NULL
CREATE TABLE Fact_HangNhap_MatHang_CuaHang (
    maCH                    INT REFERENCES Dim_CuaHang(maCH),
    maMH                    INT REFERENCES Dim_MatHang(maMH),
    soluongconlaitrongkho   BIGINT,
    PRIMARY KEY (maCH, maMH)
);
GO

-- Fact_HangNhap_MatHang_ThoiGian (2D)
IF OBJECT_ID('Fact_HangNhap_MatHang_ThoiGian', 'U') IS NULL
CREATE TABLE Fact_HangNhap_MatHang_ThoiGian (
    maMH                    INT REFERENCES Dim_MatHang(maMH),
    maTG                    CHAR(8) REFERENCES Dim_ThoiGian(maTG),
    soluongconlaitrongkho   BIGINT,
    PRIMARY KEY (maMH, maTG)
);
GO

-- ===================== DỮ LIỆU BTL_Kho =====================

-- Dim_ThoiGian (các ngày xuất hiện trong đơn hàng)
INSERT INTO Dim_ThoiGian VALUES ('20220210', 10,  2, 1, 2022);
INSERT INTO Dim_ThoiGian VALUES ('20220422', 22,  4, 2, 2022);
INSERT INTO Dim_ThoiGian VALUES ('20220615', 15,  6, 2, 2022);
INSERT INTO Dim_ThoiGian VALUES ('20220830', 30,  8, 3, 2022);
INSERT INTO Dim_ThoiGian VALUES ('20221005',  5, 10, 4, 2022);
INSERT INTO Dim_ThoiGian VALUES ('20230120', 20,  1, 1, 2023);
INSERT INTO Dim_ThoiGian VALUES ('20230511', 11,  5, 2, 2023);
INSERT INTO Dim_ThoiGian VALUES ('20230714', 14,  7, 3, 2023);
INSERT INTO Dim_ThoiGian VALUES ('20230901',  1,  9, 3, 2023);
INSERT INTO Dim_ThoiGian VALUES ('20231125', 25, 11, 4, 2023);
INSERT INTO Dim_ThoiGian VALUES ('20240108',  8,  1, 1, 2024);
INSERT INTO Dim_ThoiGian VALUES ('20240319', 19,  3, 1, 2024);
INSERT INTO Dim_ThoiGian VALUES ('20240523', 23,  5, 2, 2024);
INSERT INTO Dim_ThoiGian VALUES ('20240707',  7,  7, 3, 2024);
INSERT INTO Dim_ThoiGian VALUES ('20240916', 16,  9, 3, 2024);
GO

-- Dim_DiaChi
INSERT INTO Dim_DiaChi VALUES (1, N'Hà Nội',       N'123 Hoàn Kiếm',    N'Miền Bắc');
INSERT INTO Dim_DiaChi VALUES (2, N'Hồ Chí Minh',  N'456 Quận 1',       N'Miền Nam');
INSERT INTO Dim_DiaChi VALUES (3, N'Đà Nẵng',      N'789 Hải Châu',     N'Miền Trung');
INSERT INTO Dim_DiaChi VALUES (4, N'Cần Thơ',      N'321 Ninh Kiều',    N'Miền Nam');
INSERT INTO Dim_DiaChi VALUES (5, N'Hải Phòng',    N'654 Lê Chân',      N'Miền Bắc');
GO

-- Dim_VanPhongDaiDien (giống DiaChi)
INSERT INTO Dim_VanPhongDaiDien VALUES (1, N'Hà Nội',       N'123 Hoàn Kiếm',    N'Miền Bắc');
INSERT INTO Dim_VanPhongDaiDien VALUES (2, N'Hồ Chí Minh',  N'456 Quận 1',       N'Miền Nam');
INSERT INTO Dim_VanPhongDaiDien VALUES (3, N'Đà Nẵng',      N'789 Hải Châu',     N'Miền Trung');
INSERT INTO Dim_VanPhongDaiDien VALUES (4, N'Cần Thơ',      N'321 Ninh Kiều',    N'Miền Nam');
INSERT INTO Dim_VanPhongDaiDien VALUES (5, N'Hải Phòng',    N'654 Lê Chân',      N'Miền Bắc');
GO

-- Dim_CuaHang
INSERT INTO Dim_CuaHang VALUES (1, 1, '024-1111-2222');
INSERT INTO Dim_CuaHang VALUES (2, 2, '028-3333-4444');
INSERT INTO Dim_CuaHang VALUES (3, 3, '0236-5555-6666');
INSERT INTO Dim_CuaHang VALUES (4, 4, '0292-7777-8888');
INSERT INTO Dim_CuaHang VALUES (5, 5, '0225-9999-0000');
GO

-- Dim_KhachHang
INSERT INTO Dim_KhachHang VALUES (1, N'Nguyễn Văn An',   '2022-01-10', N'Du lich',  1);
INSERT INTO Dim_KhachHang VALUES (2, N'Trần Thị Bích',   '2022-03-15', N'Buu dien', 2);
INSERT INTO Dim_KhachHang VALUES (3, N'Lê Quốc Cường',   '2022-05-20', N'Du lich',  3);
INSERT INTO Dim_KhachHang VALUES (4, N'Phạm Thu Dung',   '2022-07-08', N'Buu dien', 4);
INSERT INTO Dim_KhachHang VALUES (5, N'Hoàng Minh Đức',  '2022-09-01', N'Ca hai',   5);
INSERT INTO Dim_KhachHang VALUES (6, N'Đinh Thị Hoa',    '2023-01-05', N'Buu dien', 1);
INSERT INTO Dim_KhachHang VALUES (7, N'Vũ Trọng Nam',    '2023-04-12', N'Du lich',  2);
INSERT INTO Dim_KhachHang VALUES (8, N'Bùi Lan Anh',     '2023-06-30', N'Buu dien', 3);
GO

-- Dim_MatHang
INSERT INTO Dim_MatHang VALUES (1, N'Áo thun',       N'L',    300, 150000);
INSERT INTO Dim_MatHang VALUES (2, N'Quần jeans',    N'32',   800, 450000);
INSERT INTO Dim_MatHang VALUES (3, N'Giày thể thao', N'42',   900, 850000);
INSERT INTO Dim_MatHang VALUES (4, N'Túi xách',      N'M',    500, 320000);
INSERT INTO Dim_MatHang VALUES (5, N'Mũ lưỡi trai',  N'Free', 100, 120000);
INSERT INTO Dim_MatHang VALUES (6, N'Áo khoác',      N'XL',   700, 650000);
INSERT INTO Dim_MatHang VALUES (7, N'Dép sandal',    N'38',   400, 280000);
INSERT INTO Dim_MatHang VALUES (8, N'Balo',          N'L',   1200, 550000);
GO

-- Dim_DonDatHang
INSERT INTO Dim_DonDatHang VALUES (1001, '2022-02-10', 1);
INSERT INTO Dim_DonDatHang VALUES (1002, '2022-04-22', 2);
INSERT INTO Dim_DonDatHang VALUES (1003, '2022-06-15', 3);
INSERT INTO Dim_DonDatHang VALUES (1004, '2022-08-30', 4);
INSERT INTO Dim_DonDatHang VALUES (1005, '2022-10-05', 5);
INSERT INTO Dim_DonDatHang VALUES (1006, '2023-01-20', 6);
INSERT INTO Dim_DonDatHang VALUES (1007, '2023-05-11', 7);
INSERT INTO Dim_DonDatHang VALUES (1008, '2023-07-14', 8);
INSERT INTO Dim_DonDatHang VALUES (1009, '2023-09-01', 1);
INSERT INTO Dim_DonDatHang VALUES (1010, '2023-11-25', 2);
INSERT INTO Dim_DonDatHang VALUES (1011, '2024-01-08', 3);
INSERT INTO Dim_DonDatHang VALUES (1012, '2024-03-19', 4);
INSERT INTO Dim_DonDatHang VALUES (1013, '2024-05-23', 5);
INSERT INTO Dim_DonDatHang VALUES (1014, '2024-07-07', 6);
INSERT INTO Dim_DonDatHang VALUES (1015, '2024-09-16', 7);
GO

-- Fact_DatHang (4D)
-- (maTG, maMH, maKH, maTP, soluongdat, tongtien)
INSERT INTO Fact_DatHang VALUES ('20220210',1,1,1,3, 3*150000);
INSERT INTO Fact_DatHang VALUES ('20220210',2,1,1,2, 2*450000);
INSERT INTO Fact_DatHang VALUES ('20220422',3,2,2,1, 1*850000);
INSERT INTO Fact_DatHang VALUES ('20220422',4,2,2,2, 2*320000);
INSERT INTO Fact_DatHang VALUES ('20220615',5,3,3,5, 5*120000);
INSERT INTO Fact_DatHang VALUES ('20220615',1,3,3,4, 4*150000);
INSERT INTO Fact_DatHang VALUES ('20220830',6,4,4,2, 2*650000);
INSERT INTO Fact_DatHang VALUES ('20220830',7,4,4,3, 3*280000);
INSERT INTO Fact_DatHang VALUES ('20221005',8,5,5,1, 1*550000);
INSERT INTO Fact_DatHang VALUES ('20221005',2,5,5,2, 2*450000);
INSERT INTO Fact_DatHang VALUES ('20230120',1,6,1,6, 6*150000);
INSERT INTO Fact_DatHang VALUES ('20230120',3,6,1,2, 2*850000);
INSERT INTO Fact_DatHang VALUES ('20230511',4,7,2,3, 3*320000);
INSERT INTO Fact_DatHang VALUES ('20230511',5,7,2,4, 4*120000);
INSERT INTO Fact_DatHang VALUES ('20230714',6,8,3,1, 1*650000);
INSERT INTO Fact_DatHang VALUES ('20230714',7,8,3,2, 2*280000);
INSERT INTO Fact_DatHang VALUES ('20230901',8,1,4,2, 2*550000);
INSERT INTO Fact_DatHang VALUES ('20230901',1,1,4,3, 3*150000);
INSERT INTO Fact_DatHang VALUES ('20231125',2,2,5,4, 4*450000);
INSERT INTO Fact_DatHang VALUES ('20231125',3,2,5,1, 1*850000);
INSERT INTO Fact_DatHang VALUES ('20240108',4,3,1,2, 2*320000);
INSERT INTO Fact_DatHang VALUES ('20240108',5,3,1,3, 3*120000);
INSERT INTO Fact_DatHang VALUES ('20240319',6,4,2,3, 3*650000);
INSERT INTO Fact_DatHang VALUES ('20240319',7,4,2,1, 1*280000);
INSERT INTO Fact_DatHang VALUES ('20240523',8,5,3,2, 2*550000);
INSERT INTO Fact_DatHang VALUES ('20240523',2,5,3,5, 5*450000);
INSERT INTO Fact_DatHang VALUES ('20240707',1,6,4,4, 4*150000);
INSERT INTO Fact_DatHang VALUES ('20240707',3,6,4,2, 2*850000);
INSERT INTO Fact_DatHang VALUES ('20240916',4,7,5,1, 1*320000);
INSERT INTO Fact_DatHang VALUES ('20240916',5,7,5,6, 6*120000);
GO

-- Fact_DatHang_MatHang_KhachHang_ThoiGian (rollup 3D: bỏ maTP)
INSERT INTO Fact_DatHang_MatHang_KhachHang_ThoiGian
SELECT maTG, maMH, maKH, SUM(soluongdat), SUM(tongtien)
FROM Fact_DatHang
GROUP BY maTG, maMH, maKH;
GO

-- Fact_DatHang_MatHang_ThanhPho_ThoiGian (rollup 3D: bỏ maKH)
INSERT INTO Fact_DatHang_MatHang_ThanhPho_ThoiGian
SELECT maTG, maMH, maTP, SUM(soluongdat), SUM(tongtien)
FROM Fact_DatHang
GROUP BY maTG, maMH, maTP;
GO

-- Fact_HangNhap (3D: kho theo cửa hàng + mặt hàng + thời gian)
INSERT INTO Fact_HangNhap VALUES (1,1,'20220210',50);
INSERT INTO Fact_HangNhap VALUES (1,2,'20220422',30);
INSERT INTO Fact_HangNhap VALUES (1,3,'20220615',20);
INSERT INTO Fact_HangNhap VALUES (2,1,'20220830',40);
INSERT INTO Fact_HangNhap VALUES (2,4,'20221005',60);
INSERT INTO Fact_HangNhap VALUES (2,5,'20230120',100);
INSERT INTO Fact_HangNhap VALUES (3,2,'20230511',25);
INSERT INTO Fact_HangNhap VALUES (3,6,'20230714',35);
INSERT INTO Fact_HangNhap VALUES (4,3,'20230901',15);
INSERT INTO Fact_HangNhap VALUES (4,7,'20231125',45);
INSERT INTO Fact_HangNhap VALUES (5,8,'20240108',30);
INSERT INTO Fact_HangNhap VALUES (5,1,'20240319',55);
GO

-- Fact_HangNhap_MatHang_CuaHang (2D: rollup theo cửa hàng + mặt hàng)
INSERT INTO Fact_HangNhap_MatHang_CuaHang
SELECT maCH, maMH, SUM(soluongtrongkho)
FROM Fact_HangNhap
GROUP BY maCH, maMH;
GO

-- Fact_HangNhap_MatHang_ThoiGian (2D: rollup theo mặt hàng + thời gian)
INSERT INTO Fact_HangNhap_MatHang_ThoiGian
SELECT maMH, maTG, SUM(soluongtrongkho)
FROM Fact_HangNhap
GROUP BY maMH, maTG;
GO

PRINT '=============================================';
PRINT 'HOÀN THÀNH! Đã tạo xong BTL_IDB và BTL_Kho';
PRINT '=============================================';
