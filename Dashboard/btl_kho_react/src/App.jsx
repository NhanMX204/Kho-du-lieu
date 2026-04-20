import './App.css';
import { Route, Routes } from 'react-router';
import { Layout } from './components/Layout';
import { HomePage } from './components/HomePage';
import FactHangNhapTable from './components/FactHangNhapTable';
import FactDatHang from './components/FactDatHang';
import { YC1, YC2, YC3, YC4, YC5, YC6, YC7, YC8, YC9 } from './components/YeuCauPage';

function App() {
    return (
        <Layout>
            <Routes>
                {/* Home */}
                <Route path="/" element={<HomePage />} />

                {/* OLAP Dashboards */}
                <Route path="/factHN" element={<FactHangNhapTable />} />
                <Route path="/factDH" element={<FactDatHang />} />

                {/* 9 Yêu Cầu Nghiệp Vụ */}
                <Route path="/yc/1" element={<YC1 />} />
                <Route path="/yc/2" element={<YC2 />} />
                <Route path="/yc/3" element={<YC3 />} />
                <Route path="/yc/4" element={<YC4 />} />
                <Route path="/yc/5" element={<YC5 />} />
                <Route path="/yc/6" element={<YC6 />} />
                <Route path="/yc/7" element={<YC7 />} />
                <Route path="/yc/8" element={<YC8 />} />
                <Route path="/yc/9" element={<YC9 />} />
            </Routes>
        </Layout>
    );
}

export default App;
