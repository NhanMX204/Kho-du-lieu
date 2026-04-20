import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_BASE = 'http://localhost:5262';

const CustomerOrderList = () => {
    const [customers, setCustomers] = useState([]);
    const [orders, setOrders] = useState([]);
    const [selectedCustomer, setSelectedCustomer] = useState(null);
    const [search, setSearch] = useState('');
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(false);
    const [ordersLoading, setOrdersLoading] = useState(false);

    useEffect(() => {
        setLoading(true);
        axios.get(`${API_BASE}/api/order/customers`)
            .then(res => setCustomers(res.data))
            .catch(() => setError('Không thể tải danh sách khách hàng.'))
            .finally(() => setLoading(false));
    }, []);

    const handleSelectCustomer = async (customer) => {
        setSelectedCustomer(customer);
        setOrdersLoading(true);
        setOrders([]);
        try {
            const res = await axios.get(`${API_BASE}/api/order/orders/customer/${customer.MaKH || customer.maKH}`);
            setOrders(res.data);
        } catch {
            setError('Không thể tải đơn hàng.');
        } finally {
            setOrdersLoading(false);
        }
    };

    const filteredCustomers = customers.filter(c =>
        (c.TenKH || c.tenKH || '').toLowerCase().includes(search.toLowerCase()) ||
        (c.MaKH || c.maKH || '').toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div>
            <div className="page-header">
                <div className="page-header-left">
                    <h1 className="page-title">🛒 Đơn Đặt Hàng Khách Hàng</h1>
                    <p className="page-subtitle">Yêu cầu 2 · BTL_IDB · DonDatHang JOIN KhachHang</p>
                </div>
            </div>

            {error && <div className="alert-modern danger"><span>⚠️</span> {error}</div>}

            <div className="grid-2">
                {/* Customer List */}
                <div className="chart-card" style={{ maxHeight: 600, display: 'flex', flexDirection: 'column' }}>
                    <div className="chart-card-header">
                        <div className="chart-card-title">
                            <span className="title-icon">👤</span>Danh Sách Khách Hàng
                        </div>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{customers.length} KH</span>
                    </div>

                    {/* Search */}
                    <div className="search-bar" style={{ marginBottom: 12 }}>
                        <span className="search-icon">🔍</span>
                        <input
                            placeholder="Tìm theo tên hoặc mã KH..."
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                        />
                    </div>

                    {loading ? (
                        <div className="loading-container">
                            <div className="spinner-modern"></div>
                            <span>Đang tải...</span>
                        </div>
                    ) : (
                        <div style={{ flex: 1, overflowY: 'auto' }}>
                            <div className="table-modern-wrapper">
                                <table className="table-modern">
                                    <thead>
                                        <tr>
                                            <th>Mã KH</th>
                                            <th>Tên Khách Hàng</th>
                                            <th>Ngày ĐH đầu</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filteredCustomers.map((c, i) => {
                                            const maKH = c.MaKH || c.maKH;
                                            const tenKH = c.TenKH || c.tenKH;
                                            const ngay = c.NgayDatHangDauTien || c.ngayDatHangDauTien;
                                            const isSelected = selectedCustomer && (selectedCustomer.MaKH || selectedCustomer.maKH) === maKH;
                                            return (
                                                <tr
                                                    key={i}
                                                    onClick={() => handleSelectCustomer(c)}
                                                    style={{
                                                        cursor: 'pointer',
                                                        background: isSelected ? 'rgba(99,102,241,0.1)' : undefined,
                                                        borderLeft: isSelected ? '3px solid var(--brand-primary)' : '3px solid transparent',
                                                    }}
                                                >
                                                    <td><span className="table-badge purple">{maKH}</span></td>
                                                    <td style={{ fontWeight: 500 }}>{tenKH}</td>
                                                    <td style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>{ngay || '—'}</td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </div>

                {/* Orders Panel */}
                <div className="chart-card" style={{ maxHeight: 600, display: 'flex', flexDirection: 'column' }}>
                    <div className="chart-card-header">
                        <div>
                            <div className="chart-card-title">
                                <span className="title-icon">📋</span>
                                {selectedCustomer
                                    ? `Đơn Hàng — ${selectedCustomer.TenKH || selectedCustomer.tenKH}`
                                    : 'Chọn Khách Hàng'}
                            </div>
                            {selectedCustomer && (
                                <div className="chart-card-sub">
                                    Mã: {selectedCustomer.MaKH || selectedCustomer.maKH} · {orders.length} đơn
                                </div>
                            )}
                        </div>
                    </div>

                    {!selectedCustomer ? (
                        <div className="empty-state">
                            <div className="empty-state-icon">👈</div>
                            <div className="empty-state-text">Nhấn vào một khách hàng để xem đơn hàng</div>
                        </div>
                    ) : ordersLoading ? (
                        <div className="loading-container">
                            <div className="spinner-modern"></div>
                            <span>Đang tải đơn hàng...</span>
                        </div>
                    ) : orders.length === 0 ? (
                        <div className="empty-state">
                            <div className="empty-state-icon">📭</div>
                            <div className="empty-state-text">Khách hàng này chưa có đơn hàng</div>
                        </div>
                    ) : (
                        <div style={{ flex: 1, overflowY: 'auto' }}>
                            <div className="table-modern-wrapper">
                                <table className="table-modern">
                                    <thead>
                                        <tr>
                                            <th>#</th>
                                            <th>Mã Đơn</th>
                                            <th>Tên KH</th>
                                            <th>Ngày Đặt Hàng</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {orders.map((o, i) => (
                                            <tr key={i}>
                                                <td style={{ color: 'var(--text-muted)' }}>{i + 1}</td>
                                                <td><span className="table-badge cyan">{o.MaDon || o.maDon}</span></td>
                                                <td>{o.TenKH || o.tenKH}</td>
                                                <td style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>
                                                    📅 {o.NgayDatHang || o.ngayDatHang}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default CustomerOrderList;