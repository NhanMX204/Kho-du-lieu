using Microsoft.AspNetCore.Mvc;
using System;
using System.Collections.Generic;
using System.Data.SqlClient;

/// <summary>
/// Controller xử lý 9 yêu cầu nghiệp vụ từ BTL_IDB và BTL_Kho
/// </summary>
[Route("api/yc")]
[ApiController]
public class YeuCauController : ControllerBase
{
    private readonly string _idb = "Server=(localdb)\\MSSQLLocalDB;Database=BTL_IDB;Trusted_Connection=True;TrustServerCertificate=True;";
    private readonly string _kho = "Server=(localdb)\\MSSQLLocalDB;Database=BTL_Kho;Trusted_Connection=True;TrustServerCertificate=True;";

    // ─────────────────────────────────────────────
    // YÊU CẦU 1: Tìm tất cả các cửa hàng cùng với thành phố, bang,
    //            số điện thoại, mô tả, kích cỡ, trọng lượng, đơn giá
    //            của tất cả các mặt hàng được bán ở kho đó.
    // ─────────────────────────────────────────────
    [HttpGet("1")]
    public IActionResult GetYeuCau1()
    {
        try
        {
            using var conn = new SqlConnection(_idb);
            conn.Open();
            string sql = @"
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
                ORDER BY ch.maCH, mh.maMH
            ";
            using var cmd = new SqlCommand(sql, conn);
            using var reader = cmd.ExecuteReader();
            var result = new List<object>();
            while (reader.Read())
            {
                result.Add(new
                {
                    maCH        = reader["maCH"].ToString(),
                    tenTP       = reader["tenTP"].ToString(),
                    bang        = reader["bang"].ToString(),
                    soDienThoai = reader["sodienthoai"].ToString(),
                    moTa        = reader["mota"].ToString(),
                    kichCo      = reader["kichco"].ToString(),
                    trongLuong  = Convert.ToInt32(reader["trongluong"]),
                    donGia      = Convert.ToInt32(reader["gia"]),
                    soLuong     = Convert.ToInt32(reader["soluong"])
                });
            }
            return Ok(result);
        }
        catch (Exception ex) { return StatusCode(500, "Lỗi YC1: " + ex.Message); }
    }

    // ─────────────────────────────────────────────
    // YÊU CẦU 2: Tìm tất cả các đơn đặt hàng với tên khách hàng
    //            và ngày đặt hàng được thực hiện bởi khách hàng đó.
    // ─────────────────────────────────────────────
    [HttpGet("2")]
    public IActionResult GetYeuCau2()
    {
        try
        {
            using var conn = new SqlConnection(_idb);
            conn.Open();
            string sql = @"
                SELECT
                    d.maDon,
                    k.tenKH,
                    d.ngaydathang
                FROM DonDatHang d
                JOIN KhachHang k ON d.maKH = k.maKH
                ORDER BY d.ngaydathang
            ";
            using var cmd = new SqlCommand(sql, conn);
            using var reader = cmd.ExecuteReader();
            var result = new List<object>();
            while (reader.Read())
            {
                result.Add(new
                {
                    maDon       = reader["maDon"].ToString(),
                    tenKH       = reader["tenKH"].ToString(),
                    ngayDatHang = Convert.ToDateTime(reader["ngaydathang"]).ToString("yyyy-MM-dd")
                });
            }
            return Ok(result);
        }
        catch (Exception ex) { return StatusCode(500, "Lỗi YC2: " + ex.Message); }
    }

