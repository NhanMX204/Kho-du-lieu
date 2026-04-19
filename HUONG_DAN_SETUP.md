# HƯỚNG DẪN SETUP DỰ ÁN KHO DỮ LIỆU

## BƯỚC 1: Chạy script tạo database

1. Mở **SQL Server Management Studio (SSMS)**
2. Kết nối vào SQL Server của bạn
3. Mở file `BTL_Kho_SETUP.sql` (ở root của project)
4. Nhấn **F5** hoặc **Execute** để chạy toàn bộ
5. Kết quả: tạo xong 2 database `BTL_IDB` và `BTL_Kho`

---

## BƯỚC 2: Đổi tên server trong code

> Tìm tất cả chỗ `DANGNGUYEN\SERVER_MULTI_01` và thay bằng tên SQL Server của bạn.
> Nếu dùng SQL Server local mặc định thì thay bằng `localhost` hoặc `.\SQLEXPRESS`

### Cách tìm tên server của bạn:
Chạy lệnh này trong SSMS:
```sql
SELECT @@SERVERNAME
```

### Các file cần đổi:

#### 1. `KhoDL/Controllers/FactDatHangController.cs` (dòng 11-12)
```csharp
// ĐỔI TỪ:
private readonly string _connectionStringSQL = "Server=DangNguyen\\SERVER_MULTI_01;Database=BTL_Kho;Trusted_Connection=True;";
private readonly string _connectionString    = "Data Source=DangNguyen\\SERVER_MULTI_01;Catalog=BTL_Kho_OLAP_Multi;Integrated Security=SSPI;";

// THÀNH (ví dụ nếu dùng localhost):
private readonly string _connectionStringSQL = "Server=localhost;Database=BTL_Kho;Trusted_Connection=True;";
private readonly string _connectionString    = "Data Source=localhost;Catalog=BTL_Kho_OLAP_Multi;Integrated Security=SSPI;";
```

#### 2. `KhoDL/Controllers/SsasController.cs` (dòng 16, 56, 113)
```csharp
// ĐỔI TỪ:
string connStr = "Data Source=DANGNGUYEN\\SERVER_MULTI_01;Catalog=BTL_Kho_OLAP_Multi";
string _connectionString = "Server=DangNguyen\\SERVER_MULTI_01;Database=BTL_IDB;Trusted_Connection=True;";

// THÀNH:
string connStr = "Data Source=localhost;Catalog=BTL_Kho_OLAP_Multi";
string _connectionString = "Server=localhost;Database=BTL_IDB;Trusted_Connection=True;";
```

#### 3. `KhoDL/Controllers/CustomerController.cs` và các controller khác
- Tìm kiếm `DANGNGUYEN` trong toàn project bằng Ctrl+Shift+F trong VS
- Thay tất cả bằng tên server của bạn

#### 4. `LoadData/KhoDL/KhoDL/*.conmgr` (2 file)
- Mở bằng Visual Studio → SSIS Designer
- Đổi server name trong Connection Manager

#### 5. `Cubes/BTL_Kho_OLAP_Multi/BTL_Kho_OLAP_Multi/BTL Kho.ds`
- Mở bằng Visual Studio → SSAS Designer
- Đổi Data Source connection string

---

## BƯỚC 3: Chạy Backend API

```powershell
cd d:\KhoDL-backend\KhoDL
dotnet run
```
API chạy tại: `https://localhost:7xxx` (xem cổng trong terminal)
Swagger UI: `https://localhost:7xxx/swagger`

---

## BƯỚC 4: Chạy Frontend React

```powershell
cd d:\KhoDL-backend\Dashboard\btl_kho_react
npm install
npm run dev
```
Mở trình duyệt: `http://localhost:5173`

---

## LƯU Ý VỀ SSAS (Cubes)

Nếu **KHÔNG có SSAS** cài trên máy, các API dùng MDX query sẽ bị lỗi.
Các API dùng SQL thuần (không cần SSAS) vẫn chạy được:
- `/api/factdathang/nam-soluong`
- `/api/factdathang/quy-soluong`
- `/api/factdathang/thang-soluong`
- `/api/factdathang/ngay-soluong`
- `/api/ssas/yc2`

Các API cần SSAS (MDX):
- `/api/factdathang/mh-soluong`
- `/api/factdathang/bang-tongtien`
- `/api/factdathang/thanhpho-tongtien`
- `/api/ssas/doanhthu`
- `/api/ssas/yc1`
