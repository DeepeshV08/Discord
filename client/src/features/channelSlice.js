import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import * as service from "../services/channel.service.js";
import { clearUser, extractApiError, logoutUserAsync } from "./authSlice.js";
import { deleteServerAsync, leaveServerAsync } from "./serverSlice.js";

export const fetchChannels = createAsyncThunk(
  "channels/fetch",
  async (serverId, { rejectWithValue }) => {
    try {
      return await service.getChannels(serverId);
    } catch (error) {
      return rejectWithValue(extractApiError(error, "Unable to load channels"));
    }
  },
);

export const createChannelAsync = createAsyncThunk(
  "channels/create",
  async (payload, { rejectWithValue }) => {
    try {
      return await service.createChannel(payload);
    } catch (error) {
      return rejectWithValue(
        extractApiError(error, "Unable to create channel"),
      );
    }
  },
);

const initialState = {
  channels: [],
  selectedChannel: null,
  loading: false,
  error: null,
};

const channelSlice = createSlice({
  name: "channels",
  initialState,
  reducers: {
    selectChannel: (state, action) => {
      state.selectedChannel =
        state.channels.find(
          (channel) => (channel._id || channel.id) === action.payload,
        ) || action.payload;
    },
    addChannel: (state, action) => {
      state.channels.push(action.payload);
    },
    clearChannels: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchChannels.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchChannels.fulfilled, (state, action) => {
        state.loading = false;
        state.channels = action.payload || [];
        const currentId =
          state.selectedChannel?._id || state.selectedChannel?.id;
        const stillExists = state.channels.find(
          (c) => (c._id || c.id) === currentId,
        );
        state.selectedChannel = stillExists || state.channels[0] || null;
      })
      .addCase(fetchChannels.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(createChannelAsync.fulfilled, (state, action) => {
        state.error = null;
        state.channels.push(action.payload);
        state.selectedChannel = action.payload;
      })
      .addCase(createChannelAsync.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(leaveServerAsync.fulfilled, () => initialState)
      .addCase(deleteServerAsync.fulfilled, () => initialState)
      .addCase(logoutUserAsync.fulfilled, () => initialState)
      .addCase(clearUser, () => initialState);
  },
});

export const { selectChannel, addChannel, clearChannels } =
  channelSlice.actions;
export default channelSlice.reducer;
