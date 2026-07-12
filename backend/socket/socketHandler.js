const jwt = require('jsonwebtoken');
const User = require('../models/User');

const connectedUsers = new Map();

const setupSocket = (io) => {
  // Auth middleware for socket
  io.use(async (socket, next) => {
    const token = socket.handshake.auth.token || socket.handshake.query.token;
    if (!token) {
      socket.user = null;
      return next();
    }
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select('-password');
      socket.user = user;
      next();
    } catch {
      socket.user = null;
      next();
    }
  });

  io.on('connection', (socket) => {
    console.log(`Socket connected: ${socket.id}`);

    // Join user's personal room
    if (socket.user) {
      socket.join(`user_${socket.user._id}`);
      connectedUsers.set(socket.user._id.toString(), socket.id);
      console.log(`User ${socket.user.firstName} joined room user_${socket.user._id}`);
    }

    // Join clinic room (for clinic managers)
    socket.on('join_clinic', (clinicId) => {
      socket.join(`clinic_${clinicId}`);
    });

    // Leave clinic room
    socket.on('leave_clinic', (clinicId) => {
      socket.leave(`clinic_${clinicId}`);
    });

    // Doctor online status
    socket.on('doctor_online', (doctorId) => {
      socket.join(`doctor_${doctorId}`);
      io.emit('doctor_status_change', { doctorId, isOnline: true });
    });

    // Typing indicator for AI chat
    socket.on('typing', (data) => {
      socket.broadcast.emit('user_typing', data);
    });

    socket.on('disconnect', () => {
      if (socket.user) {
        connectedUsers.delete(socket.user._id.toString());
        io.emit('user_offline', { userId: socket.user._id });
      }
      console.log(`Socket disconnected: ${socket.id}`);
    });
  });
};

module.exports = { setupSocket, connectedUsers };
