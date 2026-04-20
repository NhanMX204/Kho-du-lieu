import { useLocation } from 'react-router';
import { Sidebar } from './Sidebar';

const routeTitles = {
    '/':           { label: 'Trang Chủ', sub: 'Dashboard' },
    '/factHN':     { label: 'Hàng Nhập Kho', sub: 'Phân tích tồn kho OLAP' },
    '/factDH':     { label: 'Phân Tích Đặt Hàng', sub: 'Biểu đồ doanh số OLAP' },
    '/yc/1':       { label: 'YC1 — Cửa Hàng & Mặt Hàng', sub: 'Tất cả CH cùng thông tin MH' },
    '/yc/2':       { label: 'YC2 — Tất Cả Đơn Đặt Hàng', sub: 'Đơn hàng với tên KH và ngày đặt' },
    '/yc/3':       { label: 'YC3 — CH Bán MH Của KH', sub: 'CH có bán MH được đặt bởi KH' },
    '/yc/4':       { label: 'YC4 — VP Đại Diện CH Lưu Kho', sub: 'Địa chỉ VP đại diện theo MH và số lượng' },
    '/yc/5':       { label: 'YC5 — MH Đặt + CH + TP', sub: 'Liệt kê MH đặt với CH và TP' },
    '/yc/6':       { label: 'YC6 — Vị Trí Khách Hàng', sub: 'Thành phố và bang nơi KH sinh sống' },
    '/yc/7':       { label: 'YC7 — Tồn Kho Theo Thành Phố', sub: 'SL tồn kho MH tại CH trong TP cụ thể' },
    '/yc/8':       { label: 'YC8 — Chi Tiết Đơn Hàng', sub: 'MH, SL đặt, KH, CH, TP của đơn' },
    '/yc/9':       { label: 'YC9 — Phân Loại Khách Hàng', sub: 'Du lịch / Bưu điện / Cả hai loại' },
};

export const Layout = ({ children }) => {
    const location = useLocation();
    const route = routeTitles[location.pathname] || { label: 'KhoDL', sub: 'Dashboard' };

    return (
        <div className="app-layout">
            <Sidebar />
            <div className="app-main">
                <header className="app-header">
                    <div className="header-title">
                        <span>{route.label}</span>
                        {route.sub && ` — ${route.sub}`}
                    </div>
                    <div className="header-right">
                        <span className="header-badge">📡 BTL Kho — OLAP</span>
                    </div>
                </header>
                <main className="page-content">
                    {children}
                </main>
            </div>
        </div>
    );
};

export default Layout;
