import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_BASE = 'http://localhost:5262';

const TYPE_CONFIG = {
    travelCustomers: {
        icon: '✈️',
        label: 'Du Lịch',
        color: 'rgba(99, 102, 241, 0.15)',
        borderColor: 'rgba(99, 102, 241, 0.25)',
        textColor: '#a5b4fc',
        badgeClass: 'purple',
    },
    mailOrderCustomers: {
        icon: '📬',
        label: 'Bưu Điện',
        color: 'rgba(6, 182, 212, 0.15)',
        borderColor: 'rgba(6, 182, 212, 0.25)',
        textColor: '#67e8f9',
        badgeClass: 'cyan',
    },
    bothCustomers: {
        icon: '🔀',
        label: 'Cả Hai Loại',
        color: 'rgba(16, 185, 129, 0.15)',
        borderColor: 'rgba(16, 185, 129, 0.25)',
        textColor: '#6ee7b7',
        badgeClass: 'green',
    },
};

const CustomerType = () => {
    const [data, setData] = useState({ travelCustomers: [], mailOrderCustomers: [], bothCustomers: [] });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [activeType, setActiveType] = useState('travelCustomers');
    const [search, setSearch] = useState('');

    const fetchData = () => {
        setLoading(true);
        setError(null);
        axios.get(`${API_BASE}/api/customer/type`)
            .then(res => setData(res.data))
            .catch(() => setError('Không thể tải dữ liệu. Kiểm tra BTL_Kho · Dim_KhachHang.'))
            .finally(() => setLoading(false));
    };

    useEffect(() => { fetchData(); }, []);

    const config = TYPE_CONFIG[activeType];
    const activeList = (data[activeType] || []).filter(c =>
        (c.tenKH || '').toLowerCase().includes(search.toLowerCase()) ||
        (c.maKH || '').toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div>
            <div className="page-header">
                <div className="page-header-left">
                    <h1 className="page-title">👥 Loại Khách Hàng</h1>
                    <p className="page-subtitle">Yêu cầu 9 · BTL_Kho · Dim_KhachHang — phân loại theo loaiKH</p>
                </div>
                <button className="btn-primary-modern" onClick={fetchData} disabled={loading}>
                    {loading ? <><span className="spinner-modern" style={{ width: 16, height: 16, borderWidth: 2 }}></span> Đang tải...</> : '↻ Làm Mới'}
                </button>
            </div>

            {error && <div className="alert-modern danger"><span>⚠️</span> {error}</div>}

            {/* Summary Cards */}
            <div className="stat-cards-grid" style={{ marginBottom: 20 }}>
                {Object.entries(TYPE_CONFIG).map(([key, cfg]) => (
                    <div
                        key={key}
                        className="stat-card"
                        onClick={() => { setActiveType(key); setSearch(''); }}
                        style={{
                            cursor: 'pointer',
                            borderColor: activeType === key ? cfg.borderColor.replace('0.25', '0.6') : undefined,
                            background: activeType === key ? cfg.color : undefined,
                        }}
                    >
                        <div className="stat-icon" style={{ background: cfg.color, fontSize: '1.3rem' }}>{cfg.icon}</div>
                        <div className="stat-info">
                            <div className="stat-value">{(data[key] || []).length}</div>
                            <div className="stat-label">{cfg.label}</div>
                        </div>
                    </div>
                ))}
                <div className="stat-card">
                    <div className="stat-icon purple">👥</div>
                    <div className="stat-info">
                        <div className="stat-value">
                            {(data.travelCustomers?.length || 0) + (data.mailOrderCustomers?.length || 0) + (data.bothCustomers?.length || 0)}
                        </div>
                        <div className="stat-label">Tổng Khách Hàng</div>
                    </div>
                </div>
            </div>

            {/* Type Tabs */}
            <div className="chart-card">
                <div className="chart-card-header">
                    <div>
                        <div className="chart-card-title">
                            <span className="title-icon">{config.icon}</span>
                            Khách Hàng {config.label}
                        </div>
                        <div className="chart-card-sub">{activeList.length} / {(data[activeType] || []).length} bản ghi</div>
                    </div>
                    <div className="btn-group-modern">
                        {Object.entries(TYPE_CONFIG).map(([key, cfg]) => (
                            <button
                                key={key}
                                className={`btn-filter ${activeType === key ? 'active' : ''}`}
                                onClick={() => { setActiveType(key); setSearch(''); }}
                            >
                                {cfg.icon} {cfg.label}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="search-bar" style={{ marginBottom: 16 }}>
                    <span className="search-icon">🔍</span>
                    <input
                        placeholder="Tìm tên hoặc mã khách hàng..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                    />
                </div>

                {loading ? (
                    <div className="loading-container">
                        <div className="spinner-modern"></div>
                        <span>Đang tải dữ liệu...</span>
                    </div>
                ) : activeList.length === 0 ? (
                    <div className="empty-state">
                        <div className="empty-state-icon">📭</div>
                        <div className="empty-state-text">
                            {search ? 'Không tìm thấy kết quả phù hợp' : 'Không có dữ liệu'}
                        </div>
                    </div>
                ) : (
                    <div className="table-modern-wrapper">
                        <table className="table-modern">
                            <thead>
                                <tr>
                                    <th>#</th>
                                    <th>Mã Khách Hàng</th>
                                    <th>Tên Khách Hàng</th>
                                    <th>Loại</th>
                                </tr>
                            </thead>
                            <tbody>
                                {activeList.map((c, i) => (
                                    <tr key={i}>
                                        <td style={{ color: 'var(--text-muted)' }}>{i + 1}</td>
                                        <td><span className={`table-badge ${config.badgeClass}`}>{c.maKH}</span></td>
                                        <td style={{ fontWeight: 500 }}>{c.tenKH}</td>
                                        <td>
                                            <span style={{
                                                fontSize: '0.78rem',
                                                color: config.textColor,
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: 4,
                                            }}>
                                                {config.icon} {config.label}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default CustomerType;
