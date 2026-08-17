import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { io } from 'socket.io-client';
import { toast } from 'react-toastify';
import { FiEye, FiCheckCircle } from 'react-icons/fi';
import AdminHeader from '../components/AdminHeader';

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    const s = io('http://localhost:5000', { transports: ['websocket', 'polling'] });
    setSocket(s);

    fetchOrders();

    return () => s.disconnect();
  }, []);

  const fetchOrders = () => {
    setLoading(true);
    axios.get('/api/orders/admin/all')
      .then(res => {
        if (res.data.success) setOrders(res.data.orders);
      })
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  };

  const handleUpdateStatus = async (orderId, status) => {
    try {
      const res = await axios.put(`/api/orders/admin/${orderId}/status`, { status });
      if (res.data.success) {
        toast.success(`Order status updated to '${status}'`);
        fetchOrders();
        if (selectedOrder && selectedOrder._id === orderId) {
          setSelectedOrder(res.data.order);
        }

        if (socket && res.data.order) {
          const targetUserId = res.data.order.user ? (res.data.order.user._id || res.data.order.user) : null;
          socket.emit('update_order_status', {
            userId: targetUserId,
            orderId: res.data.order.orderId,
            orderStatus: status,
            customerEmail: res.data.order.customerEmail,
            message: `Your order #${res.data.order.orderId} status has been updated to ${status.toUpperCase()}!`
          });
        }
      }
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  return (
    <div>
      <AdminHeader title="Order Workflow Management" />

      <div className="admin-content-area">
        <div style={{ marginBottom: '20px' }}>
          <p style={{ color: 'var(--text-gray)' }}>Real-time order workflow management. Update status from Placed → Accepted → Preparing → Ready → Completed → Cancelled.</p>
        </div>

        {loading ? (
          <p>Loading live orders...</p>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Order Ref</th>
                <th>Customer</th>
                <th>Fulfillment</th>
                <th>Date & Slot</th>
                <th>Total</th>
                <th>Payment</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {orders.map(o => (
                <tr key={o._id}>
                  <td><strong style={{ color: 'var(--primary)' }}>#{o.orderId}</strong></td>
                  <td>
                    <strong>{o.customerName}</strong>
                    <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-gray)' }}>{o.customerPhone}</span>
                  </td>
                  <td><span className="badge badge-secondary">{o.deliveryType?.toUpperCase()}</span></td>
                  <td>{o.deliveryDate} ({o.deliveryTimeSlot})</td>
                  <td><strong>₹{o.totalAmount}</strong></td>
                  <td><span className={`status-pill ${o.paymentStatus === 'Paid' ? 'status-success' : 'status-warning'}`}>{o.paymentStatus}</span></td>
                  <td>
                    {o.orderStatus === 'Cancelled' ? (
                      <span style={{ background: '#F8D7DA', color: '#721C24', padding: '6px 12px', borderRadius: '6px', fontWeight: 700, fontSize: '0.82rem', border: '1px solid #F5C6CB', display: 'inline-block' }}>
                        Cancelled (Locked)
                      </span>
                    ) : (
                      <select
                        value={o.orderStatus}
                        onChange={(e) => handleUpdateStatus(o._id, e.target.value)}
                        style={{ padding: '6px 10px', borderRadius: '6px', border: '1px solid var(--border-color)', fontSize: '0.85rem', fontWeight: 600 }}
                      >
                        <option value="Placed">Placed</option>
                        <option value="Accepted">Accepted</option>
                        <option value="Preparing">Preparing</option>
                        <option value="Ready">Ready</option>
                        <option value="Completed">Completed</option>
                        <option value="Cancelled" disabled>Cancelled</option>
                      </select>
                    )}
                  </td>
                  <td>
                    <button onClick={() => setSelectedOrder(o)} style={{ background: 'var(--primary)', color: 'white', padding: '6px 12px', borderRadius: '6px', fontSize: '0.85rem', border: 'none', cursor: 'pointer' }}>
                      <FiEye /> View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {selectedOrder && (
        <div className="modal-backdrop" onClick={() => setSelectedOrder(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '600px' }}>
            <h3 style={{ fontSize: '1.4rem', color: 'var(--primary)', marginBottom: '16px' }}>
              Order Summary #{selectedOrder.orderId}
            </h3>

            <div style={{ fontSize: '0.9rem', marginBottom: '20px', lineHeight: 1.6 }}>
              <p><strong>Customer:</strong> {selectedOrder.customerName} ({selectedOrder.customerEmail})</p>
              <p><strong>Phone:</strong> {selectedOrder.customerPhone}</p>
              <p><strong>Fulfillment:</strong> {selectedOrder.deliveryType.toUpperCase()}</p>
              {selectedOrder.shippingAddress?.street && (
                <p><strong>Address:</strong> {selectedOrder.shippingAddress.street}, {selectedOrder.shippingAddress.city} - {selectedOrder.shippingAddress.pincode}</p>
              )}
              <p><strong>Slot:</strong> {selectedOrder.deliveryDate} ({selectedOrder.deliveryTimeSlot})</p>
              <p><strong>Payment Method:</strong> {selectedOrder.paymentMethod} ({selectedOrder.paymentStatus})</p>
              {selectedOrder.orderNotes && <p style={{ color: 'var(--primary)' }}><strong>Notes:</strong> "{selectedOrder.orderNotes}"</p>}
            </div>

            <h4 style={{ marginBottom: '10px' }}>Items ({selectedOrder.orderItems.length})</h4>
            <div style={{ background: 'var(--admin-bg)', padding: '16px', borderRadius: '8px', marginBottom: '20px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {selectedOrder.orderItems.map((item, idx) => (
                <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '0.88rem' }}>
                  <img
                    src={item.image || (item.images && item.images[0]) || 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&q=80&w=300'}
                    alt={item.name}
                    style={{ width: '48px', height: '48px', borderRadius: '8px', objectFit: 'cover', border: '1px solid #DDD' }}
                  />
                  <div style={{ flex: 1 }}>
                    <strong style={{ display: 'block', color: 'var(--secondary)' }}>{item.name}</strong>
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-gray)' }}>
                      {item.selectedWeight || item.weight || '0.5 KG'} • {item.selectedFlavor || item.flavor || 'Belgian Chocolate'} x {item.quantity}
                    </span>
                  </div>
                  <strong style={{ color: 'var(--primary)' }}>₹{item.price * item.quantity}</strong>
                </div>
              ))}
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '10px', borderTop: '1px solid #DDD', fontSize: '1rem' }}>
                <strong>Grand Total</strong>
                <strong style={{ color: 'var(--primary)' }}>₹{selectedOrder.totalAmount}</strong>
              </div>
            </div>

            <button onClick={() => setSelectedOrder(null)} style={{ width: '100%', padding: '12px', background: 'var(--secondary)', color: 'white', borderRadius: '8px', fontWeight: 600, border: 'none', cursor: 'pointer' }}>
              Close Order Window
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminOrders;
