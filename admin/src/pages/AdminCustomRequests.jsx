import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { FiEye, FiCheckCircle, FiXCircle, FiDollarSign } from 'react-icons/fi';
import { FaCakeCandles } from 'react-icons/fa6';
import AdminHeader from '../components/AdminHeader';

const AdminCustomRequests = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedReq, setSelectedReq] = useState(null);

  const [quotedPrice, setQuotedPrice] = useState('');
  const [bakerNotes, setBakerNotes] = useState('');

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = () => {
    setLoading(true);
    axios.get('/api/custom-cakes/admin/all')
      .then(res => {
        if (res.data.success) setRequests(res.data.requests);
      })
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  };

  const handleOpenModal = (reqItem) => {
    setSelectedReq(reqItem);
    setQuotedPrice(reqItem.adminPrice || '');
    setBakerNotes(reqItem.adminNotes || '');
  };

  const handleUpdateStatus = async (status) => {
    if (status === 'Approved' && (!quotedPrice || Number(quotedPrice) <= 0)) {
      return toast.error('Please enter a valid quoted price before approving!');
    }

    try {
      const res = await axios.put(`/api/custom-cakes/admin/${selectedReq._id}/status`, {
        status,
        adminPrice: Number(quotedPrice) || 0,
        adminNotes: bakerNotes
      });

      if (res.data.success) {
        toast.success(`Custom request set to '${status}' with price ₹${quotedPrice || 0}!`);
        fetchRequests();
        setSelectedReq(null);
      }
    } catch (err) {
      toast.error('Failed to update request status');
    }
  };

  return (
    <div>
      <AdminHeader title="Custom Cake Design Requests" />

      <div className="admin-content-area">
        <div style={{ marginBottom: '20px' }}>
          <p style={{ color: 'var(--text-gray)' }}>Review customer custom cake designs & uploaded reference photos. Set custom pricing, add baker notes, and approve for instant customer checkout.</p>
        </div>

        {loading ? (
          <p>Loading custom requests...</p>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Reference</th>
                <th>Cake Title</th>
                <th>Customer</th>
                <th>Flavor & Weight</th>
                <th>Target Date</th>
                <th>Quoted Price</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {requests.map(r => (
                <tr key={r._id}>
                  <td>
                    {r.referenceImage ? (
                      <img src={r.referenceImage} alt="Ref" style={{ width: '48px', height: '48px', borderRadius: '8px', objectFit: 'cover', border: '1px solid var(--border-color)' }} />
                    ) : (
                      <div style={{ width: '48px', height: '48px', borderRadius: '8px', background: '#F4E4E6', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary)' }}>
                        <FaCakeCandles size={20} />
                      </div>
                    )}
                  </td>
                  <td><strong>{r.cakeTitle}</strong></td>
                  <td>
                    <strong>{r.customerName}</strong>
                    <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-gray)' }}>{r.customerPhone}</span>
                  </td>
                  <td>{r.preferredFlavor} ({r.preferredWeight})</td>
                  <td><strong>{r.eventDate}</strong></td>
                  <td><strong style={{ color: 'var(--primary)' }}>{r.adminPrice ? `₹${r.adminPrice}` : 'Unquoted'}</strong></td>
                  <td>
                    <span className={`status-pill ${
                      r.status === 'Approved' ? 'status-success' :
                      r.status === 'Rejected' ? 'status-danger' : 'status-warning'
                    }`}>
                      {r.status}
                    </span>
                  </td>
                  <td>
                    <button onClick={() => handleOpenModal(r)} style={{ background: 'var(--primary)', color: 'white', padding: '6px 12px', borderRadius: '6px', fontSize: '0.85rem' }}>
                      <FiEye /> Review & Quote
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {selectedReq && (
        <div className="modal-backdrop" onClick={() => setSelectedReq(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '650px' }}>
            <h3 style={{ fontSize: '1.4rem', color: 'var(--primary)', marginBottom: '16px' }}>
              Review Custom Request: {selectedReq.cakeTitle}
            </h3>

            <div style={{ display: 'grid', gridTemplateColumns: '140px 1fr', gap: '20px', marginBottom: '20px' }}>
              <div>
                {selectedReq.referenceImage ? (
                  <img src={selectedReq.referenceImage} alt="Reference Photo" style={{ width: '100%', height: '140px', borderRadius: '12px', objectFit: 'cover', border: '2px solid var(--primary)' }} />
                ) : (
                  <div style={{ width: '100%', height: '140px', borderRadius: '12px', background: '#F4E4E6', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary)' }}>
                    <FaCakeCandles size={40} />
                  </div>
                )}
              </div>

              <div style={{ fontSize: '0.9rem', lineHeight: 1.6 }}>
                <p><strong>Customer:</strong> {selectedReq.customerName} ({selectedReq.customerEmail})</p>
                <p><strong>Phone:</strong> {selectedReq.customerPhone}</p>
                <p><strong>Flavor & Weight:</strong> {selectedReq.preferredFlavor} • {selectedReq.preferredWeight}</p>
                <p><strong>Target Date:</strong> {selectedReq.eventDate}</p>
                <p style={{ margin: '8px 0', color: 'var(--secondary)', background: '#FAF0F2', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                  <strong>Requirements:</strong> "{selectedReq.description}"
                </p>
              </div>
            </div>

            <div style={{ background: 'var(--admin-bg)', padding: '20px', borderRadius: '12px', marginBottom: '20px', border: '1px solid var(--border-color)' }}>
              <h4 style={{ fontSize: '1.05rem', color: 'var(--secondary)', marginBottom: '12px' }}>Admin Price Quotation & Notes</h4>
              <div className="form-group">
                <label className="form-label">Quoted Price (₹ INR) *</label>
                <input
                  type="number"
                  placeholder="e.g. 1800"
                  className="form-input"
                  value={quotedPrice}
                  onChange={(e) => setQuotedPrice(e.target.value)}
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Baker's Note for Customer (Optional)</label>
                <textarea
                  rows={2}
                  placeholder="e.g. Yes! We can bake 2kg eggless unicorn cake with chocolate piping ready by target date."
                  className="form-textarea"
                  value={bakerNotes}
                  onChange={(e) => setBakerNotes(e.target.value)}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <button
                onClick={() => handleUpdateStatus('Approved')}
                style={{ background: 'var(--success)', color: 'white', padding: '12px', borderRadius: '8px', fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
              >
                <FiCheckCircle /> Approve & Quote Price
              </button>

              <button
                onClick={() => handleUpdateStatus('Rejected')}
                style={{ background: 'var(--danger)', color: 'white', padding: '12px', borderRadius: '8px', fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
              >
                <FiXCircle /> Reject Request
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminCustomRequests;
