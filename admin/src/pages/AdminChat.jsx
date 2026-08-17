import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { io } from 'socket.io-client';
import { toast } from 'react-toastify';
import { FiSend, FiUser, FiMessageSquare, FiBell } from 'react-icons/fi';
import AdminHeader from '../components/AdminHeader';


const playNotificationChime = () => {
  try {
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(587.33, audioCtx.currentTime); 
    osc.frequency.exponentialRampToValueAtTime(880, audioCtx.currentTime + 0.15); 
    gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.3);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.3);
  } catch (e) {
  }
};

const AdminChat = () => {
  const [activeUsers, setActiveUsers] = useState([]);
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputMsg, setInputMsg] = useState('');
  const [socket, setSocket] = useState(null);
  const [unreadUsers, setUnreadUsers] = useState({});
  const messagesEndRef = useRef(null);
  const selectedUserRef = useRef(selectedUserId);

  useEffect(() => {
    selectedUserRef.current = selectedUserId;
    if (selectedUserId) {
      setUnreadUsers(prev => ({ ...prev, [selectedUserId]: false }));
    }
  }, [selectedUserId]);

  useEffect(() => {
    const s = io('http://localhost:5000', { transports: ['websocket', 'polling'] });
    setSocket(s);

    fetchActiveUsers();

    s.on('admin_new_message', (msg) => {
      fetchActiveUsers();

      if (msg.sender === 'customer') {
        playNotificationChime();
        toast.info(`Customer Message from ${msg.userName}: "${msg.message}"`, { toastId: `admin-chat-${msg.userName}` });

        if (selectedUserRef.current !== msg.userId) {
          setUnreadUsers(prev => ({ ...prev, [msg.userId]: true }));
        }
      }

      if (selectedUserRef.current === msg.userId) {
        setMessages(prev => [...prev, msg]);
      }
    });

    return () => s.disconnect();
  }, []);

  const fetchActiveUsers = () => {
    axios.get('/api/chat/admin/active-users')
      .then(res => {
        if (res.data.success) {
          setActiveUsers(res.data.users);
          if (!selectedUserRef.current && res.data.users.length > 0) {
            setSelectedUserId(res.data.users[0]._id);
          }
        }
      });
  };

  useEffect(() => {
    if (selectedUserId) {
      axios.get(`/api/chat/history/${selectedUserId}`)
        .then(res => {
          if (res.data.success) setMessages(res.data.messages);
        });
    }
  }, [selectedUserId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendReply = (e) => {
    e.preventDefault();
    if (!inputMsg.trim() || !socket || !selectedUserId) return;

    socket.emit('send_message', {
      sender: 'admin',
      userId: selectedUserId,
      userName: 'Anytime Cake Support',
      message: inputMsg
    });

    setInputMsg('');
  };

  return (
    <div>
      <AdminHeader title="Live Customer Support Desk" />

      <div className="admin-content-area">
        <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: '20px', height: '650px', background: 'white', border: '1px solid var(--border-color)', borderRadius: '12px', overflow: 'hidden' }}>
          <div style={{ borderRight: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column' }}>
            <div style={{ padding: '16px', background: 'var(--admin-bg)', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h4 style={{ fontSize: '1rem', color: 'var(--secondary)' }}>Active Conversations</h4>
              <span className="status-pill status-success" style={{ fontSize: '0.72rem' }}>Live Socket.io</span>
            </div>

            <div style={{ flex: 1, overflowY: 'auto' }}>
              {activeUsers.length === 0 ? (
                <div style={{ padding: '20px', textAlign: 'center', color: 'var(--text-gray)', fontSize: '0.85rem' }}>
                  No active customer chats yet.
                </div>
              ) : (
                activeUsers.map(u => (
                  <div
                    key={u._id}
                    onClick={() => setSelectedUserId(u._id)}
                    style={{
                      padding: '14px 16px',
                      borderBottom: '1px solid var(--border-color)',
                      cursor: 'pointer',
                      background: selectedUserId === u._id ? 'rgba(232, 93, 117, 0.08)' : (unreadUsers[u._id] ? '#FFF8F0' : 'transparent'),
                      borderLeft: selectedUserId === u._id ? '4px solid var(--primary)' : (unreadUsers[u._id] ? '4px solid #E85D75' : 'none'),
                      position: 'relative'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                      <strong style={{ fontSize: '0.9rem', color: 'var(--secondary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        {u.userName}
                        {unreadUsers[u._id] && <span style={{ width: '8px', height: '8px', background: '#E85D75', borderRadius: '50%', display: 'inline-block' }} title="New Message!" />}
                      </strong>
                      <span style={{ fontSize: '0.7rem', color: 'var(--text-gray)' }}>{new Date(u.lastMessageTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                    <p style={{ fontSize: '0.8rem', color: unreadUsers[u._id] ? 'var(--secondary)' : 'var(--text-gray)', fontWeight: unreadUsers[u._id] ? 700 : 400, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{u.lastMessage}</p>
                  </div>
                ))
              )}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', background: '#FAF9F8' }}>
            {selectedUserId ? (
              <>
                <div style={{ padding: '16px 24px', background: 'white', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h4 style={{ color: 'var(--secondary)' }}>Chatting with: <strong>{activeUsers.find(u => u._id === selectedUserId)?.userName || 'Customer'}</strong></h4>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-gray)' }}>ID: {selectedUserId}</span>
                </div>

                <div style={{ flex: 1, padding: '20px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {messages.map((m, idx) => (
                    <div
                      key={idx}
                      style={{
                        alignSelf: m.sender === 'admin' ? 'flex-end' : 'flex-start',
                        background: m.sender === 'admin' ? 'var(--primary)' : 'white',
                        color: m.sender === 'admin' ? 'white' : 'var(--text-dark)',
                        padding: '10px 16px',
                        borderRadius: '12px',
                        maxWidth: '70%',
                        fontSize: '0.9rem',
                        border: m.sender === 'admin' ? 'none' : '1px solid var(--border-color)',
                        boxShadow: '0 2px 6px rgba(0,0,0,0.05)'
                      }}
                    >
                      {m.message}
                    </div>
                  ))}
                  <div ref={messagesEndRef} />
                </div>

                <form onSubmit={handleSendReply} style={{ padding: '16px', background: 'white', borderTop: '1px solid var(--border-color)', display: 'flex', gap: '10px' }}>
                  <input
                    type="text"
                    placeholder="Type official support response..."
                    style={{ flex: 1, padding: '12px 16px', borderRadius: '24px', border: '1px solid var(--border-color)', outline: 'none' }}
                    value={inputMsg}
                    onChange={e => setInputMsg(e.target.value)}
                  />
                  <button type="submit" style={{ background: 'var(--primary)', color: 'white', padding: '0 20px', borderRadius: '24px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px', border: 'none', cursor: 'pointer' }}>
                    Reply <FiSend />
                  </button>
                </form>
              </>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-gray)' }}>
                Select a customer conversation to start messaging
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminChat;
