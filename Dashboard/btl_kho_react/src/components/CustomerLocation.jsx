import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_BASE = 'http://localhost:5262';

const CustomerLocation = () => {
    const [customers, setCustomers] = useState([]);
    const [selected, setSelected] = useState(null);
    const [location, setLocation] = useState(null);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(false);
    const [locLoading, setLocLoading] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        setLoading(true);
        axios.get(`${API_BASE}/api/customer/customers`)
            .then(res => setCustomers(res.data))
            .catch(() => setError('Không thể tải danh sách khách hàng.'))
            .finally(() => setLoading(false));
    }, []);

    const handleSelect = async (customer) => {
        setSelected(customer);
        setLocation(null);
        setLocLoading(true);
        try {
            const maKH = customer.maKH || customer.MaKH;
            const res = await axios.get(`${API_BASE}/api/customer/${maKH}/location`);
            setLocation(res.data);
        } catch {
            setError('Không tìm được địa điểm cho khách hàng này.');
        } finally {
            setLocLoading(false);
        }
    };

    const filtered = customers.filter(c =>
        (c.tenKH || '').toLowerCase().includes(search.toLowerCase()) ||
        (c.maKH || '').toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div>
            <div className="page-header">
                <div className="page-header-left">
                    <h1 className="page-title">📍 Vị Trí Khách Hàng</h1>
                    <p className="page-subtitle">Yêu cầu 6 · BTL_IDB · KhachHang JOIN ThanhPho</p>
                </div>
            </div>

            {error && <div className="alert-modern danger" onClick={() => setError(null)} style={{ cursor: 'pointer' }}><span>⚠️</span> {error} <span style={{ marginLeft: 'auto' }}>✕</span></div>}

            <div className="grid-2">
                {/* Customer List */}
                <div className="chart-card" style={{ maxHeight: 560, display: 'flex', flexDirection: 'column' }}>
                    <div className="chart-card-header">
                        <div className="chart-card-title">
                            <span className="title-icon">👥</span>Danh Sách Khách Hàng
                        </div>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{customers.length} KH</span>
                    </div>

                    <div className="search-bar" style={{ marginBottom: 12 }}>
                        <span className="search-icon">🔍</span>
                        <input
                            placeholder="Tìm tên hoặc mã KH..."
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                        />
                    </div>

                    {loading ? (
                        <div className="loading-container">
                            <div className="spinner-modern"></div>
                        </div>
                    ) : (
                        <div style={{ flex: 1, overflowY: 'auto' }}>
                            <div className="table-modern-wrapper">
                                <table className="table-modern">
                                    <thead>
                                        <tr>
                                            <th>Mã KH</th>
                                            <th>Tên Khách Hàng</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filtered.map((c, i) => {
                                            const isSelected = selected?.maKH === c.maKH;
                                            return (
                                                <tr
                                                    key={i}
                                                    onClick={() => handleSelect(c)}
                                                    style={{
                                                        cursor: 'pointer',
                                                        background: isSelected ? 'rgba(99,102,241,0.1)' : undefined,
                                                        borderLeft: isSelected ? '3px solid var(--brand-primary)' : '3px solid transparent',
                                                    }}
                                                >
                                                    <td><span className="table-badge purple">{c.maKH}</span></td>
                                                    <td style={{ fontWeight: 500 }}>{c.tenKH}</td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </div>

                {/* Location Detail */}
                <div className="chart-card">
                    <div className="chart-card-header">
                        <div className="chart-card-title">
                            <span className="title-icon">🗺️</span>Thông Tin Địa Điểm
                        </div>
                    </div>

                    {!selected ? (
                        <div className="empty-state">
                            <div className="empty-state-icon">👈</div>
                            <div className="empty-state-text">Chọn một khách hàng để xem địa điểm</div>
                        </div>
                    ) : locLoading ? (
                        <div className="loading-container">
                            <div className="spinner-modern"></div>
                        </div>
                    ) : location ? (
                        <div style={{ padding: '8px 0' }}>
                            {/* Customer name */}
                            <div style={{
                                background: 'rgba(99,102,241,0.08)',
                                border: '1px solid rgba(99,102,241,0.2)',
                                borderRadius: 12,
                                padding: '20px 24px',
                                marginBottom: 16,
                            }}>
                                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 6 }}>Khách Hàng</div>
                                <div style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--text-primary)' }}>{location.tenKH}</div>
                            </div>

                            {/* Location details */}
                            <div style={{ display: 'flex', gap: 12 }}>
                                <div style={{
                                    flex: 1,
                                    background: 'rgba(6,182,212,0.08)',
                                    border: '1px solid rgba(6,182,212,0.2)',
                                    borderRadius: 12,
                                    padding: '20px 24px',
                                }}>
                                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 6 }}>🏙️ Thành Phố</div>
                                    <div style={{ fontSize: '1.4rem', fontWeight: 700, color: '#67e8f9' }}>
                                        {location.tenTP || 'Không xác định'}
                                    </div>
                                </div>
                                <div style={{
                                    flex: 1,
                                    background: 'rgba(16,185,129,0.08)',
                                    border: '1px solid rgba(16,185,129,0.2)',
                                    borderRadius: 12,
                                    padding: '20px 24px',
                                }}>
                                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 6 }}>🗺️ Bang</div>
                                    <div style={{ fontSize: '1.4rem', fontWeight: 700, color: '#6ee7b7' }}>
                                        {location.bang || 'Không xác định'}
                                    </div>
                                </div>
                            </div>

                            <div style={{
                                marginTop: 16,
                                padding: '12px 16px',
                                background: 'rgba(255,255,255,0.03)',
                                border: '1px solid var(--border-color)',
                                borderRadius: 8,
                                fontSize: '0.78rem',
                                color: 'var(--text-muted)',
                            }}>
                                📌 Địa chỉ đầy đủ: <strong style={{ color: 'var(--text-secondary)' }}>
                                    {location.tenTP || '?'}, {location.bang || '?'}
                                </strong>
                            </div>
                        </div>
                    ) : null}
                </div>
            </div>
        </div>
    );
};

export default CustomerLocation;