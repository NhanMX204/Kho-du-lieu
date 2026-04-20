import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API = 'http://localhost:5262/api/yc';

// ─── Shared helpers ────────────────────────────────────────────────────────

const fmt = (n) => Number(n || 0).toLocaleString('vi-VN');
const fmtVnd = (n) => Number(n || 0).toLocaleString('vi-VN') + ' đ';

const Spinner = () => (
    <div className="loading-container">
        <div className="spinner-modern"></div>
        <span>Đang tải dữ liệu...</span>
    </div>
);

const Empty = ({ msg = 'Không có dữ liệu' }) => (
    <div className="empty-state">
        <div className="empty-state-icon">📭</div>
        <div className="empty-state-text">{msg}</div>
    </div>
);

const ErrAlert = ({ msg }) => msg
    ? <div className="alert-modern danger"><span>⚠️</span> {msg}</div>
    : null;

// ─── Reusable select dropdown ───────────────────────────────────────────────
const SelectField = ({ label, value, onChange, options, placeholder }) => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>{label}</label>
        <select className="select-modern" value={value} onChange={e => onChange(e.target.value)}>
            <option value="">{placeholder || '-- Chọn --'}</option>
            {options.map(o => (
                <option key={o.value} value={o.value}>{o.label}</option>
            ))}
        </select>
    </div>
);

// ─── Table wrapper ──────────────────────────────────────────────────────────
const DataTable = ({ cols, rows, keyFn }) => (
    <div className="table-modern-wrapper">
        <table className="table-modern">
            <thead>
                <tr>{cols.map(c => <th key={c.key}>{c.label}</th>)}</tr>
            </thead>
            <tbody>
                {rows.length === 0
                    ? <tr><td colSpan={cols.length} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 24 }}>Không có bản ghi</td></tr>
                    : rows.map((r, i) => (
                        <tr key={keyFn ? keyFn(r, i) : i}>
                            {cols.map(c => (
                                <td key={c.key}>
                                    {c.render ? c.render(r[c.key], r) : (r[c.key] ?? '—')}
                                </td>
                            ))}
                        </tr>
                    ))
                }
            </tbody>
        </table>
    </div>
);

// ─── Stat card row ───────────────────────────────────────────────────────────
const StatRow = ({ items }) => (
    <div className="stat-cards-grid" style={{ marginBottom: 20 }}>
        {items.map((s, i) => (
            <div className="stat-card" key={i}>
                <div className={`stat-icon ${s.color || 'purple'}`}>{s.icon}</div>
                <div className="stat-info">
                    <div className="stat-value" style={{ fontSize: s.small ? '0.95rem' : undefined }}>{s.value}</div>
                    <div className="stat-label">{s.label}</div>
                </div>
            </div>
        ))}
    </div>
);