    // ─────────────────────────────────────────────
    // YÊU CẦU 3: Tìm tất cả các cửa hàng cùng với tên thành phố
    //            và số điện thoại mà có bán các mặt hàng được đặt
    //            bởi một khách hàng nào đó (truyền maKH qua query).
    // ─────────────────────────────────────────────
    [HttpGet("3")]
    public IActionResult GetYeuCau3([FromQuery] int maKH)
    {
        try
        {
            using var conn = new SqlConnection(_idb);
            conn.Open();
            string sql = @"
                SELECT DISTINCT
                    ch.maCH,
                    tp.tenTP,
                    ch.sodienthoai,
                    mh.mota AS tenMatHang
                FROM DonDatHang d
                JOIN ChiTietDatHang ct ON d.maDon = ct.maDon
                JOIN MatHangLuuKho mlk ON ct.maMH = mlk.maMH
                JOIN CuaHang ch ON mlk.maCH = ch.maCH
                JOIN ThanhPho tp ON ch.maTP = tp.maTP
                JOIN MatHang mh  ON ct.maMH = mh.maMH
                WHERE d.maKH = @maKH
                ORDER BY ch.maCH
            ";
            using var cmd = new SqlCommand(sql, conn);
            cmd.Parameters.AddWithValue("@maKH", maKH);
            using var reader = cmd.ExecuteReader();
            var result = new List<object>();
            while (reader.Read())
            {
                result.Add(new
                {
                    maCH        = reader["maCH"].ToString(),
                    tenTP       = reader["tenTP"].ToString(),
                    soDienThoai = reader["sodienthoai"].ToString(),
                    tenMatHang  = reader["tenMatHang"].ToString()
                });
            }
            return Ok(result);
        }
        catch (Exception ex) { return StatusCode(500, "Lỗi YC3: " + ex.Message); }
    }

    // ─────────────────────────────────────────────
    // YÊU CẦU 4: Tìm địa chỉ văn phòng đại diện với tên thành phố,
    //            bang của tất cả các cửa hàng lưu kho một mặt hàng
    //            nào đó với số lượng trên mức cụ thể.
    //            Query params: maMH, minSoLuong
    // ─────────────────────────────────────────────
    [HttpGet("4")]
    public IActionResult GetYeuCau4([FromQuery] int maMH, [FromQuery] int minSoLuong = 0)
    {
        try
        {
            using var conn = new SqlConnection(_idb);
            conn.Open();
            string sql = @"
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
                WHERE mlk.maMH = @maMH AND mlk.soluong > @minSoLuong
                ORDER BY mlk.soluong DESC
            ";
            using var cmd = new SqlCommand(sql, conn);
            cmd.Parameters.AddWithValue("@maMH", maMH);
            cmd.Parameters.AddWithValue("@minSoLuong", minSoLuong);
            using var reader = cmd.ExecuteReader();
            var result = new List<object>();
            while (reader.Read())
            {
                result.Add(new
                {
                    maCH        = reader["maCH"].ToString(),
                    tenTP       = reader["tenTP"].ToString(),
                    diaChiVP    = reader["diachiVP"].ToString(),
                    bang        = reader["bang"].ToString(),
                    tenMatHang  = reader["tenMatHang"].ToString(),
                    soLuong     = Convert.ToInt32(reader["soluong"])
                });
            }
            return Ok(result);
        }
        catch (Exception ex) { return StatusCode(500, "Lỗi YC4: " + ex.Message); }
    }

