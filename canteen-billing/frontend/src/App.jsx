import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import NavBar from './components/NavBar';
import MenuPage from './pages/MenuPage';
import OrderPage from './pages/OrderPage';
import BillPage from './pages/BillPage';
import ReportPage from './pages/ReportPage';

export default function App() {
  return (
    <BrowserRouter>
      <NavBar />
      <main className="main-content">
        <Routes>
          <Route path="/" element={<Navigate to="/order" replace />} />
          <Route path="/order" element={<OrderPage />} />
          <Route path="/bill" element={<BillPage />} />
          <Route path="/menu" element={<MenuPage />} />
          <Route path="/report" element={<ReportPage />} />
        </Routes>
      </main>
    </BrowserRouter>
  );
}