// ═══════════════════════════════════════════════════════════════════════════
// YÊU CẦU 1 — Cửa hàng và mặt hàng trong kho
// ═══════════════════════════════════════════════════════════════════════════
export const YC1 = () => {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [search, setSearch] = useState('');
    const [filterCity, setFilterCity] = useState('');

    useEffect(() => {
        setLoading(true);
        axios.get(`${API}/1`)
            .then(r => setData(r.data))
            .catch(() => setError('Không thể tải dữ liệu. Kiểm tra BTL_IDB.'))
            .finally(() => setLoading(false));
    }, []);

    const cities = [...new Set(data.map(d => d.tenTP))];
    const filtered = data.filter(d =>
        (!filterCity || d.tenTP === filterCity) &&
        (!search || d.moTa.toLowerCase().includes(search.toLowerCase()) || d.maCH.includes(search))
    );

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1 className="page-title">🏪 Yêu Cầu 1 — Cửa Hàng &amp; Mặt Hàng</h1>
                    <p className="page-subtitle">Tất cả cửa hàng cùng thành phố, bang, SĐT, mô tả, kích cỡ, trọng lượng, đơn giá của mặt hàng</p>
                </div>
            </div>
            <ErrAlert msg={error} />
            {!loading && data.length > 0 && (
                <StatRow items={[
                    { icon: '🏪', label: 'Cửa Hàng', value: [...new Set(data.map(d => d.maCH))].length, color: 'purple' },
                    { icon: '🧺', label: 'Mặt Hàng', value: [...new Set(data.map(d => d.moTa))].length, color: 'cyan' },
                    { icon: '📦', label: 'Bản Ghi', value: data.length, color: 'green' },
                    { icon: '🏙️', label: 'Thành Phố', value: cities.length, color: 'amber' },
                ]} />
            )}
            <div className="chart-card">
                <div className="chart-card-header" style={{ flexWrap: 'wrap', gap: 12 }}>
                    <div className="chart-card-title">📋 Danh Sách Chi Tiết</div>
                    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                        <div className="search-bar" style={{ width: 220 }}>
                            <span className="search-icon">🔍</span>
                            <input placeholder="Tìm mặt hàng / mã CH..." value={search} onChange={e => setSearch(e.target.value)} />
                        </div>
                        <select className="select-modern" value={filterCity} onChange={e => setFilterCity(e.target.value)}>
                            <option value="">📍 Tất cả TP</option>
                            {cities.map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                    </div>
                </div>
                {loading ? <Spinner /> : (
                    <DataTable
                        rows={filtered}
                        cols={[
                            { key: 'maCH', label: 'Mã CH', render: v => <span className="table-badge purple">CH {v}</span> },
                            { key: 'tenTP', label: 'Thành Phố', render: v => <span style={{ color: 'var(--text-accent)' }}>🏙️ {v}</span> },
                            { key: 'bang', label: 'Bang' },
                            { key: 'soDienThoai', label: 'SĐT', render: v => <span style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>{v}</span> },
                            { key: 'moTa', label: 'Mô Tả', render: v => <strong>{v}</strong> },
                            { key: 'kichCo', label: 'Kích Cỡ', render: v => <span className="table-badge cyan">{v}</span> },
                            { key: 'trongLuong', label: 'TL (g)', render: v => fmt(v) },
                            { key: 'donGia', label: 'Đơn Giá', render: v => <span style={{ color: '#fcd34d', fontWeight: 600 }}>{fmtVnd(v)}</span> },
                            { key: 'soLuong', label: 'SL Kho', render: v => <span style={{ color: '#6ee7b7', fontWeight: 600 }}>{fmt(v)}</span> },
                        ]}
                    />
                )}
                {!loading && <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', padding: '8px 0' }}>Hiển thị {filtered.length} / {data.length} bản ghi</div>}
            </div>
        </div>
    );
};

// ═══════════════════════════════════════════════════════════════════════════
// YÊU CẦU 2 — Tất cả đơn đặt hàng + tên KH + ngày đặt
// ═══════════════════════════════════════════════════════════════════════════
export const YC2 = () => {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [search, setSearch] = useState('');

    useEffect(() => {
        setLoading(true);
        axios.get(`${API}/2`)
            .then(r => setData(r.data))
            .catch(() => setError('Không thể tải dữ liệu đơn hàng.'))
            .finally(() => setLoading(false));
    }, []);

    const filtered = data.filter(d =>
        !search || d.tenKH.toLowerCase().includes(search.toLowerCase()) || d.maDon.includes(search)
    );

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1 className="page-title">🛒 Yêu Cầu 2 — Tất Cả Đơn Đặt Hàng</h1>
                    <p className="page-subtitle">Đơn đặt hàng với tên khách hàng và ngày đặt hàng · BTL_IDB</p>
                </div>
            </div>
            <ErrAlert msg={error} />
            {!loading && data.length > 0 && (
                <StatRow items={[
                    { icon: '📋', label: 'Tổng Đơn Hàng', value: data.length, color: 'purple' },
                    { icon: '👥', label: 'Khách Hàng', value: [...new Set(data.map(d => d.tenKH))].length, color: 'cyan' },
                ]} />
            )}
            <div className="chart-card">
                <div className="chart-card-header">
                    <div className="chart-card-title">📋 Danh Sách Đơn Hàng</div>
                    <div className="search-bar" style={{ width: 260 }}>
                        <span className="search-icon">🔍</span>
                        <input placeholder="Tìm tên KH / mã đơn..." value={search} onChange={e => setSearch(e.target.value)} />
                    </div>
                </div>
                {loading ? <Spinner /> : (
                    <DataTable
                        rows={filtered}
                        cols={[
                            { key: 'maDon', label: 'Mã Đơn', render: v => <span className="table-badge purple">{v}</span> },
                            { key: 'tenKH', label: 'Tên Khách Hàng', render: v => <strong>{v}</strong> },
                            { key: 'ngayDatHang', label: 'Ngày Đặt Hàng', render: v => <span style={{ color: 'var(--text-muted)' }}>📅 {v}</span> },
                        ]}
                    />
                )}
            </div>
        </div>
    );
};

