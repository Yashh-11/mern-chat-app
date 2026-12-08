import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const createMeeting = createAsyncThunk('meeting/create', async (title, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/meetings', { title });
    return data.meeting;
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

export const joinMeeting = createAsyncThunk('meeting/join', async (roomId, { rejectWithValue }) => {
  try {
    const { data } = await api.post(`/meetings/${roomId}/join`);
    return data.meeting;
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

export const fetchMeeting = createAsyncThunk('meeting/fetch', async (roomId, { rejectWithValue }) => {
  try {
    const { data } = await api.get(`/meetings/${roomId}`);
    return data.meeting;
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

export const fetchMyMeetings = createAsyncThunk('meeting/fetchMine', async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/meetings');
    return data.meetings;
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

export const endMeeting = createAsyncThunk('meeting/end', async (roomId, { rejectWithValue }) => {
  try {
    await api.put(`/meetings/${roomId}/end`);
    return roomId;
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

const meetingSlice = createSlice({
  name: 'meeting',
  initialState: {
    meeting: null,
    myMeetings: [],
    loading: false,
    error: null,
    chatMessages: [],
  },
  reducers: {
    clearMeetingError: (state) => {
      state.error = null;
    },
    addMeetingChat: (state, action) => {
      state.chatMessages.push(action.payload);
    },
    clearMeetingChat: (state) => {
      state.chatMessages = [];
    },
    resetMeeting: (state) => {
      state.meeting = null;
      state.chatMessages = [];
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    const pending = (state) => {
      state.loading = true;
      state.error = null;
    };
    const rejected = (state, action) => {
      state.loading = false;
      state.error = action.payload;
    };

    builder
      .addCase(createMeeting.pending, pending)
      .addCase(createMeeting.fulfilled, (state, action) => {
        state.loading = false;
        state.meeting = action.payload;
      })
      .addCase(createMeeting.rejected, rejected)
      .addCase(joinMeeting.pending, pending)
      .addCase(joinMeeting.fulfilled, (state, action) => {
        state.loading = false;
        state.meeting = action.payload;
      })
      .addCase(joinMeeting.rejected, rejected)
      .addCase(fetchMeeting.pending, pending)
      .addCase(fetchMeeting.fulfilled, (state, action) => {
        state.loading = false;
        state.meeting = action.payload;
      })
      .addCase(fetchMeeting.rejected, rejected)
      .addCase(fetchMyMeetings.fulfilled, (state, action) => {
        state.myMeetings = action.payload;
      })
      .addCase(endMeeting.fulfilled, (state) => {
        state.meeting = null;
      });
  },
});

export const { clearMeetingError, addMeetingChat, clearMeetingChat, resetMeeting } =
  meetingSlice.actions;
export default meetingSlice.reducer;
