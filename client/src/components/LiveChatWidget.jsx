import React, { useState, useEffect, useContext, useRef } from 'react';
import { FiMessageSquare, FiX, FiSend } from 'react-icons/fi';
import { toast } from 'react-toastify';
import { SocketContext } from '../context/SocketContext';
import { AuthContext } from '../context/AuthContext';
import axios from 'axios';
import '../styles/chat.css';

const LiveChatWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputMsg, setInputMsg] = useState('');
  const [unreadCount, setUnreadCount] = useState(0);
  const socket = useContext(SocketContext);
  const { user } = useContext(AuthContext);
  const messagesEndRef = useRef(null);
  const isOpenRef = useRef(isOpen);

  const userId = user ? user._id : 'guest_' + (localStorage.getItem('guest_socket_id') || Math.random().toString(36).substring(7));

  useEffect(() => {
    isOpenRef.current = isOpen;
    if (isOpen) {
      setUnreadCount(0);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!localStorage.getItem('guest_socket_id') && !user) {
      localStorage.setItem('guest_socket_id', userId);
    }
  }, [user, userId]);

  useEffect(() => {
    if (!socket) return;

    socket.emit('join_room', { userId });

    const handleReceiveMessage = (newMsg) => {
      setMessages(prev => [...prev, newMsg]);

      if (newMsg.sender === 'admin') {
        toast.info(`Support Admin: "${newMsg.message}"`, { toastId: `chat-${newMsg.message}` });
        if (!isOpenRef.current) {
          setUnreadCount(prev => prev + 1);
        }
      }
    };

    socket.on('receive_message', handleReceiveMessage);

    return () => {
      socket.off('receive_message', handleReceiveMessage);
    };
  }, [socket, userId]);

  useEffect(() => {
    if (isOpen) {
      axios.get(`/api/chat/history/${userId}`)
        .then(res => {
          if (res.data.success) {
            setMessages(res.data.messages);
          }
        })
        .catch(err => console.log(err));
    }
  }, [isOpen, userId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!inputMsg.trim() || !socket) return;

    const data = {
      sender: 'customer',
      userId,
      userName: user ? user.name : 'Guest Customer',
      message: inputMsg
    };

    socket.emit('send_message', data);
    setInputMsg('');
  };

  useEffect(() => {
    const handleOpenChat = () => {
      setIsOpen(true);
      setUnreadCount(0);
    };
    window.addEventListener('open-live-chat', handleOpenChat);
    return () => window.removeEventListener('open-live-chat', handleOpenChat);
  }, []);

  return (
    <>
      <div className="chat-fab-wrapper">
        {!isOpen && (
          <div className="chat-fab-pill" onClick={() => { setIsOpen(true); setUnreadCount(0); }}>
            <span className="pulse-dot"></span>
            <span>{unreadCount > 0 ? `${unreadCount} New Support Message!` : 'Chat with Admin'}</span>
          </div>
        )}
        <button
          className="chat-widget-fab"
          onClick={() => {
            setIsOpen(!isOpen);
            if (!isOpen) setUnreadCount(0);
          }}
          title="Live Admin Support Chat"
          style={{ position: 'relative' }}
        >
          {isOpen ? <FiX /> : <FiMessageSquare />}
          {!isOpen && unreadCount > 0 && (
            <span className="chat-badge-count">{unreadCount}</span>
          )}
        </button>
      </div>

      {isOpen && (
        <div className="chat-window">
          <div className="chat-header">
            <h4><span className="online-dot"></span> Customer Support</h4>
            <button style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer' }} onClick={() => setIsOpen(false)}>
              <FiX size={18} />
            </button>
          </div>

          <div className="chat-messages-body">
            <div className="msg-bubble admin">
              👋 Hello! Welcome to Anytime Cake Parlour. How can we help you order your eggless cake today?
            </div>

            {messages.map((m, idx) => (
              <div key={idx} className={`msg-bubble ${m.sender}`}>
                {m.message}
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          <form className="chat-footer" onSubmit={handleSend}>
            <input
              type="text"
              placeholder="Ask us anything..."
              value={inputMsg}
              onChange={(e) => setInputMsg(e.target.value)}
            />
            <button type="submit">
              <FiSend />
            </button>
          </form>
        </div>
      )}
    </>
  );
};

export default LiveChatWidget;