// ═══════════════════════════════════════════════════════════════════════════
// YÊU CẦU 3 — Cửa hàng bán MH của một KH
// ═══════════════════════════════════════════════════════════════════════════
export const YC3 = () => {
    const [customers, setCustomers] = useState([]);
    const [selectedKH, setSelectedKH] = useState('');
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        axios.get(`${API}/customers`).then(r => setCustomers(r.data)).catch(() => {});
    }, []);

    const handleSearch = () => {
        if (!selectedKH) return;
        setLoading(true); setError(null); setData([]);
        axios.get(`${API}/3?maKH=${selectedKH}`)
            .then(r => setData(r.data))
            .catch(() => setError('Không thể tải dữ liệu.'))
            .finally(() => setLoading(false));
    };

    const khName = customers.find(c => c.maKH == selectedKH)?.tenKH;

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1 className="page-title">🏪 Yêu Cầu 3 — Cửa Hàng Bán Mặt Hàng Của KH</h1>
                    <p className="page-subtitle">Cửa hàng với tên thành phố và SĐT có bán mặt hàng được đặt bởi một khách hàng</p>
                </div>
            </div>
            <ErrAlert msg={error} />
            <div className="chart-card">
                <div style={{ display: 'flex', gap: 12, alignItems: 'flex-end', marginBottom: 20, flexWrap: 'wrap' }}>
                    <SelectField
                        label="Chọn Khách Hàng"
                        value={selectedKH}
                        onChange={setSelectedKH}
                        options={customers.map(c => ({ value: c.maKH, label: `${c.maKH} — ${c.tenKH}` }))}
                        placeholder="-- Chọn khách hàng --"
                    />
                    <button className="btn-primary-modern" onClick={handleSearch} disabled={!selectedKH || loading}>
                        🔍 Tra Cứu
                    </button>
                </div>

                {khName && data.length > 0 && (
                    <div style={{ marginBottom: 12, padding: '10px 16px', background: 'rgba(99,102,241,0.08)', borderRadius: 8, border: '1px solid rgba(99,102,241,0.2)' }}>
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Kết quả cho KH: </span>
                        <strong style={{ color: 'var(--text-accent)' }}>{khName}</strong>
                        <span style={{ color: 'var(--text-muted)', marginLeft: 8, fontSize: '0.8rem' }}>— {data.length} cửa hàng phù hợp</span>
                    </div>
                )}

                {loading ? <Spinner /> : data.length > 0 ? (
                    <DataTable
                        rows={data}
                        cols={[
                            { key: 'maCH', label: 'Mã CH', render: v => <span className="table-badge purple">CH {v}</span> },
                            { key: 'tenTP', label: 'Thành Phố', render: v => <span style={{ color: 'var(--text-accent)' }}>🏙️ {v}</span> },
                            { key: 'soDienThoai', label: 'Số Điện Thoại', render: v => <span style={{ color: 'var(--text-muted)' }}>📞 {v}</span> },
                            { key: 'tenMatHang', label: 'Mặt Hàng Được Đặt', render: v => <span className="table-badge green">{v}</span> },
                        ]}
                    />
                ) : selectedKH && !loading ? (
                    <Empty msg="Không tìm thấy cửa hàng phù hợp" />
                ) : (
                    <Empty msg="Chọn khách hàng và nhấn Tra Cứu" />
                )}
            </div>
        </div>
    );
};