    // ─────────────────────────────────────────────
    // YÊU CẦU 5: Với mỗi một đơn đặt hàng của khách, liệt kê các
    //            mặt hàng được đặt cùng với mô tả, mã cửa hàng,
    //            tên thành phố và các cửa hàng có bán mặt hàng đó.
    //            Query param: maDon (optional - nếu không có thì lấy tất cả)
    // ─────────────────────────────────────────────
    [HttpGet("5")]
    public IActionResult GetYeuCau5([FromQuery] int? maDon)
    {
        try
        {
            using var conn = new SqlConnection(_idb);
            conn.Open();
            string sql = @"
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
            ";
            if (maDon.HasValue) sql += " WHERE d.maDon = @maDon";
            sql += " ORDER BY d.maDon, mh.maMH, ch_kho.maCH";

            using var cmd = new SqlCommand(sql, conn);
            if (maDon.HasValue) cmd.Parameters.AddWithValue("@maDon", maDon.Value);
            using var reader = cmd.ExecuteReader();
            var result = new List<object>();
            while (reader.Read())
            {
                result.Add(new
                {
                    maDon           = reader["maDon"].ToString(),
                    tenKH           = reader["tenKH"].ToString(),
                    ngayDatHang     = Convert.ToDateTime(reader["ngaydathang"]).ToString("yyyy-MM-dd"),
                    tenMatHang      = reader["tenMatHang"].ToString(),
                    soLuongDat      = Convert.ToInt32(reader["soluongdat"]),
                    maCH_DatHang    = reader["maCH_DatHang"].ToString(),
                    tenTP_DatHang   = reader["tenTP_DatHang"].ToString(),
                    maCH_LuuKho     = reader["maCH_LuuKho"].ToString(),
                    tenTP_LuuKho    = reader["tenTP_LuuKho"].ToString(),
                    soLuongKho      = Convert.ToInt32(reader["soLuongKho"])
                });
            }
            return Ok(result);
        }
        catch (Exception ex) { return StatusCode(500, "Lỗi YC5: " + ex.Message); }
    }

    // ─────────────────────────────────────────────
    // YÊU CẦU 6: Tìm thành phố và bang mà một khách hàng nào đó
    //            sinh sống. Query param: maKH
    // ─────────────────────────────────────────────
    [HttpGet("6")]
    public IActionResult GetYeuCau6([FromQuery] int maKH)
    {
        try
        {
            using var conn = new SqlConnection(_idb);
            conn.Open();
            string sql = @"
                SELECT k.tenKH, tp.tenTP, tp.bang
                FROM KhachHang k
                JOIN ThanhPho tp ON k.maTP = tp.maTP
                WHERE k.maKH = @maKH
            ";
            using var cmd = new SqlCommand(sql, conn);
            cmd.Parameters.AddWithValue("@maKH", maKH);
            using var reader = cmd.ExecuteReader();
            if (reader.Read())
            {
                return Ok(new
                {
                    tenKH = reader["tenKH"].ToString(),
                    tenTP = reader["tenTP"].ToString(),
                    bang  = reader["bang"].ToString()
                });
            }
            return NotFound("Không tìm thấy khách hàng.");
        }
        catch (Exception ex) { return StatusCode(500, "Lỗi YC6: " + ex.Message); }
    }

    // ─────────────────────────────────────────────
    // YÊU CẦU 7: Tìm mức độ tồn kho của một mặt hàng cụ thể tại
    //            tất cả các cửa hàng ở một thành phố cụ thể.
    //            Query params: maMH, maTP
    // ─────────────────────────────────────────────
    [HttpGet("7")]
    public IActionResult GetYeuCau7([FromQuery] int maMH, [FromQuery] int maTP)
    {
        try
        {
            using var conn = new SqlConnection(_idb);
            conn.Open();
            string sql = @"
                SELECT
                    ch.maCH,
                    tp.tenTP,
                    tp.bang,
                    mh.mota        AS tenMatHang,
                    mlk.soluong    AS tonKho
                FROM MatHangLuuKho mlk
                JOIN CuaHang ch ON mlk.maCH = ch.maCH
                JOIN ThanhPho tp ON ch.maTP = tp.maTP
                JOIN MatHang  mh ON mlk.maMH = mh.maMH
                WHERE mlk.maMH = @maMH AND ch.maTP = @maTP
                ORDER BY mlk.soluong DESC
            ";
            using var cmd = new SqlCommand(sql, conn);
            cmd.Parameters.AddWithValue("@maMH", maMH);
            cmd.Parameters.AddWithValue("@maTP", maTP);
            using var reader = cmd.ExecuteReader();
            var result = new List<object>();
            while (reader.Read())
            {
                result.Add(new
                {
                    maCH       = reader["maCH"].ToString(),
                    tenTP      = reader["tenTP"].ToString(),
                    bang       = reader["bang"].ToString(),
                    tenMatHang = reader["tenMatHang"].ToString(),
                    tonKho     = Convert.ToInt32(reader["tonKho"])
                });
            }
            return Ok(result);
        }
        catch (Exception ex) { return StatusCode(500, "Lỗi YC7: " + ex.Message); }
    }

