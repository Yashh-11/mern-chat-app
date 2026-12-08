import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const fetchUsers = createAsyncThunk('chat/fetchUsers', async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/users');
    return data.users;
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

export const searchUsers = createAsyncThunk('chat/searchUsers', async (term, { rejectWithValue }) => {
  try {
    const { data } = await api.get(`/users/search?q=${encodeURIComponent(term)}`);
    return data.users;
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

export const fetchMessages = createAsyncThunk(
  'chat/fetchMessages',
  async (userId, { rejectWithValue }) => {
    try {
      const { data } = await api.get(`/messages/${userId}`);
      return { userId, messages: data.messages };
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const sendMessage = createAsyncThunk(
  'chat/sendMessage',
  async ({ receiverId, text, type, imageUrl }, { rejectWithValue }) => {
    try {
      const { data } = await api.post('/messages', { receiverId, text, type, imageUrl });
      return data.data;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const uploadImage = createAsyncThunk('chat/uploadImage', async (file, { rejectWithValue }) => {
  try {
    const formData = new FormData();
    formData.append('image', file);
    const { data } = await api.post('/messages/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data.imageUrl;
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

export const markSeen = createAsyncThunk('chat/markSeen', async (userId, { rejectWithValue }) => {
  try {
    await api.put(`/messages/seen/${userId}`);
    return userId;
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

export const deleteMessage = createAsyncThunk('chat/deleteMessage', async (id, { rejectWithValue }) => {
  try {
    await api.delete(`/messages/${id}`);
    return id;
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

const chatSlice = createSlice({
  name: 'chat',
  initialState: {
    users: [],
    searchResults: [],
    selectedUser: null,
    messages: [],
    onlineUsers: [],
    typingUsers: {},
    loadingUsers: false,
    loadingMessages: false,
    sending: false,
    error: null,
    notification: null,
  },
  reducers: {
    setSelectedUser: (state, action) => {
      state.selectedUser = action.payload;
      state.messages = [];
    },
    setOnlineUsers: (state, action) => {
      state.onlineUsers = action.payload;
    },
    updateUserStatus: (state, action) => {
      const { userId, isOnline } = action.payload;
      state.users = state.users.map((u) => (u._id === userId ? { ...u, isOnline } : u));
      if (isOnline && !state.onlineUsers.includes(userId)) state.onlineUsers.push(userId);
      if (!isOnline) state.onlineUsers = state.onlineUsers.filter((id) => id !== userId);
    },
    receiveMessage: (state, action) => {
      const message = action.payload;
      const senderId = typeof message.sender === 'object' ? message.sender._id : message.sender;
      const receiverId = typeof message.receiver === 'object' ? message.receiver._id : message.receiver;

      // Append to the open conversation if it belongs to it
      if (state.selectedUser && (senderId === state.selectedUser._id || receiverId === state.selectedUser._id)) {
        if (!state.messages.some((m) => m._id === message._id)) {
          state.messages.push(message);
        }
      }

      // Update the friend list preview + unread badge
      const partnerId = senderId === state.selectedUser?._id ? senderId : senderId;
      state.users = state.users.map((u) => {
        if (u._id === partnerId) {
          const isOpen = state.selectedUser && state.selectedUser._id === u._id;
          return {
            ...u,
            lastMessage: message.type === 'image' ? '📷 Photo' : message.text,
            lastMessageAt: message.createdAt,
            lastMessageSender: senderId,
            unreadCount: isOpen ? 0 : (u.unreadCount || 0) + 1,
          };
        }
        return u;
      });
    },
    messageSent: (state, action) => {
      const message = action.payload;
      if (!state.messages.some((m) => m._id === message._id)) {
        state.messages.push(message);
      }
    },
    updateMessageStatus: (state, action) => {
      const { messageIds, status } = action.payload;
      state.messages = state.messages.map((m) =>
        messageIds.includes(m._id) ? { ...m, status } : m
      );
    },
    setTyping: (state, action) => {
      const { from, isTyping } = action.payload;
      state.typingUsers = { ...state.typingUsers, [from]: isTyping };
    },
    clearUnread: (state, action) => {
      const userId = action.payload;
      state.users = state.users.map((u) => (u._id === userId ? { ...u, unreadCount: 0 } : u));
    },
    setNotification: (state, action) => {
      state.notification = action.payload;
    },
    clearNotification: (state) => {
      state.notification = null;
    },
    clearChatError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchUsers.pending, (state) => {
        state.loadingUsers = true;
      })
      .addCase(fetchUsers.fulfilled, (state, action) => {
        state.loadingUsers = false;
        state.users = action.payload;
      })
      .addCase(fetchUsers.rejected, (state, action) => {
        state.loadingUsers = false;
        state.error = action.payload;
      })
      .addCase(searchUsers.fulfilled, (state, action) => {
        state.searchResults = action.payload;
      })
      .addCase(fetchMessages.pending, (state) => {
        state.loadingMessages = true;
      })
      .addCase(fetchMessages.fulfilled, (state, action) => {
        state.loadingMessages = false;
        state.messages = action.payload.messages;
      })
      .addCase(fetchMessages.rejected, (state, action) => {
        state.loadingMessages = false;
        state.error = action.payload;
      })
      .addCase(sendMessage.pending, (state) => {
        state.sending = true;
      })
      .addCase(sendMessage.fulfilled, (state, action) => {
        state.sending = false;
        const message = action.payload;
        if (!state.messages.some((m) => m._id === message._id)) {
          state.messages.push(message);
        }
        const receiverId = typeof message.receiver === 'object' ? message.receiver._id : message.receiver;
        state.users = state.users.map((u) =>
          u._id === receiverId
            ? {
                ...u,
                lastMessage: message.type === 'image' ? '📷 Photo' : message.text,
                lastMessageAt: message.createdAt,
                lastMessageSender: message.sender._id || message.sender,
              }
            : u
        );
      })
      .addCase(sendMessage.rejected, (state, action) => {
        state.sending = false;
        state.error = action.payload;
      })
      .addCase(deleteMessage.fulfilled, (state, action) => {
        state.messages = state.messages.filter((m) => m._id !== action.payload);
      });
  },
});

export const {
  setSelectedUser,
  setOnlineUsers,
  updateUserStatus,
  receiveMessage,
  messageSent,
  updateMessageStatus,
  setTyping,
  clearUnread,
  setNotification,
  clearNotification,
  clearChatError,
} = chatSlice.actions;

export default chatSlice.reducer;