// ═══════════════════════════════════════════════════════════════════════════
// YÊU CẦU 4 — Văn phòng đại diện cửa hàng tồn kho mặt hàng > N
// ═══════════════════════════════════════════════════════════════════════════
export const YC4 = () => {
    const [mathang, setMathang] = useState([]);
    const [selectedMH, setSelectedMH] = useState('');
    const [minSL, setMinSL] = useState(0);
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [searched, setSearched] = useState(false);

    useEffect(() => {
        axios.get(`${API}/mathang`).then(r => setMathang(r.data)).catch(() => {});
    }, []);

    const handleSearch = () => {
        if (!selectedMH) return;
        setLoading(true); setError(null); setData([]); setSearched(true);
        axios.get(`${API}/4?maMH=${selectedMH}&minSoLuong=${minSL}`)
            .then(r => setData(r.data))
            .catch(() => setError('Không thể tải dữ liệu.'))
            .finally(() => setLoading(false));
    };

    const mhName = mathang.find(m => m.maMH == selectedMH)?.mota;

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1 className="page-title">🗂️ Yêu Cầu 4 — Địa Chỉ VP Cửa Hàng Lưu Kho</h1>
                    <p className="page-subtitle">Địa chỉ văn phòng đại diện (TP, bang) cửa hàng lưu kho MH với số lượng &gt; mức cụ thể</p>
                </div>
            </div>
            <ErrAlert msg={error} />
            <div className="chart-card">
                <div style={{ display: 'flex', gap: 12, alignItems: 'flex-end', marginBottom: 20, flexWrap: 'wrap' }}>
                    <SelectField
                        label="Chọn Mặt Hàng"
                        value={selectedMH}
                        onChange={setSelectedMH}
                        options={mathang.map(m => ({ value: m.maMH, label: `${m.maMH} — ${m.mota}` }))}
                        placeholder="-- Chọn mặt hàng --"
                    />
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                        <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>Số Lượng Tối Thiểu</label>
                        <input
                            type="number"
                            className="select-modern"
                            value={minSL}
                            min={0}
                            onChange={e => setMinSL(Number(e.target.value))}
                            style={{ width: 140 }}
                        />
                    </div>
                    <button className="btn-primary-modern" onClick={handleSearch} disabled={!selectedMH || loading}>
                        🔍 Tra Cứu
                    </button>
                </div>

                {mhName && searched && (
                    <div style={{ marginBottom: 12, padding: '10px 16px', background: 'rgba(16,185,129,0.08)', borderRadius: 8, border: '1px solid rgba(16,185,129,0.2)' }}>
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Mặt hàng: </span>
                        <strong style={{ color: '#6ee7b7' }}>{mhName}</strong>
                        <span style={{ color: 'var(--text-muted)', marginLeft: 8, fontSize: '0.8rem' }}>· Tồn kho &gt; {minSL} — {data.length} cửa hàng</span>
                    </div>
                )}

                {loading ? <Spinner /> : data.length > 0 ? (
                    <DataTable
                        rows={data}
                        cols={[
                            { key: 'maCH', label: 'Mã CH', render: v => <span className="table-badge purple">CH {v}</span> },
                            { key: 'tenMatHang', label: 'Mặt Hàng', render: v => <span className="table-badge green">{v}</span> },
                            { key: 'tenTP', label: 'Thành Phố', render: v => <span style={{ color: 'var(--text-accent)' }}>🏙️ {v}</span> },
                            { key: 'diaChiVP', label: 'Địa Chỉ VP', render: v => <span style={{ color: 'var(--text-secondary)' }}>📌 {v}</span> },
                            { key: 'bang', label: 'Bang' },
                            { key: 'soLuong', label: 'Số Lượng Kho', render: v => <span style={{ color: '#fcd34d', fontWeight: 700 }}>{fmt(v)}</span> },
                        ]}
                    />
                ) : searched && !loading ? (
                    <Empty msg="Không có cửa hàng nào đạt điều kiện" />
                ) : (
                    <Empty msg="Chọn mặt hàng và nhập mức số lượng tối thiểu" />
                )}
            </div>
        </div>
    );
};

