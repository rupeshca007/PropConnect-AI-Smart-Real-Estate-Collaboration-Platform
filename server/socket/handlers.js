const logger = require('../utils/logger');

module.exports = function setupSocketHandlers(io) {
  const onlineUsers = new Map(); // userId -> socketId

  io.on('connection', (socket) => {
    logger.info(`🔌 Socket connected: ${socket.id}`);

    // User joins
    socket.on('user:join', (userId) => {
      onlineUsers.set(userId, socket.id);
      socket.userId = userId;
      // Broadcast user online status
      io.emit('user:online', { userId, online: true });
      logger.info(`👤 User ${userId} is online`);
    });

    // Join conversation room
    socket.on('chat:join', (conversationId) => {
      socket.join(`chat:${conversationId}`);
      logger.info(`💬 Socket ${socket.id} joined chat:${conversationId}`);
    });

    // Send message
    socket.on('chat:message', (data) => {
      const { conversationId, message } = data;
      // Broadcast to all in the conversation room except sender
      socket.to(`chat:${conversationId}`).emit('chat:message', message);
      logger.info(`📨 Message sent in chat:${conversationId}`);
    });

    // Typing indicator
    socket.on('chat:typing', ({ conversationId, userId, isTyping }) => {
      socket.to(`chat:${conversationId}`).emit('chat:typing', { userId, isTyping });
    });

    // Read receipts
    socket.on('chat:read', ({ conversationId, messageIds, userId }) => {
      socket.to(`chat:${conversationId}`).emit('chat:read', { messageIds, userId });
    });

    // Booking updates
    socket.on('booking:update', (data) => {
      const { userId, booking } = data;
      const targetSocket = onlineUsers.get(userId);
      if (targetSocket) {
        io.to(targetSocket).emit('booking:update', booking);
      }
    });

    // Notification push
    socket.on('notification:send', ({ targetUserId, notification }) => {
      const targetSocket = onlineUsers.get(targetUserId);
      if (targetSocket) {
        io.to(targetSocket).emit('notification:new', notification);
      }
    });

    // Disconnect
    socket.on('disconnect', () => {
      if (socket.userId) {
        onlineUsers.delete(socket.userId);
        io.emit('user:online', { userId: socket.userId, online: false });
        logger.info(`👋 User ${socket.userId} went offline`);
      }
      logger.info(`🔌 Socket disconnected: ${socket.id}`);
    });
  });
};
