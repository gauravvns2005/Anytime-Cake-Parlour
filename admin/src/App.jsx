import React, { useContext } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { AdminAuthContext } from './context/AdminAuthContext';
import AdminSidebar from './components/AdminSidebar';
import ScrollToTop from './components/ScrollToTop';
import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';
import AdminCakes from './pages/AdminCakes';
import AdminCategories from './pages/AdminCategories';
import AdminOrders from './pages/AdminOrders';
import AdminCoupons from './pages/AdminCoupons';
import AdminDeals from './pages/AdminDeals';
import AdminUsers from './pages/AdminUsers';
import AdminReviews from './pages/AdminReviews';
import AdminChat from './pages/AdminChat';
import AdminSettings from './pages/AdminSettings';
import AdminCustomRequests from './pages/AdminCustomRequests';

const ProtectedAdminRoute = ({ children }) => {
  const { admin } = useContext(AdminAuthContext);
  if (!admin) {
    return <Navigate to="/login" replace />;
  }
  return (
    <div className="admin-app-wrapper">
      <AdminSidebar />
      <div className="admin-main-wrapper">
        {children}
      </div>
    </div>
  );
};

function App() {
  const { admin } = useContext(AdminAuthContext);

  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/login" element={admin ? <Navigate to="/" replace /> : <AdminLogin />} />

        <Route path="/" element={<ProtectedAdminRoute><AdminDashboard /></ProtectedAdminRoute>} />
        <Route path="/cakes" element={<ProtectedAdminRoute><AdminCakes /></ProtectedAdminRoute>} />
        <Route path="/categories" element={<ProtectedAdminRoute><AdminCategories /></ProtectedAdminRoute>} />
        <Route path="/orders" element={<ProtectedAdminRoute><AdminOrders /></ProtectedAdminRoute>} />
        <Route path="/custom-requests" element={<ProtectedAdminRoute><AdminCustomRequests /></ProtectedAdminRoute>} />
        <Route path="/coupons" element={<ProtectedAdminRoute><AdminCoupons /></ProtectedAdminRoute>} />
        <Route path="/deals" element={<ProtectedAdminRoute><AdminDeals /></ProtectedAdminRoute>} />
        <Route path="/users" element={<ProtectedAdminRoute><AdminUsers /></ProtectedAdminRoute>} />
        <Route path="/reviews" element={<ProtectedAdminRoute><AdminReviews /></ProtectedAdminRoute>} />
        <Route path="/chat" element={<ProtectedAdminRoute><AdminChat /></ProtectedAdminRoute>} />
        <Route path="/settings" element={<ProtectedAdminRoute><AdminSettings /></ProtectedAdminRoute>} />
      </Routes>

      <ToastContainer
        position="top-right"
        autoClose={2500}
        hideProgressBar={false}
        newestOnTop={true}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        limit={3}
        theme="colored"
      />
    </>
  );
}

export default App;