// ═══════════════════════════════════════════════════════════════════════════
// YÊU CẦU 5 — Mặt hàng, mô tả, mã CH, tên TP trong một đơn đặt hàng
// ═══════════════════════════════════════════════════════════════════════════
export const YC5 = () => {
    const [orders, setOrders] = useState([]);
    const [selectedDon, setSelectedDon] = useState('');
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [searched, setSearched] = useState(false);

    useEffect(() => {
        axios.get(`${API}/donhang`).then(r => setOrders(r.data)).catch(() => {});
    }, []);

    const handleSearch = () => {
        if (!selectedDon) return;
        setLoading(true); setError(null); setData([]); setSearched(true);
        axios.get(`${API}/5?maDon=${selectedDon}`)
            .then(r => setData(r.data))
            .catch(() => setError('Không thể tải dữ liệu.'))
            .finally(() => setLoading(false));
    };

    const orderInfo = orders.find(o => o.maDon == selectedDon);

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1 className="page-title">📦 Yêu Cầu 5 — Chi Tiết Đơn Đặt Hàng</h1>
                    <p className="page-subtitle">Mặt hàng được đặt trong đơn, với mô tả, mã CH, tên TP và các CH có bán MH đó</p>
                </div>
            </div>
            <ErrAlert msg={error} />
            <div className="chart-card">
                <div style={{ display: 'flex', gap: 12, alignItems: 'flex-end', marginBottom: 20, flexWrap: 'wrap' }}>
                    <SelectField
                        label="Chọn Đơn Đặt Hàng"
                        value={selectedDon}
                        onChange={setSelectedDon}
                        options={orders.map(o => ({ value: o.maDon, label: `${o.maDon} — ${o.tenKH} (${o.ngayDatHang})` }))}
                        placeholder="-- Chọn đơn hàng --"
                    />
                    <button className="btn-primary-modern" onClick={handleSearch} disabled={!selectedDon || loading}>
                        🔍 Xem Chi Tiết
                    </button>
                </div>

                {orderInfo && searched && data.length > 0 && (
                    <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
                        {[
                            { label: 'Mã Đơn', value: selectedDon, color: '#a5b4fc' },
                            { label: 'Khách Hàng', value: data[0]?.tenKH, color: '#6ee7b7' },
                            { label: 'Ngày Đặt', value: data[0]?.ngayDatHang, color: '#fcd34d' },
                            { label: 'Tổng SL Dòng', value: `${data.length} dòng`, color: '#67e8f9' },
                        ].map((s, i) => (
                            <div key={i} style={{ flex: 1, background: 'rgba(255,255,255,0.04)', border: '1px solid var(--border-color)', borderRadius: 10, padding: '12px 16px' }}>
                                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: 4 }}>{s.label}</div>
                                <div style={{ fontWeight: 700, color: s.color }}>{s.value}</div>
                            </div>
                        ))}
                    </div>
                )}

                {loading ? <Spinner /> : data.length > 0 ? (
                    <DataTable
                        rows={data}
                        cols={[
                            { key: 'tenMatHang', label: 'Mặt Hàng', render: v => <strong>{v}</strong> },
                            { key: 'soLuongDat', label: 'SL Đặt', render: v => <span style={{ color: '#fcd34d', fontWeight: 600 }}>{fmt(v)}</span> },
                            { key: 'maCH_DatHang', label: 'CH Đặt', render: v => <span className="table-badge purple">CH {v}</span> },
                            { key: 'tenTP_DatHang', label: 'TP (Đặt)', render: v => <span style={{ color: 'var(--text-accent)' }}>🏙️ {v}</span> },
                            { key: 'maCH_LuuKho', label: 'CH Lưu Kho', render: v => <span className="table-badge cyan">CH {v}</span> },
                            { key: 'tenTP_LuuKho', label: 'TP (Kho)', render: v => <span style={{ color: '#67e8f9' }}>🏙️ {v}</span> },
                            { key: 'soLuongKho', label: 'Tồn Kho', render: v => <span style={{ color: '#6ee7b7' }}>{fmt(v)}</span> },
                        ]}
                    />
                ) : searched && !loading ? (
                    <Empty msg="Không có dữ liệu cho đơn hàng này" />
                ) : (
                    <Empty msg="Chọn đơn hàng để xem chi tiết" />
                )}
            </div>
        </div>
    );
};

// ═══════════════════════════════════════════════════════════════════════════
// YÊU CẦU 6 — Thành phố và bang của một khách hàng
// ═══════════════════════════════════════════════════════════════════════════
export const YC6 = () => {
    const [customers, setCustomers] = useState([]);
    const [selectedKH, setSelectedKH] = useState('');
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        axios.get(`${API}/customers`).then(r => setCustomers(r.data)).catch(() => {});
    }, []);

    const handleSearch = () => {
        if (!selectedKH) return;
        setLoading(true); setError(null); setResult(null);
        axios.get(`${API}/6?maKH=${selectedKH}`)
            .then(r => setResult(r.data))
            .catch(() => setError('Không tìm thấy địa điểm.'))
            .finally(() => setLoading(false));
    };

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1 className="page-title">📍 Yêu Cầu 6 — Vị Trí Khách Hàng</h1>
                    <p className="page-subtitle">Tìm thành phố và bang mà một khách hàng nào đó sinh sống · BTL_IDB</p>
                </div>
            </div>
            <ErrAlert msg={error} />
            <div className="chart-card" style={{ maxWidth: 680 }}>
                <div style={{ display: 'flex', gap: 12, alignItems: 'flex-end', marginBottom: 24, flexWrap: 'wrap' }}>
                    <SelectField
                        label="Chọn Khách Hàng"
                        value={selectedKH}
                        onChange={setSelectedKH}
                        options={customers.map(c => ({ value: c.maKH, label: `${c.maKH} — ${c.tenKH}` }))}
                        placeholder="-- Chọn khách hàng --"
                    />
                    <button className="btn-primary-modern" onClick={handleSearch} disabled={!selectedKH || loading}>
                        🔍 Tra Cứu
                    </button>
                </div>

                {loading ? <Spinner /> : result ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                        <div style={{ background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.2)', borderRadius: 12, padding: '18px 22px' }}>
                            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: 6 }}>KHÁCH HÀNG</div>
                            <div style={{ fontSize: '1.3rem', fontWeight: 700 }}>{result.tenKH}</div>
                        </div>
                        <div style={{ display: 'flex', gap: 12 }}>
                            <div style={{ flex: 1, background: 'rgba(6,182,212,0.08)', border: '1px solid rgba(6,182,212,0.2)', borderRadius: 12, padding: '18px 22px' }}>
                                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: 4 }}>🏙️ THÀNH PHỐ</div>
                                <div style={{ fontSize: '1.4rem', fontWeight: 700, color: '#67e8f9' }}>{result.tenTP}</div>
                            </div>
                            <div style={{ flex: 1, background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)', borderRadius: 12, padding: '18px 22px' }}>
                                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: 4 }}>🗺️ BANG</div>
                                <div style={{ fontSize: '1.4rem', fontWeight: 700, color: '#6ee7b7' }}>{result.bang}</div>
                            </div>
                        </div>
                    </div>
                ) : null}
            </div>
        </div>
    );
};

