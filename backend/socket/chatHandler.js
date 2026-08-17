import ChatMessage from '../models/ChatMessage.js';

export const initSocket = (io) => {
  io.on('connection', (socket) => {
    console.log(`[Socket.io] Client connected: ${socket.id}`);

    socket.on('join_room', (data) => {
      const { userId, customerEmail } = data || {};
      if (userId) {
        socket.join(String(userId));
        console.log(`[Socket.io] User ${userId} joined room: ${userId}`);
      }
      if (customerEmail) {
        const emailRoom = String(customerEmail).toLowerCase();
        socket.join(emailRoom);
        console.log(`[Socket.io] User joined email room: ${emailRoom}`);
      }
    });

    socket.on('send_message', async (data) => {
      try {
        const { sender, userId, userName, message } = data;
        const chatMsg = await ChatMessage.create({
          sender,
          userId,
          userName: userName || 'Customer',
          message
        });

        io.to(userId).emit('receive_message', chatMsg);
        io.emit('admin_new_message', chatMsg); 
      } catch (err) {
        console.error('[Socket Error]', err.message);
      }
    });

    socket.on('typing', (data) => {
      const { userId, isTyping, sender } = data;
      socket.to(userId).emit('user_typing', { sender, isTyping });
      io.emit('admin_typing_notice', { userId, sender, isTyping });
    });

    socket.on('update_order_status', (data) => {
      const { userId, orderId, orderStatus, customerEmail, message } = data;
      const notifData = {
        id: 'notif_' + Date.now(),
        orderId,
        orderStatus,
        customerEmail,
        userId,
        message: message || `Order #${orderId} status updated to ${orderStatus}!`,
        timestamp: new Date().toISOString(),
        read: false
      };

      if (userId) {
        io.to(String(userId)).emit('order_status_updated', notifData);
      }
      if (customerEmail) {
        io.to(String(customerEmail).toLowerCase()).emit('order_status_updated', notifData);
      }
    });

    socket.on('disconnect', () => {
      console.log(`[Socket.io] Client disconnected: ${socket.id}`);
    });
  });
};
