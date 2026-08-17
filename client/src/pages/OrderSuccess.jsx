import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import confetti from 'canvas-confetti';
import { FaDownload, FaShoppingBag, FaCheckCircle } from 'react-icons/fa';
import InvoiceModal from '../components/InvoiceModal';

const OrderSuccess = () => {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [isInvoiceOpen, setIsInvoiceOpen] = useState(false);

  useEffect(() => {
    confetti({
      particleCount: 120,
      spread: 80,
      origin: { y: 0.6 }
    });

    axios.get(`/api/orders/${orderId}`)
      .then(res => {
        if (res.data.success) {
          setOrder(res.data.order);
        }
      })
      .catch(err => console.error(err));
  }, [orderId]);

  return (
    <div className="section-padding">
      <div className="container" style={{ maxWidth: '750px' }}>
        <div style={{
          background: 'var(--white)',
          borderRadius: 'var(--radius-md)',
          padding: '40px',
          border: '1px solid var(--border-color)',
          boxShadow: 'var(--shadow-md)',
          textAlign: 'center'
        }}>
          <FaCheckCircle style={{ fontSize: '4.5rem', color: 'var(--success)', marginBottom: '16px' }} />
          <h1 style={{ fontSize: '2.4rem', color: 'var(--secondary)', marginBottom: '8px' }}>Order Placed Successfully!</h1>
          <p style={{ fontSize: '1.05rem', color: 'var(--text-muted)', marginBottom: '24px' }}>
            Thank you for choosing Anytime Cake Parlour. Your 100% eggless masterpiece is now queued in our kitchen.
          </p>

          <div style={{
            background: 'var(--bg-color)',
            padding: '20px',
            borderRadius: 'var(--radius-sm)',
            margin: '24px 0',
            textAlign: 'left',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <div>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Order Reference Number</span>
              <h3 style={{ fontSize: '1.4rem', color: 'var(--primary)' }}>#{orderId}</h3>
            </div>
            <div style={{ textAlign: 'right' }}>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Estimated Delivery</span>
              <h4 style={{ fontSize: '1rem', color: 'var(--secondary)' }}>
                {order ? `${order.deliveryDate} (${order.deliveryTimeSlot})` : 'Within 3 Hours'}
              </h4>
            </div>
          </div>

          {order && (
            <div style={{ textAlign: 'left', marginBottom: '30px' }}>
              <h4 style={{ marginBottom: '12px', color: 'var(--secondary)' }}>Items Summary</h4>
              {order.orderItems.map((item, idx) => (
                <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px dashed var(--border-color)', fontSize: '0.9rem' }}>
                  <span>{item.name} ({item.selectedWeight}) x {item.quantity}</span>
                  <strong>₹{Number(item.price * item.quantity).toLocaleString('en-IN')}</strong>
                </div>
              ))}
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '12px', fontSize: '1.1rem' }}>
                <strong>Total Paid ({order.paymentMethod})</strong>
                <strong style={{ color: 'var(--primary)' }}>₹{Number(order.totalAmount).toLocaleString('en-IN')}</strong>
              </div>
            </div>
          )}

          <div style={{ display: 'flex', gap: '16px', justifyContent: 'center' }}>
            <button className="btn-outline" onClick={() => setIsInvoiceOpen(true)}>
              <FaDownload /> View / Print Tax Invoice
            </button>
            <Link to="/cakes" className="btn-primary">
              <FaShoppingBag /> Continue Shopping
            </Link>
          </div>
        </div>
      </div>

      <InvoiceModal
        order={order}
        isOpen={isInvoiceOpen}
        onClose={() => setIsInvoiceOpen(false)}
      />
    </div>
  );
};

export default OrderSuccess;
