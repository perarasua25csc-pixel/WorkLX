const jwt = require('jsonwebtoken');
const { Server } = require('socket.io');
const { getJwtSecret } = require('../middleware/auth');

function initSocket(httpServer, allowedOrigins) {
  const io = new Server(httpServer, {
    cors: {
      origin: allowedOrigins,
      methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE'],
      credentials: true
    }
  });

  io.use((socket, next) => {
    try {
      const token =
        socket.handshake.auth?.token ||
        (socket.handshake.headers.authorization || '').replace(/^Bearer\s+/i, '');
      if (!token) {
        return next(new Error('Unauthorized: missing socket token'));
      }
      const decoded = jwt.verify(token, getJwtSecret());
      socket.user = { id: decoded.id, role: decoded.role };
      next();
    } catch (err) {
      next(new Error('Unauthorized: invalid socket token'));
    }
  });

  io.on('connection', (socket) => {
    const { id, role } = socket.user;
    // Join strictly scoped per-user room so notifications reach only the intended recipient
    socket.join(`user:${id}`);
    if (role === 'admin') {
      socket.join('role:admin');
    }

    socket.on('disconnect', () => {
      // Rooms are cleaned up automatically by Socket.io
    });
  });

  return io;
}

module.exports = initSocket;
