import React from 'react';
import { FiX, FiPrinter, FiCheckCircle } from 'react-icons/fi';
import { FaCakeCandles } from 'react-icons/fa6';
import '../styles/invoice.css';

const InvoiceModal = ({ order, isOpen, onClose }) => {
  if (!isOpen || !order) return null;

  const handlePrint = () => {
    window.print();
  };

  const invoiceDate = order.createdAt
    ? new Date(order.createdAt).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      })
    : new Date().toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      });

  const subtotal = order.subtotal || order.totalAmount || 0;
  const tax = order.tax || 0;
  const deliveryFee = order.deliveryFee || 0;
  const discountAmount = order.discountAmount || 0;
  const grandTotal = order.totalAmount || 0;

  return (
    <div className="invoice-modal-overlay" onClick={onClose}>
      <div className="invoice-modal-card" onClick={(e) => e.stopPropagation()}>
        {/* MODAL CONTROL BAR (HIDDEN IN PRINT) */}
        <div className="invoice-modal-header no-print">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <FiCheckCircle size={20} color="#27AE60" />
            <strong style={{ fontSize: '1rem', color: 'var(--secondary)' }}>Official Order Tax Invoice</strong>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <button className="btn-primary" onClick={handlePrint} style={{ padding: '8px 16px', fontSize: '0.85rem' }}>
              <FiPrinter /> Print / Save PDF
            </button>
            <button className="icon-btn" onClick={onClose} title="Close Invoice">
              <FiX size={20} />
            </button>
          </div>
        </div>

        {/* PRINTABLE INVOICE DOCUMENT */}
        <div id="printable-official-invoice" className="invoice-document">
          {/* INVOICE HEADER BRANDING */}
          <div className="invoice-brand-row">
            <div>
              <div className="invoice-logo">
                <FaCakeCandles className="logo-icon" />
                <span className="logo-text">ANYTIME CAKE PARLOUR</span>
              </div>
              <p className="invoice-brand-subtitle">100% Eggless Gourmet Bakery & Pâtisserie</p>
              <p className="invoice-address-line">
                Kanchanpur BLW Varanasi, Uttar Pradesh - 221004 • Care: +91 98765 43210<br />
                FSSAI Lic No: 10021011000458 • GSTIN: 07AAAAA0000A1Z5
              </p>
            </div>

            <div className="invoice-meta-box">
              <div className="invoice-title-badge">TAX INVOICE</div>
              <div className="meta-line">
                <span>Invoice No:</span>
                <strong>INV-{String(order._id).slice(-8).toUpperCase()}</strong>
              </div>
              <div className="meta-line">
                <span>Invoice Date:</span>
                <strong>{invoiceDate}</strong>
              </div>
              <div className="meta-line">
                <span>Order Status:</span>
                <strong style={{ color: '#27AE60', textTransform: 'uppercase' }}>{order.orderStatus || 'CONFIRMED'}</strong>
              </div>
            </div>
          </div>

          <div className="invoice-divider" />

          {/* BILLING & SHIPPING DETAILS */}
          <div className="invoice-details-grid">
            <div className="details-block">
              <h4 className="block-label">CUSTOMER & BILLING DETAILS</h4>
              <strong className="customer-name">{order.shippingAddress?.name || 'Valued Customer'}</strong>
              <p className="customer-info">{order.shippingAddress?.address}</p>
              <p className="customer-info">{order.shippingAddress?.city} - {order.shippingAddress?.pincode}</p>
              <p className="customer-info">Phone: {order.shippingAddress?.phone || 'N/A'}</p>
            </div>

            <div className="details-block">
              <h4 className="block-label">DELIVERY & PAYMENT METHOD</h4>
              <p className="customer-info">Delivery Date: <strong>{order.deliveryDate || 'Today'}</strong></p>
              <p className="customer-info">Time Slot: <strong>{order.deliveryTimeSlot || 'Standard Slot'}</strong></p>
              <p className="customer-info">Payment Mode: <strong>{order.paymentMethod || 'Online Payment'}</strong></p>
              <p className="customer-info">Payment Status: <strong style={{ color: order.paymentStatus === 'PAID' ? '#27AE60' : '#D35400' }}>{order.paymentStatus || 'PAID'}</strong></p>
            </div>
          </div>

          {/* ITEMIZED PRODUCTS TABLE */}
          <table className="invoice-items-table">
            <thead>
              <tr>
                <th style={{ width: '40px' }}>#</th>
                <th>Item Description</th>
                <th>Weight</th>
                <th style={{ textAlign: 'center' }}>Qty</th>
                <th style={{ textAlign: 'right' }}>Unit Price (₹)</th>
                <th style={{ textAlign: 'right' }}>Total (₹)</th>
              </tr>
            </thead>
            <tbody>
              {order.orderItems?.map((item, idx) => (
                <tr key={idx}>
                  <td>{idx + 1}</td>
                  <td>
                    <strong>{item.name}</strong>
                    {item.selectedFlavor && <span className="item-subdetail">Flavor: {item.selectedFlavor}</span>}
                    {item.customMessage && <span className="item-subdetail">Message: "{item.customMessage}"</span>}
                  </td>
                  <td>{item.selectedWeight || '0.5 KG'}</td>
                  <td style={{ textAlign: 'center' }}>{item.quantity}</td>
                  <td style={{ textAlign: 'right' }}>₹{Number(item.price).toLocaleString('en-IN')}</td>
                  <td style={{ textAlign: 'right', fontWeight: 700 }}>₹{Number(item.price * item.quantity).toLocaleString('en-IN')}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* SUMMARY BREAKDOWN & TOTAL */}
          <div className="invoice-summary-wrapper">
            <div className="invoice-notes-box">
              <strong>100% Eggless Quality Guarantee</strong>
              <p>
                All cakes are freshly prepared in isolated vegetarian parlour kitchens. Storage Instruction: Keep refrigerated below 5°C. Enjoy within 24 hours of delivery.
              </p>
            </div>

            <div className="invoice-calculation-box">
              <div className="calc-row">
                <span>Subtotal Amount:</span>
                <span>₹{Number(subtotal).toLocaleString('en-IN')}</span>
              </div>
              {tax > 0 && (
                <div className="calc-row">
                  <span>GST (5%):</span>
                  <span>₹{Number(tax).toLocaleString('en-IN')}</span>
                </div>
              )}
              {deliveryFee > 0 ? (
                <div className="calc-row">
                  <span>Delivery Charges:</span>
                  <span>₹{Number(deliveryFee).toLocaleString('en-IN')}</span>
                </div>
              ) : (
                <div className="calc-row">
                  <span>Delivery Charges:</span>
                  <span style={{ color: '#27AE60', fontWeight: 700 }}>FREE</span>
                </div>
              )}
              {discountAmount > 0 && (
                <div className="calc-row" style={{ color: '#27AE60' }}>
                  <span>Discount Applied:</span>
                  <span>-₹{Number(discountAmount).toLocaleString('en-IN')}</span>
                </div>
              )}
              <div className="calc-divider" />
              <div className="calc-row grand-total-row">
                <strong>Total Payable Amount:</strong>
                <strong>₹{Number(grandTotal).toLocaleString('en-IN')}</strong>
              </div>
            </div>
          </div>

          {/* OFFICIAL FOOTER SIGNATURE & STAMP */}
          <div className="invoice-footer-row">
            <div>
              <p className="computer-gen-msg">This is a computer-generated tax invoice. No signature required.</p>
              <p className="visit-msg">Thank you for ordering with Anytime Cake Parlour! 🎂</p>
            </div>
            <div className="auth-stamp-box">
              <div className="stamp-circle">PASSED PARLOUR FRESH</div>
              <div className="stamp-sign-line">Authorized Signatory</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InvoiceModal;
