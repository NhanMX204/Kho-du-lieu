import { Link, useLocation } from 'react-router';

const navItems = [
    {
        section: 'Tổng Quan',
        items: [
            { to: '/', icon: '🏠', label: 'Trang Chủ' },
        ]
    },
    {
        section: 'Phân Tích OLAP',
        items: [
            { to: '/factHN', icon: '📦', label: 'Hàng Nhập Kho' },
            { to: '/factDH', icon: '📊', label: 'Phân Tích Đặt Hàng' },
        ]
    },
    {
        section: '9 Yêu Cầu Nghiệp Vụ',
        items: [
            { to: '/yc/1', icon: '①', label: 'CH & Mặt Hàng Trong Kho' },
            { to: '/yc/2', icon: '②', label: 'Tất Cả Đơn Đặt Hàng' },
            { to: '/yc/3', icon: '③', label: 'CH Bán MH Của KH' },
            { to: '/yc/4', icon: '④', label: 'VP Đại Diện CH Lưu Kho' },
            { to: '/yc/5', icon: '⑤', label: 'Chi Tiết Đơn (MH + CH + TP)' },
            { to: '/yc/6', icon: '⑥', label: 'Vị Trí Khách Hàng' },
            { to: '/yc/7', icon: '⑦', label: 'Tồn Kho Theo Thành Phố' },
            { to: '/yc/8', icon: '⑧', label: 'Chi Tiết Đơn Đầy Đủ' },
            { to: '/yc/9', icon: '⑨', label: 'Phân Loại Khách Hàng' },
        ]
    }
];

export const Sidebar = () => {
    const location = useLocation();

    return (
        <aside className="sidebar">
            {/* Brand */}
            <div className="sidebar-brand">
                <div className="sidebar-logo">K</div>
                <div className="sidebar-brand-text">
                    <div className="sidebar-brand-name">KhoDL</div>
                    <div className="sidebar-brand-sub">Data Warehouse BI</div>
                </div>
            </div>

            {/* Navigation */}
            <nav className="sidebar-nav">
                {navItems.map((section) => (
                    <div key={section.section}>
                        <div className="sidebar-section-label">{section.section}</div>
                        {section.items.map((item) => (
                            <Link
                                key={item.to}
                                to={item.to}
                                className={`sidebar-link ${location.pathname === item.to ? 'active' : ''}`}
                            >
                                <span className="sidebar-icon" style={{ fontStyle: 'normal' }}>{item.icon}</span>
                                <span>{item.label}</span>
                            </Link>
                        ))}
                    </div>
                ))}
            </nav>

            {/* Footer */}
            <div className="sidebar-footer">
                <div className="sidebar-footer-info">
                    <div className="sidebar-footer-dot"></div>
                    <div className="sidebar-footer-text">
                        <strong>API Đang Hoạt Động</strong>
                        localhost:5262
                    </div>
                </div>
            </div>
        </aside>
    );
};

export default Sidebar;
