import { io } from 'socket.io-client';

const SOCKET_URL = process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000';

let socket = null;

/**
 * Create (or reuse) the single Socket.IO connection for this browser tab.
 */
export const connectSocket = (userId) => {
  if (socket && socket.connected) {
    socket.emit('user:online', { userId });
    socket.emit('user:join', { userId });
    return socket;
  }

  socket = io(SOCKET_URL, {
    transports: ['websocket', 'polling'],
    reconnection: true,
    reconnectionAttempts: 10,
    reconnectionDelay: 1000,
  });

  socket.on('connect', () => {
    socket.emit('user:online', { userId });
    socket.emit('user:join', { userId });
  });

  return socket;
};

export const getSocket = () => socket;

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

const socketService = { connectSocket, getSocket, disconnectSocket };

export default socketService;
