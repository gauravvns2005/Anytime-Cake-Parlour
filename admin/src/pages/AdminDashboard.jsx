import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FiDollarSign, FiShoppingBag, FiClock, FiCheckCircle, FiXCircle, FiUsers, FiStar, FiGrid } from 'react-icons/fi';
import AdminHeader from '../components/AdminHeader';
import StatCard from '../components/StatCard';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalRevenue: 0,
    totalOrders: 0,
    pendingOrders: 0,
    completedOrders: 0,
    cancelledOrders: 0,
    usersCount: 0,
    popularCake: 'Royal Belgium Dark Chocolate',
    bestCategory: 'Birthday Cakes'
  });

  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get('/api/orders/admin/all')
      .then(res => {
        if (res.data.success) {
          setRecentOrders(res.data.orders.slice(0, 5));
          setStats(prev => ({
            ...prev,
            totalRevenue: res.data.stats.totalRevenue,
            totalOrders: res.data.stats.totalOrders,
            pendingOrders: res.data.stats.pendingOrders,
            completedOrders: res.data.stats.completedOrders,
            cancelledOrders: res.data.stats.cancelledOrders
          }));
        }
      })
      .catch(err => console.error(err));

    axios.get('/api/users/admin/all')
      .then(res => {
        if (res.data.success) {
          setStats(prev => ({ ...prev, usersCount: res.data.users.length }));
        }
      })
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <AdminHeader title="Dashboard Overview" />

      <div className="admin-content-area">
        <div className="stat-cards-grid">
          <StatCard title="Total Revenue" value={`₹${stats.totalRevenue}`} icon={FiDollarSign} bg="rgba(46, 139, 87, 0.15)" color="var(--success)" />
          <StatCard title="Total Orders" value={stats.totalOrders} icon={FiShoppingBag} bg="rgba(232, 93, 117, 0.15)" color="var(--primary)" />
          <StatCard title="Pending Orders" value={stats.pendingOrders} icon={FiClock} bg="rgba(244, 197, 66, 0.2)" color="#B5880F" />
          <StatCard title="Completed Orders" value={stats.completedOrders} icon={FiCheckCircle} bg="rgba(46, 139, 87, 0.15)" color="var(--success)" />
          <StatCard title="Cancelled Orders" value={stats.cancelledOrders} icon={FiXCircle} bg="rgba(217, 83, 79, 0.15)" color="var(--danger)" />
          <StatCard title="Registered Customers" value={stats.usersCount} icon={FiUsers} bg="rgba(0, 123, 255, 0.15)" color="#007BFF" />
          <StatCard title="Popular Cake" value={stats.popularCake} icon={FiStar} bg="rgba(107, 66, 38, 0.15)" color="var(--secondary)" />
          <StatCard title="Top Category" value={stats.bestCategory} icon={FiGrid} bg="rgba(232, 93, 117, 0.15)" color="var(--primary)" />
        </div>

        <div style={{ background: 'white', borderRadius: '12px', padding: '24px', border: '1px solid var(--border-color)' }}>
          <h3 style={{ fontSize: '1.2rem', marginBottom: '16px', color: 'var(--secondary)' }}>Recent Customer Orders</h3>

          {loading ? (
            <p>Loading analytics...</p>
          ) : (
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Delivery Slot</th>
                  <th>Total Amount</th>
                  <th>Payment</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map(o => (
                  <tr key={o._id}>
                    <td><strong style={{ color: 'var(--primary)' }}>#{o.orderId}</strong></td>
                    <td>{o.customerName}</td>
                    <td>{o.deliveryDate} ({o.deliveryTimeSlot})</td>
                    <td><strong>₹{o.totalAmount}</strong></td>
                    <td><span className={`status-pill ${o.paymentStatus === 'Paid' ? 'status-success' : 'status-warning'}`}>{o.paymentStatus}</span></td>
                    <td><span className="status-pill status-info">{o.orderStatus}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
