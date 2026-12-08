import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

const token = localStorage.getItem('mern-chat-token');
const user = (() => {
  try {
    return JSON.parse(localStorage.getItem('mern-chat-user'));
  } catch (e) {
    return null;
  }
})();

const persist = (data) => {
  if (data) {
    localStorage.setItem('mern-chat-token', data.token);
    localStorage.setItem('mern-chat-user', JSON.stringify(data.user));
  } else {
    localStorage.removeItem('mern-chat-token');
    localStorage.removeItem('mern-chat-user');
  }
};

export const register = createAsyncThunk('auth/register', async (form, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/auth/register', form);
    persist(data);
    return data;
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

export const login = createAsyncThunk('auth/login', async (form, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/auth/login', form);
    persist(data);
    return data;
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

export const loadUser = createAsyncThunk('auth/loadUser', async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/auth/me');
    return data;
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

export const logout = createAsyncThunk('auth/logout', async (_, { rejectWithValue }) => {
  try {
    await api.post('/auth/logout');
  } catch (err) {
    // Even if the request fails we still clear the local session
  }
  persist(null);
  return true;
});

export const updateProfile = createAsyncThunk('auth/updateProfile', async (form, { rejectWithValue }) => {
  try {
    const { data } = await api.put('/auth/profile', form);
    localStorage.setItem('mern-chat-user', JSON.stringify(data.user));
    return data;
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: user || null,
    token: token || null,
    loading: false,
    error: null,
    successMessage: null,
  },
  reducers: {
    clearAuthMessages: (state) => {
      state.error = null;
      state.successMessage = null;
    },
    setUserOnline: (state, action) => {
      if (state.user) state.user.isOnline = action.payload;
    },
  },
  extraReducers: (builder) => {
    const pending = (state) => {
      state.loading = true;
      state.error = null;
      state.successMessage = null;
    };
    const rejected = (state, action) => {
      state.loading = false;
      state.error = action.payload || 'Request failed';
    };

    builder
      .addCase(register.pending, pending)
      .addCase(register.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.successMessage = action.payload.message;
      })
      .addCase(register.rejected, rejected)
      .addCase(login.pending, pending)
      .addCase(login.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.successMessage = action.payload.message;
      })
      .addCase(login.rejected, rejected)
      .addCase(loadUser.fulfilled, (state, action) => {
        state.user = action.payload.user;
      })
      .addCase(loadUser.rejected, (state) => {
        state.user = null;
        state.token = null;
        persist(null);
      })
      .addCase(logout.fulfilled, (state) => {
        state.user = null;
        state.token = null;
        state.error = null;
      })
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.user = action.payload.user;
        state.successMessage = action.payload.message;
      })
      .addCase(updateProfile.rejected, rejected);
  },
});

export const { clearAuthMessages, setUserOnline } = authSlice.actions;
export default authSlice.reducer;