// ═══════════════════════════════════════════════════════════════════════════
// YÊU CẦU 7 — Tồn kho MH tại tất cả CH ở một thành phố
// ═══════════════════════════════════════════════════════════════════════════
export const YC7 = () => {
    const [mathang, setMathang] = useState([]);
    const [thanhpho, setThanhpho] = useState([]);
    const [selectedMH, setSelectedMH] = useState('');
    const [selectedTP, setSelectedTP] = useState('');
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [searched, setSearched] = useState(false);

    useEffect(() => {
        Promise.all([
            axios.get(`${API}/mathang`),
            axios.get(`${API}/thanhpho`),
        ]).then(([mh, tp]) => {
            setMathang(mh.data);
            setThanhpho(tp.data);
        }).catch(() => {});
    }, []);

    const handleSearch = () => {
        if (!selectedMH || !selectedTP) return;
        setLoading(true); setError(null); setData([]); setSearched(true);
        axios.get(`${API}/7?maMH=${selectedMH}&maTP=${selectedTP}`)
            .then(r => setData(r.data))
            .catch(() => setError('Không thể tải dữ liệu.'))
            .finally(() => setLoading(false));
    };

    const totalStock = data.reduce((s, d) => s + (d.tonKho || 0), 0);

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1 className="page-title">📊 Yêu Cầu 7 — Tồn Kho Theo Thành Phố</h1>
                    <p className="page-subtitle">Mức độ tồn kho của một mặt hàng tại tất cả CH ở một thành phố cụ thể</p>
                </div>
            </div>
            <ErrAlert msg={error} />
            <div className="chart-card">
                <div style={{ display: 'flex', gap: 12, alignItems: 'flex-end', marginBottom: 20, flexWrap: 'wrap' }}>
                    <SelectField
                        label="Chọn Mặt Hàng"
                        value={selectedMH}
                        onChange={setSelectedMH}
                        options={mathang.map(m => ({ value: m.maMH, label: `${m.maMH} — ${m.mota}` }))}
                        placeholder="-- Chọn mặt hàng --"
                    />
                    <SelectField
                        label="Chọn Thành Phố"
                        value={selectedTP}
                        onChange={setSelectedTP}
                        options={thanhpho.map(t => ({ value: t.maTP, label: t.tenTP }))}
                        placeholder="-- Chọn thành phố --"
                    />
                    <button className="btn-primary-modern" onClick={handleSearch} disabled={!selectedMH || !selectedTP || loading}>
                        🔍 Tra Cứu
                    </button>
                </div>

                {searched && data.length > 0 && (
                    <StatRow items={[
                        { icon: '🏪', label: 'Cửa Hàng', value: data.length, color: 'purple' },
                        { icon: '📦', label: 'Tổng Tồn Kho', value: fmt(totalStock), color: 'green' },
                        { icon: '🧺', label: 'Mặt Hàng', value: data[0]?.tenMatHang, color: 'cyan', small: true },
                        { icon: '🏙️', label: 'Thành Phố', value: data[0]?.tenTP, color: 'amber', small: true },
                    ]} />
                )}

                {loading ? <Spinner /> : data.length > 0 ? (
                    <DataTable
                        rows={data}
                        cols={[
                            { key: 'maCH', label: 'Mã CH', render: v => <span className="table-badge purple">CH {v}</span> },
                            { key: 'tenTP', label: 'Thành Phố', render: v => <span style={{ color: 'var(--text-accent)' }}>🏙️ {v}</span> },
                            { key: 'bang', label: 'Bang' },
                            { key: 'tenMatHang', label: 'Mặt Hàng', render: v => <strong>{v}</strong> },
                            { key: 'tonKho', label: 'Tồn Kho', render: (v, r) => (
                                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                    <div style={{ width: `${Math.round((v / (totalStock || 1)) * 100)}px`, maxWidth: 80, height: 6, background: '#6366f1', borderRadius: 3, minWidth: 4 }} />
                                    <span style={{ color: '#fcd34d', fontWeight: 700 }}>{fmt(v)}</span>
                                </div>
                            )},
                        ]}
                    />
                ) : searched && !loading ? (
                    <Empty msg="Không có cửa hàng nào tại thành phố này chứa mặt hàng đã chọn" />
                ) : (
                    <Empty msg="Chọn mặt hàng và thành phố để tra cứu" />
                )}
            </div>
        </div>
    );
};

