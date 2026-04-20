import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid,
    Tooltip, Legend, ResponsiveContainer
} from 'recharts';

const API_BASE = 'http://localhost:5262';

const COLORS = {
    mh: '#6366f1',
    ch: '#10b981',
};

const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
        return (
            <div className="custom-tooltip" style={{
                background: 'rgba(17,24,39,0.95)',
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: 10,
                padding: '12px 16px',
                boxShadow: '0 4px 20px rgba(0,0,0,0.4)',
            }}>
                <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.78rem', marginBottom: 6 }}>{label}</p>
                <p style={{ margin: 0, color: payload[0]?.fill || '#6366f1', fontWeight: 700, fontSize: '0.9rem' }}>
                    {Number(payload[0]?.value).toLocaleString()} đơn vị
                </p>
            </div>
        );
    }
    return null;
};

const formatYAxis = (val) => {
    if (val >= 1e9) return (val / 1e9).toFixed(1) + 'B';
    if (val >= 1e6) return (val / 1e6).toFixed(1) + 'M';
    if (val >= 1e3) return (val / 1e3).toFixed(1) + 'K';
    return val;
};

const FactHangNhapTable = () => {
    const [mhData, setMHData] = useState([]);
    const [chData, setCHData] = useState([]);
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(false);
    const [activeTab, setActiveTab] = useState('mh');

    const fetchData = async () => {
        setLoading(true);
        setError(null);
        try {
            const [mhRes, chRes] = await Promise.all([
                axios.get(`${API_BASE}/api/facthanhnhap/mh`),
                axios.get(`${API_BASE}/api/facthanhnhap/ch`),
            ]);

            const mh = mhRes.data
                .filter(item => item.maMH && item.maMH.trim() !== '')
                .map(item => ({ name: `MH ${item.maMH}`, value: item.soluongconlaitrongkho }));

            const ch = chRes.data.map(item => ({
                name: `CH ${item.maCH}`,
                value: item.soluongconlaitrongkho,
            }));

            setMHData(mh);
            setCHData(ch);
        } catch (err) {
            setError('Không thể tải dữ liệu. Vui lòng kiểm tra kết nối API và SSAS.');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchData(); }, []);

    const activeData = activeTab === 'mh' ? mhData : chData;
    const activeColor = activeTab === 'mh' ? COLORS.mh : COLORS.ch;

    // Summary stats
    const totalStock = activeData.reduce((sum, d) => sum + Number(d.value || 0), 0);
    const maxItem = activeData.reduce((max, d) => (d.value > (max?.value || 0) ? d : max), null);
    const minItem = activeData.reduce((min, d) => (d.value < (min?.value ?? Infinity) ? d : min), null);

    return (
        <div>
            {/* Page Header */}
            <div className="page-header">
                <div className="page-header-left">
                    <h1 className="page-title">📦 Hàng Nhập Kho</h1>
                    <p className="page-subtitle">Số lượng tồn kho từ SSAS OLAP · Cube: 2D_HangNhap_MH_CH</p>
                </div>
                <button className="btn-primary-modern" onClick={fetchData} disabled={loading}>
                    {loading ? <><span className="spinner-modern" style={{ width: 16, height: 16, borderWidth: 2 }}></span> Đang tải...</> : '↻ Làm Mới'}
                </button>
            </div>

            {/* Alert */}
            {error && (
                <div className="alert-modern danger">
                    <span>⚠️</span> {error}
                </div>
            )}

            {/* Summary cards */}
            {!loading && activeData.length > 0 && (
                <div className="stat-cards-grid" style={{ marginBottom: 20 }}>
                    <div className="stat-card">
                        <div className="stat-icon purple">📊</div>
                        <div className="stat-info">
                            <div className="stat-value">{activeData.length}</div>
                            <div className="stat-label">{activeTab === 'mh' ? 'Mặt Hàng' : 'Cửa Hàng'}</div>
                        </div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-icon green">📦</div>
                        <div className="stat-info">
                            <div className="stat-value">{totalStock.toLocaleString()}</div>
                            <div className="stat-label">Tổng Tồn Kho</div>
                        </div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-icon cyan">⬆️</div>
                        <div className="stat-info">
                            <div className="stat-value" style={{ fontSize: '1rem' }}>{maxItem?.name}</div>
                            <div className="stat-label">Tồn Kho Cao Nhất ({Number(maxItem?.value || 0).toLocaleString()})</div>
                        </div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-icon amber">⬇️</div>
                        <div className="stat-info">
                            <div className="stat-value" style={{ fontSize: '1rem' }}>{minItem?.name}</div>
                            <div className="stat-label">Tồn Kho Thấp Nhất ({Number(minItem?.value || 0).toLocaleString()})</div>
                        </div>
                    </div>
                </div>
            )}

            {/* Tab Switcher + Chart */}
            <div className="chart-card">
                <div className="chart-card-header">
                    <div>
                        <div className="chart-card-title">
                            <span className="title-icon">{activeTab === 'mh' ? '🧺' : '🏪'}</span>
                            {activeTab === 'mh' ? 'Số Lượng Tồn Kho Theo Mặt Hàng' : 'Số Lượng Tồn Kho Theo Cửa Hàng'}
                        </div>
                        <div className="chart-card-sub">Measure: Soluongconlaitrongkho</div>
                    </div>
                    <div className="btn-group-modern">
                        <button
                            className={`btn-filter ${activeTab === 'mh' ? 'active' : ''}`}
                            onClick={() => setActiveTab('mh')}
                        >🧺 Mặt Hàng</button>
                        <button
                            className={`btn-filter ${activeTab === 'ch' ? 'active' : ''}`}
                            onClick={() => setActiveTab('ch')}
                        >🏪 Cửa Hàng</button>
                    </div>
                </div>

                {loading ? (
                    <div className="loading-container">
                        <div className="spinner-modern"></div>
                        <span>Đang tải dữ liệu từ SSAS...</span>
                    </div>
                ) : activeData.length === 0 ? (
                    <div className="empty-state">
                        <div className="empty-state-icon">📭</div>
                        <div className="empty-state-text">Không có dữ liệu</div>
                    </div>
                ) : (
                    <div style={{ width: '100%', height: 420 }}>
                        <ResponsiveContainer>
                            <BarChart data={activeData} margin={{ top: 10, right: 20, left: 10, bottom: 80 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                                <XAxis
                                    dataKey="name"
                                    angle={-40}
                                    textAnchor="end"
                                    height={90}
                                    tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                                />
                                <YAxis
                                    tickFormatter={formatYAxis}
                                    tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                                    label={{ value: 'SL Tồn Kho', angle: -90, position: 'insideLeft', fill: 'var(--text-muted)', fontSize: 11 }}
                                />
                                <Tooltip content={<CustomTooltip />} />
                                <Legend wrapperStyle={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }} />
                                <Bar
                                    dataKey="value"
                                    name="Số Lượng Tồn Kho"
                                    fill={activeColor}
                                    radius={[4, 4, 0, 0]}
                                    maxBarSize={48}
                                />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                )}
            </div>

            {/* Data Table */}
            {!loading && activeData.length > 0 && (
                <div className="chart-card">
                    <div className="chart-card-header">
                        <div className="chart-card-title">
                            📋 Bảng Dữ Liệu Chi Tiết
                        </div>
                        <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{activeData.length} bản ghi</span>
                    </div>
                    <div className="table-modern-wrapper">
                        <table className="table-modern">
                            <thead>
                                <tr>
                                    <th>#</th>
                                    <th>{activeTab === 'mh' ? 'Mặt Hàng' : 'Cửa Hàng'}</th>
                                    <th>Số Lượng Tồn Kho</th>
                                    <th>Tỷ Lệ</th>
                                </tr>
                            </thead>
                            <tbody>
                                {activeData.map((item, i) => (
                                    <tr key={i}>
                                        <td style={{ color: 'var(--text-muted)' }}>{i + 1}</td>
                                        <td>
                                            <span className={`table-badge ${activeTab === 'mh' ? 'purple' : 'green'}`}>
                                                {item.name}
                                            </span>
                                        </td>
                                        <td style={{ fontWeight: 600 }}>{Number(item.value).toLocaleString()}</td>
                                        <td>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                                <div style={{
                                                    height: 6,
                                                    width: `${Math.min(100, (item.value / (maxItem?.value || 1)) * 100)}%`,
                                                    background: activeColor,
                                                    borderRadius: 3,
                                                    minWidth: 4,
                                                    maxWidth: 120,
                                                    opacity: 0.8,
                                                }} />
                                                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                                    {((item.value / totalStock) * 100).toFixed(1)}%
                                                </span>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
};

export default FactHangNhapTable;