    // ─────────────────────────────────────────────
    // YÊU CẦU 8: Tìm các mặt hàng, số lượng đặt, khách hàng,
    //            cửa hàng và thành phố của một đơn đặt hàng.
    //            Query param: maDon
    // ─────────────────────────────────────────────
    [HttpGet("8")]
    public IActionResult GetYeuCau8([FromQuery] int maDon)
    {
        try
        {
            using var conn = new SqlConnection(_idb);
            conn.Open();
            string sql = @"
                SELECT
                    d.maDon,
                    k.tenKH,
                    d.ngaydathang,
                    ch.maCH,
                    tp.tenTP,
                    mh.mota        AS tenMatHang,
                    mh.kichco,
                    ct.soluongdat,
                    (ct.soluongdat * mh.gia) AS thanhTien
                FROM DonDatHang d
                JOIN KhachHang k       ON d.maKH = k.maKH
                JOIN CuaHang   ch      ON d.maCH = ch.maCH
                JOIN ThanhPho  tp      ON ch.maTP = tp.maTP
                JOIN ChiTietDatHang ct ON d.maDon = ct.maDon
                JOIN MatHang   mh      ON ct.maMH = mh.maMH
                WHERE d.maDon = @maDon
                ORDER BY mh.maMH
            ";
            using var cmd = new SqlCommand(sql, conn);
            cmd.Parameters.AddWithValue("@maDon", maDon);
            using var reader = cmd.ExecuteReader();
            var result = new List<object>();
            while (reader.Read())
            {
                result.Add(new
                {
                    maDon       = reader["maDon"].ToString(),
                    tenKH       = reader["tenKH"].ToString(),
                    ngayDatHang = Convert.ToDateTime(reader["ngaydathang"]).ToString("yyyy-MM-dd"),
                    maCH        = reader["maCH"].ToString(),
                    tenTP       = reader["tenTP"].ToString(),
                    tenMatHang  = reader["tenMatHang"].ToString(),
                    kichCo      = reader["kichco"].ToString(),
                    soLuongDat  = Convert.ToInt32(reader["soluongdat"]),
                    thanhTien   = Convert.ToInt64(reader["thanhTien"])
                });
            }
            return Ok(result);
        }
        catch (Exception ex) { return StatusCode(500, "Lỗi YC8: " + ex.Message); }
    }

