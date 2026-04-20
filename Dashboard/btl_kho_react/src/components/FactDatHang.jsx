import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid,
    Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line
} from 'recharts';

const API_BASE = 'http://localhost:5262';

const PIE_COLORS = [
    '#6366f1', '#10b981', '#f59e0b', '#ef4444',
    '#06b6d4', '#8b5cf6', '#ec4899', '#14b8a6',
    '#f97316', '#84cc16', '#a855f7', '#0ea5e9',
];

const formatYAxis = (val) => {
    if (val >= 1e9) return (val / 1e9).toFixed(1) + 'B';
    if (val >= 1e6) return (val / 1e6).toFixed(1) + 'M';
    if (val >= 1e3) return (val / 1e3).toFixed(1) + 'K';
    return val;
};

const formatCurrency = (val) => {
    if (val >= 1e9) return `${(val / 1e9).toFixed(2)}B đ`;
    if (val >= 1e6) return `${(val / 1e6).toFixed(1)}M đ`;
    if (val >= 1e3) return `${(val / 1e3).toFixed(1)}K đ`;
    return `${val} đ`;
};

const CustomBarTooltip = ({ active, payload, label, unit }) => {
    if (active && payload && payload.length) {
        return (
            <div style={{
                background: 'rgba(17,24,39,0.97)',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: 10,
                padding: '12px 16px',
                boxShadow: '0 8px 30px rgba(0,0,0,0.5)',
            }}>
                <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.75rem', marginBottom: 4 }}>{label}</p>
                <p style={{ margin: 0, color: payload[0]?.fill || '#6366f1', fontWeight: 700, fontSize: '0.95rem' }}>
                    {unit === 'currency' ? formatCurrency(payload[0]?.value) : Number(payload[0]?.value).toLocaleString() + ' đ.hàng'}
                </p>
            </div>
        );
    }
    return null;
};

const CustomPieTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
        return (
            <div style={{
                background: 'rgba(17,24,39,0.97)',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: 10,
                padding: '12px 16px',
                boxShadow: '0 8px 30px rgba(0,0,0,0.5)',
            }}>
                <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.75rem', marginBottom: 4 }}>{payload[0]?.name}</p>
                <p style={{ margin: 0, color: payload[0]?.payload?.fill || '#6366f1', fontWeight: 700, fontSize: '0.95rem' }}>
                    {formatCurrency(payload[0]?.value)}
                </p>
            </div>
        );
    }
    return null;
};

const PERIOD_LABELS = { nam: 'Năm', quy: 'Quý', thang: 'Tháng', ngay: 'Ngày' };
const PERIOD_ENDPOINTS = {
    nam: `${API_BASE}/api/factdathang/nam-soluong`,
    quy: `${API_BASE}/api/factdathang/quy-soluong`,
    thang: `${API_BASE}/api/factdathang/thang-soluong`,
    ngay: `${API_BASE}/api/factdathang/ngay-soluong`,
};

