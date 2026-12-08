const User = require('../models/User');
const Message = require('../models/Message');
const Conversation = require('../models/Conversation');
const { findOrCreateConversation } = require('../controllers/messageController');

/**
 * In-memory map of userId -> Set of socket ids.
 * A user can be connected from several tabs/devices at once.
 */
const onlineUsers = new Map();

const addSocket = (userId, socketId) => {
  if (!onlineUsers.has(userId)) onlineUsers.set(userId, new Set());
  onlineUsers.get(userId).add(socketId);
};

const removeSocket = (userId, socketId) => {
  const set = onlineUsers.get(userId);
  if (!set) return false;
  set.delete(socketId);
  if (set.size === 0) {
    onlineUsers.delete(userId);
    return true; // user is now fully offline
  }
  return false;
};

const isOnline = (userId) => onlineUsers.has(userId);

const getOnlineUserIds = () => Array.from(onlineUsers.keys());

/**
 * Wire up every Socket.IO event used by the chat and the meeting room.
 */
const initSocket = (io) => {
  io.on('connection', (socket) => {
    // The client sends its user id right after connecting
    socket.on('user:online', async ({ userId }) => {
      if (!userId) return;
      socket.userId = userId;
      addSocket(userId, socket.id);

      try {
        await User.findByIdAndUpdate(userId, { isOnline: true, lastSeen: new Date() });
      } catch (e) {
        /* ignore - user may have been removed */
      }

      // Tell everyone this user is online
      io.emit('user:status', { userId, isOnline: true });
      // Send the full online list to the newly connected client
      socket.emit('users:online', getOnlineUserIds());

      // Any message waiting for this user is now delivered
      try {
        const pending = await Message.find({ receiver: userId, status: 'sent' });
        if (pending.length) {
          await Message.updateMany(
            { receiver: userId, status: 'sent' },
            { $set: { status: 'delivered', deliveredAt: new Date() } }
          );
          const bySender = new Map();
          pending.forEach((m) => {
            const key = m.sender.toString();
            if (!bySender.has(key)) bySender.set(key, []);
            bySender.get(key).push(m._id.toString());
          });
          bySender.forEach((ids, senderId) => {
            io.to(`user:${senderId}`).emit('messages:delivered', { by: userId, messageIds: ids });
          });
        }
      } catch (e) {
        /* ignore */
      }
    });

    // Join a private room so we can target this user directly
    socket.on('user:join', ({ userId }) => {
      if (userId) socket.join(`user:${userId}`);
    });

    // ---- Chat events -------------------------------------------------

    // A new message was saved through the REST API - fan it out in real time
    socket.on('message:send', async (payload) => {
      const { senderId, receiverId, message } = payload || {};
      if (!senderId || !receiverId || !message) return;

      // Deliver to the receiver's private room
      io.to(`user:${receiverId}`).emit('message:receive', { message });
      // Echo to the sender's other tabs
      io.to(`user:${senderId}`).emit('message:sent', { message });

      // If the receiver is online, mark it delivered straight away
      if (isOnline(receiverId)) {
        try {
          await Message.findByIdAndUpdate(message._id, {
            status: 'delivered',
            deliveredAt: new Date(),
          });
          io.to(`user:${senderId}`).emit('messages:delivered', {
            by: receiverId,
            messageIds: [message._id],
          });
        } catch (e) {
          /* ignore */
        }
      }
    });

    // The receiver opened the chat - mark everything as seen
    socket.on('message:seen', async ({ by, chatWith }) => {
      if (!by || !chatWith) return;
      try {
        const convo = await findOrCreateConversation(by, chatWith);
        await Message.updateMany(
          { conversation: convo._id, receiver: by, status: { $ne: 'seen' } },
          { $set: { status: 'seen', seenAt: new Date() } }
        );
        convo.unreadCounts.set(by.toString(), 0);
        await convo.save();
        io.to(`user:${chatWith}`).emit('messages:seen', { by, chatWith });
      } catch (e) {
        /* ignore */
      }
    });

    // Typing indicator
    socket.on('typing', ({ from, to, isTyping }) => {
      if (!from || !to) return;
      io.to(`user:${to}`).emit('typing', { from, isTyping });
    });

    // ---- Meeting (WebRTC signalling) events --------------------------

    socket.on('meeting:join', ({ roomId, user }) => {
      if (!roomId) return;
      socket.join(`meeting:${roomId}`);
      socket.meetingRoom = roomId;
      socket.meetingUser = user;

      // Tell the others someone arrived, and hand the newcomer the peer list
      const peers = [];
      const room = io.sockets.adapter.rooms.get(`meeting:${roomId}`);
      if (room) {
        room.forEach((id) => {
          if (id !== socket.id) {
            const s = io.sockets.sockets.get(id);
            if (s && s.meetingUser) peers.push({ socketId: id, user: s.meetingUser });
          }
        });
      }
      socket.emit('meeting:peers', { peers });
      socket.to(`meeting:${roomId}`).emit('meeting:user-joined', {
        socketId: socket.id,
        user,
      });
    });

    // WebRTC offer / answer / ICE candidate relay
    socket.on('meeting:offer', ({ to, offer, from, user }) => {
      io.to(to).emit('meeting:offer', { from: socket.id, offer, user });
    });

    socket.on('meeting:answer', ({ to, answer }) => {
      io.to(to).emit('meeting:answer', { from: socket.id, answer });
    });

    socket.on('meeting:ice-candidate', ({ to, candidate }) => {
      io.to(to).emit('meeting:ice-candidate', { from: socket.id, candidate });
    });

    // In-meeting chat
    socket.on('meeting:chat', ({ roomId, message }) => {
      if (!roomId || !message) return;
      io.to(`meeting:${roomId}`).emit('meeting:chat', { message });
    });

    // Media state (mute / camera off / screen share) broadcast
    socket.on('meeting:media-state', ({ roomId, socketId, state }) => {
      if (!roomId) return;
      socket.to(`meeting:${roomId}`).emit('meeting:media-state', {
        socketId: socketId || socket.id,
        state,
      });
    });

    socket.on('meeting:leave', ({ roomId }) => {
      if (!roomId) return;
      socket.to(`meeting:${roomId}`).emit('meeting:user-left', { socketId: socket.id });
      socket.leave(`meeting:${roomId}`);
    });

    // ---- Disconnect --------------------------------------------------
    socket.on('disconnect', async () => {
      if (socket.meetingRoom) {
        socket.to(`meeting:${socket.meetingRoom}`).emit('meeting:user-left', {
          socketId: socket.id,
        });
      }

      if (socket.userId) {
        const nowOffline = removeSocket(socket.userId, socket.id);
        if (nowOffline) {
          try {
            await User.findByIdAndUpdate(socket.userId, {
              isOnline: false,
              lastSeen: new Date(),
            });
          } catch (e) {
            /* ignore */
          }
          io.emit('user:status', { userId: socket.userId, isOnline: false });
        }
      }
    });
  });
};

module.exports = { initSocket, onlineUsers, isOnline, getOnlineUserIds };