    // ─────────────────────────────────────────────
    // YÊU CẦU 9: Tìm các khách hàng du lịch, khách hàng đặt theo
    //            đường bưu điện và khách hàng thuộc cả hai loại.
    // ─────────────────────────────────────────────
    [HttpGet("9")]
    public IActionResult GetYeuCau9()
    {
        try
        {
            using var conn = new SqlConnection(_idb);
            conn.Open();

            // Du lịch
            var duLich = new List<object>();
            using (var cmd = new SqlCommand(@"
                SELECT k.maKH, k.tenKH, dl.huongDanVien
                FROM KhachHangDuLich dl
                JOIN KhachHang k ON dl.maKH = k.maKH
                ORDER BY k.maKH", conn))
            using (var r = cmd.ExecuteReader())
                while (r.Read())
                    duLich.Add(new { maKH = r["maKH"].ToString(), tenKH = r["tenKH"].ToString(), info = r["huongDanVien"].ToString() });

            // Bưu điện
            var buuDien = new List<object>();
            using (var cmd = new SqlCommand(@"
                SELECT k.maKH, k.tenKH, bd.diaChiThu
                FROM KhachHangBuuDien bd
                JOIN KhachHang k ON bd.maKH = k.maKH
                ORDER BY k.maKH", conn))
            using (var r = cmd.ExecuteReader())
                while (r.Read())
                    buuDien.Add(new { maKH = r["maKH"].ToString(), tenKH = r["tenKH"].ToString(), info = r["diaChiThu"].ToString() });

            // Cả hai
            var caHai = new List<object>();
            using (var cmd = new SqlCommand(@"
                SELECT k.maKH, k.tenKH
                FROM KhachHang k
                WHERE k.maKH IN (SELECT maKH FROM KhachHangDuLich)
                  AND k.maKH IN (SELECT maKH FROM KhachHangBuuDien)
                ORDER BY k.maKH", conn))
            using (var r = cmd.ExecuteReader())
                while (r.Read())
                    caHai.Add(new { maKH = r["maKH"].ToString(), tenKH = r["tenKH"].ToString() });

            return Ok(new { duLich, buuDien, caHai });
        }
        catch (Exception ex) { return StatusCode(500, "Lỗi YC9: " + ex.Message); }
    }

    // ─────────────────────────────────────────────
    // Helper: lấy danh sách khách hàng (dùng bởi YC3,6)
    // ─────────────────────────────────────────────
    [HttpGet("customers")]
    public IActionResult GetCustomers()
    {
        try
        {
            using var conn = new SqlConnection(_idb);
            conn.Open();
            string sql = "SELECT maKH, tenKH FROM KhachHang ORDER BY maKH";
            using var cmd = new SqlCommand(sql, conn);
            using var reader = cmd.ExecuteReader();
            var result = new List<object>();
            while (reader.Read())
                result.Add(new { maKH = reader["maKH"].ToString(), tenKH = reader["tenKH"].ToString() });
            return Ok(result);
        }
        catch (Exception ex) { return StatusCode(500, ex.Message); }
    }

    // Helper: lấy danh sách mặt hàng (dùng bởi YC4,7)
    [HttpGet("mathang")]
    public IActionResult GetMatHang()
    {
        try
        {
            using var conn = new SqlConnection(_idb);
            conn.Open();
            string sql = "SELECT maMH, mota FROM MatHang ORDER BY maMH";
            using var cmd = new SqlCommand(sql, conn);
            using var reader = cmd.ExecuteReader();
            var result = new List<object>();
            while (reader.Read())
                result.Add(new { maMH = reader["maMH"].ToString(), mota = reader["mota"].ToString() });
            return Ok(result);
        }
        catch (Exception ex) { return StatusCode(500, ex.Message); }
    }

    // Helper: lấy danh sách thành phố (dùng bởi YC7)
    [HttpGet("thanhpho")]
    public IActionResult GetThanhPho()
    {
        try
        {
            using var conn = new SqlConnection(_idb);
            conn.Open();
            string sql = "SELECT maTP, tenTP FROM ThanhPho ORDER BY maTP";
            using var cmd = new SqlCommand(sql, conn);
            using var reader = cmd.ExecuteReader();
            var result = new List<object>();
            while (reader.Read())
                result.Add(new { maTP = reader["maTP"].ToString(), tenTP = reader["tenTP"].ToString() });
            return Ok(result);
        }
        catch (Exception ex) { return StatusCode(500, ex.Message); }
    }

    // Helper: lấy danh sách đơn đặt hàng (dùng bởi YC5,8)
    [HttpGet("donhang")]
    public IActionResult GetDonHang()
    {
        try
        {
            using var conn = new SqlConnection(_idb);
            conn.Open();
            string sql = @"
                SELECT d.maDon, k.tenKH, d.ngaydathang
                FROM DonDatHang d JOIN KhachHang k ON d.maKH=k.maKH
                ORDER BY d.maDon";
            using var cmd = new SqlCommand(sql, conn);
            using var reader = cmd.ExecuteReader();
            var result = new List<object>();
            while (reader.Read())
                result.Add(new
                {
                    maDon = reader["maDon"].ToString(),
                    tenKH = reader["tenKH"].ToString(),
                    ngayDatHang = Convert.ToDateTime(reader["ngaydathang"]).ToString("yyyy-MM-dd")
                });
            return Ok(result);
        }
        catch (Exception ex) { return StatusCode(500, ex.Message); }
    }
}