// ═══════════════════════════════════════════════════════════════════════════
// YÊU CẦU 8 — Mặt hàng, SL đặt, KH, CH, TP của một đơn hàng
// ═══════════════════════════════════════════════════════════════════════════
export const YC8 = () => {
    const [orders, setOrders] = useState([]);
    const [selectedDon, setSelectedDon] = useState('');
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [searched, setSearched] = useState(false);

    useEffect(() => {
        axios.get(`${API}/donhang`).then(r => setOrders(r.data)).catch(() => {});
    }, []);

    const handleSearch = () => {
        if (!selectedDon) return;
        setLoading(true); setError(null); setData([]); setSearched(true);
        axios.get(`${API}/8?maDon=${selectedDon}`)
            .then(r => setData(r.data))
            .catch(() => setError('Không thể tải dữ liệu.'))
            .finally(() => setLoading(false));
    };

    const total = data.reduce((s, d) => s + (d.thanhTien || 0), 0);

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1 className="page-title">🧾 Yêu Cầu 8 — Chi Tiết Đơn Hàng Đầy Đủ</h1>
                    <p className="page-subtitle">Mặt hàng, số lượng đặt, khách hàng, cửa hàng và thành phố của một đơn đặt hàng</p>
                </div>
            </div>
            <ErrAlert msg={error} />
            <div className="chart-card">
                <div style={{ display: 'flex', gap: 12, alignItems: 'flex-end', marginBottom: 20, flexWrap: 'wrap' }}>
                    <SelectField
                        label="Chọn Đơn Đặt Hàng"
                        value={selectedDon}
                        onChange={setSelectedDon}
                        options={orders.map(o => ({ value: o.maDon, label: `${o.maDon} — ${o.tenKH} (${o.ngayDatHang})` }))}
                        placeholder="-- Chọn đơn hàng --"
                    />
                    <button className="btn-primary-modern" onClick={handleSearch} disabled={!selectedDon || loading}>
                        🔍 Xem Chi Tiết
                    </button>
                </div>

                {data.length > 0 && (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 10, marginBottom: 16 }}>
                        {[
                            { label: 'Mã Đơn', value: data[0]?.maDon, color: '#a5b4fc' },
                            { label: 'Khách Hàng', value: data[0]?.tenKH, color: '#6ee7b7' },
                            { label: 'Ngày Đặt', value: data[0]?.ngayDatHang, color: '#fcd34d' },
                            { label: 'Cửa Hàng', value: `CH ${data[0]?.maCH}`, color: '#67e8f9' },
                            { label: 'Thành Phố', value: data[0]?.tenTP, color: '#c4b5fd' },
                            { label: 'Tổng Tiền', value: fmtVnd(total), color: '#f9a8d4' },
                        ].map((s, i) => (
                            <div key={i} style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid var(--border-color)', borderRadius: 10, padding: '12px 14px' }}>
                                <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginBottom: 4 }}>{s.label}</div>
                                <div style={{ fontWeight: 700, color: s.color, fontSize: '0.92rem' }}>{s.value}</div>
                            </div>
                        ))}
                    </div>
                )}

                {loading ? <Spinner /> : data.length > 0 ? (
                    <DataTable
                        rows={data}
                        cols={[
                            { key: 'tenMatHang', label: 'Mặt Hàng', render: v => <strong>{v}</strong> },
                            { key: 'kichCo', label: 'Kích Cỡ', render: v => <span className="table-badge cyan">{v}</span> },
                            { key: 'soLuongDat', label: 'SL Đặt', render: v => <span style={{ color: '#fcd34d', fontWeight: 600 }}>{fmt(v)}</span> },
                            { key: 'thanhTien', label: 'Thành Tiền', render: v => <span style={{ color: '#6ee7b7', fontWeight: 700 }}>{fmtVnd(v)}</span> },
                        ]}
                    />
                ) : searched && !loading ? (
                    <Empty msg="Không có dữ liệu" />
                ) : (
                    <Empty msg="Chọn đơn hàng để xem chi tiết" />
                )}
            </div>
        </div>
    );
};

