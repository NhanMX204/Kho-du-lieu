import { Link } from 'react-router';

const ycCards = [
    { to: '/yc/1', icon: '①', label: 'YC1 — Cửa Hàng & Mặt Hàng', desc: 'CH cùng TP, bang, SĐT, mô tả, kích cỡ, trọng lượng, đơn giá', color: 'rgba(99,102,241,0.15)' },
    { to: '/yc/2', icon: '②', label: 'YC2 — Tất Cả Đơn Đặt Hàng', desc: 'Đơn đặt hàng với tên KH và ngày đặt hàng', color: 'rgba(6,182,212,0.15)' },
    { to: '/yc/3', icon: '③', label: 'YC3 — CH Bán MH Của KH', desc: 'CH (TP + SĐT) có bán các MH được đặt bởi một KH cụ thể', color: 'rgba(16,185,129,0.15)' },
    { to: '/yc/4', icon: '④', label: 'YC4 — VP Đại Diện CH Lưu Kho', desc: 'ĐC văn phòng đại diện (TP, bang) của CH lưu kho MH > mức N', color: 'rgba(245,158,11,0.15)' },
    { to: '/yc/5', icon: '⑤', label: 'YC5 — MH Đặt + CH + TP', desc: 'MH được đặt trong đơn, mô tả, mã CH, tên TP, CH có bán MH đó', color: 'rgba(139,92,246,0.15)' },
    { to: '/yc/6', icon: '⑥', label: 'YC6 — Vị Trí Khách Hàng', desc: 'Thành phố và bang mà một khách hàng sinh sống', color: 'rgba(239,68,68,0.15)' },
    { to: '/yc/7', icon: '⑦', label: 'YC7 — Tồn Kho Theo TP', desc: 'Mức tồn kho của MH tại tất cả CH ở một thành phố cụ thể', color: 'rgba(236,72,153,0.15)' },
    { to: '/yc/8', icon: '⑧', label: 'YC8 — Chi Tiết Đơn Đầy Đủ', desc: 'Mặt hàng, SL đặt, KH, cửa hàng, thành phố của một đơn hàng', color: 'rgba(20,184,166,0.15)' },
    { to: '/yc/9', icon: '⑨', label: 'YC9 — Phân Loại Khách Hàng', desc: 'KH du lịch, KH bưu điện và KH thuộc cả hai loại', color: 'rgba(132,204,22,0.15)' },
];

const olapCards = [
    { to: '/factHN', icon: '📦', label: 'Hàng Nhập Kho', desc: 'Tồn kho theo MH / CH từ SSAS OLAP', color: 'rgba(16,185,129,0.15)' },
    { to: '/factDH', icon: '📊', label: 'Phân Tích Đặt Hàng', desc: 'Biểu đồ SL đặt hàng theo Năm/Quý/Tháng/Ngày', color: 'rgba(99,102,241,0.15)' },
];

const stats = [
    { icon: '🏪', label: 'Cơ Sở Dữ Liệu', value: '2 DB', color: 'purple' },
    { icon: '📐', label: 'OLAP Cubes', value: '2 Cubes', color: 'cyan' },
    { icon: '⚡', label: 'API Endpoints', value: '20+', color: 'green' },
    { icon: '📋', label: 'Yêu Cầu NV', value: '9 YC', color: 'amber' },
];

export const HomePage = () => {
    return (
        <div style={{ maxWidth: 1000, margin: '0 auto' }}>
            {/* Hero */}
            <div className="home-hero">
                <h1 className="home-hero-title">KhoDL Dashboard</h1>
                <p className="home-hero-sub">
                    Hệ thống phân tích kho dữ liệu — Data Warehouse &amp; OLAP Business Intelligence
                </p>
                <div className="stat-cards-grid" style={{ maxWidth: 720, margin: '0 auto 32px' }}>
                    {stats.map((s) => (
                        <div className="stat-card" key={s.label}>
                            <div className={`stat-icon ${s.color}`}>{s.icon}</div>
                            <div className="stat-info">
                                <div className="stat-value">{s.value}</div>
                                <div className="stat-label">{s.label}</div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* OLAP Section */}
            <div style={{ marginBottom: 32 }}>
                <div style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 12 }}>
                    📡 Phân Tích OLAP
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 14 }}>
                    {olapCards.map(card => (
                        <Link key={card.to} to={card.to} className="home-nav-card" style={{ textDecoration: 'none' }}>
                            <div className="home-nav-icon" style={{ background: card.color, fontSize: '1.4rem' }}>{card.icon}</div>
                            <div className="home-nav-info">
                                <div className="home-nav-label">{card.label}</div>
                                <div className="home-nav-desc">{card.desc}</div>
                            </div>
                            <span className="home-nav-arrow">→</span>
                        </Link>
                    ))}
                </div>
            </div>

            {/* 9 YC Section */}
            <div>
                <div style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 12 }}>
                    📋 9 Yêu Cầu Nghiệp Vụ · BTL_IDB
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 12 }}>
                    {ycCards.map(card => (
                        <Link key={card.to} to={card.to} className="home-nav-card" style={{ textDecoration: 'none' }}>
                            <div className="home-nav-icon" style={{ background: card.color, fontSize: '1.2rem', fontStyle: 'normal' }}>{card.icon}</div>
                            <div className="home-nav-info">
                                <div className="home-nav-label" style={{ fontSize: '0.9rem' }}>{card.label}</div>
                                <div className="home-nav-desc">{card.desc}</div>
                            </div>
                            <span className="home-nav-arrow">→</span>
                        </Link>
                    ))}
                </div>
            </div>

            <div style={{ marginTop: 36, textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.75rem', paddingBottom: 24 }}>
                BTL_IDB · BTL_Kho · BTL_Kho_OLAP_Multi &mdash; ASP.NET Core 8 + React 19 + Recharts
            </div>
        </div>
    );
};

export default HomePage;