const FactDatHang = () => {
    const [timeData, setTimeData] = useState([]);
    const [productData, setProductData] = useState([]);
    const [stateData, setStateData] = useState([]);
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(false);
    const [timePeriod, setTimePeriod] = useState('nam');
    const [locationType, setLocationType] = useState('bang');

    const fetchTimeData = async (period) => {
        try {
            const res = await axios.get(PERIOD_ENDPOINTS[period]);
            const transformed = res.data.map(item => ({
                name: String(item[period === 'nam' ? 'nam' : period === 'quy' ? 'quy' : period === 'thang' ? 'thang' : 'ngay']),
                value: item.tongSoluongdat,
            }));
            setTimeData(transformed);
        } catch (e) {
            console.error(e);
        }
    };

    const fetchProductData = async () => {
        try {
            const res = await axios.get(`${API_BASE}/api/factdathang/mh-soluong`);
            setProductData(res.data.map(item => ({
                name: `MH ${item.maMH}`,
                value: item.soluongdat,
            })));
        } catch (e) { console.error(e); }
    };

    const fetchLocationData = async (type) => {
        try {
            const ep = type === 'bang'
                ? `${API_BASE}/api/factdathang/bang-tongtien`
                : `${API_BASE}/api/factdathang/thanhpho-tongtien`;
            const res = await axios.get(ep);
            setStateData(res.data.map(item => ({
                name: type === 'bang' ? item.bang : item.tenTP,
                value: Number(item.tongTien),
            })));
        } catch (e) { console.error(e); }
    };

    const loadAll = async (period, locType) => {
        setLoading(true);
        setError(null);
        try {
            await Promise.all([
                fetchTimeData(period),
                fetchProductData(),
                fetchLocationData(locType),
            ]);
        } catch (e) {
            setError('Không thể tải dữ liệu. Kiểm tra kết nối API / SSAS.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { loadAll(timePeriod, locationType); }, []);

    const handlePeriodChange = (p) => {
        setTimePeriod(p);
        fetchTimeData(p);
    };

    const handleLocationChange = (t) => {
        setLocationType(t);
        fetchLocationData(t);
    };

    const totalOrders = timeData.reduce((s, d) => s + Number(d.value || 0), 0);
    const totalRevenue = stateData.reduce((s, d) => s + Number(d.value || 0), 0);

    return (
        <div>
            {/* Header */}
            <div className="page-header">
                <div className="page-header-left">
                    <h1 className="page-title">📊 Phân Tích Đặt Hàng</h1>
                    <p className="page-subtitle">Từ Fact_DatHang · BTL_Kho SQL + SSAS OLAP</p>
                </div>
                <button className="btn-primary-modern" onClick={() => loadAll(timePeriod, locationType)} disabled={loading}>
                    {loading ? <><span className="spinner-modern" style={{ width: 16, height: 16, borderWidth: 2 }}></span> Đang tải...</> : '↻ Làm Mới'}
                </button>
            </div>

            {error && <div className="alert-modern danger"><span>⚠️</span> {error}</div>}

            {/* Summary Stats */}
            <div className="stat-cards-grid" style={{ marginBottom: 20 }}>
                <div className="stat-card">
                    <div className="stat-icon purple">📦</div>
                    <div className="stat-info">
                        <div className="stat-value">{totalOrders.toLocaleString()}</div>
                        <div className="stat-label">Tổng SL Đặt Hàng ({PERIOD_LABELS[timePeriod]})</div>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon green">💰</div>
                    <div className="stat-info">
                        <div className="stat-value" style={{ fontSize: '1.1rem' }}>{formatCurrency(totalRevenue)}</div>
                        <div className="stat-label">Tổng Tiền ({locationType === 'bang' ? 'Theo Bang' : 'Theo TP'})</div>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon cyan">🧺</div>
                    <div className="stat-info">
                        <div className="stat-value">{productData.length}</div>
                        <div className="stat-label">Mặt Hàng Có Đơn</div>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon amber">📍</div>
                    <div className="stat-info">
                        <div className="stat-value">{stateData.length}</div>
                        <div className="stat-label">{locationType === 'bang' ? 'Bang' : 'Thành Phố'} Có Doanh Thu</div>
                    </div>
                </div>
            </div>

            {loading ? (
                <div className="loading-container">
                    <div className="spinner-modern"></div>
                    <span>Đang truy vấn dữ liệu...</span>
                </div>
            ) : (
                <>
                    {/* Time Chart */}
                    <div className="chart-card">
                        <div className="chart-card-header">
                            <div>
                                <div className="chart-card-title">
                                    <span className="title-icon">📈</span>
                                    Số Lượng Đặt Hàng Theo {PERIOD_LABELS[timePeriod]}
                                </div>
                                <div className="chart-card-sub">SQL: Fact_DatHang JOIN Dim_ThoiGian</div>
                            </div>
                            <div className="btn-group-modern">
                                {Object.entries(PERIOD_LABELS).map(([k, v]) => (
                                    <button
                                        key={k}
                                        className={`btn-filter ${timePeriod === k ? 'active' : ''}`}
                                        onClick={() => handlePeriodChange(k)}
                                    >{v}</button>
                                ))}
                            </div>
                        </div>
                        <div style={{ width: '100%', height: 380 }}>
                            <ResponsiveContainer>
                                <BarChart data={timeData} margin={{ top: 10, right: 20, left: 10, bottom: 40 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                                    <XAxis dataKey="name" tick={{ fill: 'var(--text-muted)', fontSize: 12 }} angle={timePeriod === 'thang' || timePeriod === 'ngay' ? -30 : 0} textAnchor={timePeriod === 'thang' || timePeriod === 'ngay' ? 'end' : 'middle'} height={50} />
                                    <YAxis tickFormatter={formatYAxis} tick={{ fill: 'var(--text-muted)', fontSize: 11 }} />
                                    <Tooltip content={<CustomBarTooltip unit="count" />} />
                                    <Bar dataKey="value" name="Số Lượng Đặt" fill="#6366f1" radius={[5, 5, 0, 0]} maxBarSize={60} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Product & Location Charts side by side */}
                    <div className="grid-2">
                        {/* Product */}
                        <div className="chart-card">
                            <div className="chart-card-header">
                                <div>
                                    <div className="chart-card-title">
                                        <span className="title-icon">🧺</span>SL Đặt Theo Mặt Hàng
                                    </div>
                                    <div className="chart-card-sub">SSAS MDX · 4D_DatHang</div>
                                </div>
                            </div>
                            {productData.length === 0 ? (
                                <div className="empty-state"><div className="empty-state-icon">📭</div><div>Không có dữ liệu</div></div>
                            ) : (
                                <div style={{ width: '100%', height: 320 }}>
                                    <ResponsiveContainer>
                                        <BarChart data={productData} margin={{ top: 5, right: 10, left: 0, bottom: 60 }}>
                                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                                            <XAxis dataKey="name" angle={-40} textAnchor="end" height={70} tick={{ fill: 'var(--text-muted)', fontSize: 10 }} />
                                            <YAxis tickFormatter={formatYAxis} tick={{ fill: 'var(--text-muted)', fontSize: 10 }} />
                                            <Tooltip content={<CustomBarTooltip unit="count" />} />
                                            <Bar dataKey="value" name="Số Lượng" fill="#10b981" radius={[4, 4, 0, 0]} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            )}
                        </div>

                        {/* Location Pie */}
                        <div className="chart-card">
                            <div className="chart-card-header">
                                <div>
                                    <div className="chart-card-title">
                                        <span className="title-icon">🗺️</span>Tổng Tiền Theo {locationType === 'bang' ? 'Bang' : 'Thành Phố'}
                                    </div>
                                    <div className="chart-card-sub">SSAS MDX · 4D_DatHang · Measure: Tongtien</div>
                                </div>
                                <div className="btn-group-modern">
                                    <button className={`btn-filter ${locationType === 'bang' ? 'active' : ''}`} onClick={() => handleLocationChange('bang')}>Bang</button>
                                    <button className={`btn-filter ${locationType === 'thanhpho' ? 'active' : ''}`} onClick={() => handleLocationChange('thanhpho')}>TP</button>
                                </div>
                            </div>
                            {stateData.length === 0 ? (
                                <div className="empty-state"><div className="empty-state-icon">📭</div><div>Không có dữ liệu</div></div>
                            ) : (
                                <div style={{ width: '100%', height: 320 }}>
                                    <ResponsiveContainer>
                                        <PieChart>
                                            <Pie
                                                data={stateData}
                                                cx="50%" cy="50%"
                                                outerRadius={110}
                                                innerRadius={50}
                                                dataKey="value"
                                                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                                                labelLine={false}
                                            >
                                                {stateData.map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                                                ))}
                                            </Pie>
                                            <Tooltip content={<CustomPieTooltip />} />
                                            <Legend wrapperStyle={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }} />
                                        </PieChart>
                                    </ResponsiveContainer>
                                </div>
                            )}
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

export default FactDatHang;