// ═══════════════════════════════════════════════════════════════════════════
// YÊU CẦU 9 — Phân loại KH du lịch / bưu điện / cả hai
// ═══════════════════════════════════════════════════════════════════════════
export const YC9 = () => {
    const [data, setData] = useState({ duLich: [], buuDien: [], caHai: [] });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [activeTab, setActiveTab] = useState('duLich');
    const [search, setSearch] = useState('');

    useEffect(() => {
        setLoading(true);
        axios.get(`${API}/9`)
            .then(r => setData(r.data))
            .catch(() => setError('Không thể tải dữ liệu. Kiểm tra BTL_IDB.'))
            .finally(() => setLoading(false));
    }, []);

    const tabs = [
        { key: 'duLich', icon: '✈️', label: 'Du Lịch', color: 'purple', badgeClass: 'purple' },
        { key: 'buuDien', icon: '📬', label: 'Bưu Điện', color: 'cyan', badgeClass: 'cyan' },
        { key: 'caHai', icon: '🔀', label: 'Cả Hai Loại', color: 'green', badgeClass: 'green' },
    ];

    const tab = tabs.find(t => t.key === activeTab);
    const filtered = (data[activeTab] || []).filter(c =>
        !search || c.tenKH.toLowerCase().includes(search.toLowerCase()) || c.maKH.includes(search)
    );

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1 className="page-title">👥 Yêu Cầu 9 — Phân Loại Khách Hàng</h1>
                    <p className="page-subtitle">KH du lịch, KH đặt theo bưu điện, KH thuộc cả hai loại · BTL_IDB</p>
                </div>
            </div>
            <ErrAlert msg={error} />

            <StatRow items={[
                { icon: '✈️', label: 'Du Lịch', value: data.duLich?.length || 0, color: 'purple' },
                { icon: '📬', label: 'Bưu Điện', value: data.buuDien?.length || 0, color: 'cyan' },
                { icon: '🔀', label: 'Cả Hai Loại', value: data.caHai?.length || 0, color: 'green' },
                { icon: '👥', label: 'Tổng (không trùng)', value: [...new Set([...(data.duLich || []), ...(data.buuDien || [])].map(c => c.maKH))].length, color: 'amber' },
            ]} />

            <div className="chart-card">
                <div className="chart-card-header">
                    <div>
                        <div className="chart-card-title">{tab?.icon} Khách Hàng {tab?.label}</div>
                        <div className="chart-card-sub">{filtered.length} / {(data[activeTab] || []).length} bản ghi</div>
                    </div>
                    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
                        <div className="btn-group-modern">
                            {tabs.map(t => (
                                <button key={t.key} className={`btn-filter ${activeTab === t.key ? 'active' : ''}`}
                                    onClick={() => { setActiveTab(t.key); setSearch(''); }}>
                                    {t.icon} {t.label}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="search-bar" style={{ marginBottom: 16 }}>
                    <span className="search-icon">🔍</span>
                    <input placeholder="Tìm tên hoặc mã KH..." value={search} onChange={e => setSearch(e.target.value)} />
                </div>

                {loading ? <Spinner /> : (
                    <DataTable
                        rows={filtered}
                        cols={[
                            { key: 'maKH', label: 'Mã KH', render: v => <span className={`table-badge ${tab?.badgeClass}`}>{v}</span> },
                            { key: 'tenKH', label: 'Tên Khách Hàng', render: v => <strong>{v}</strong> },
                            { key: 'info', label: activeTab === 'duLich' ? 'Hướng Dẫn Viên' : activeTab === 'buuDien' ? 'Địa Chỉ Nhận Thư' : 'Ghi Chú',
                              render: v => v ? <span style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>📝 {v}</span> : <span style={{ color: 'var(--text-muted)', opacity: 0.5 }}>—</span>
                            },
                        ]}
                    />
                )}
            </div>
        </div>
    );
};
