import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import * as service from "../services/message.service.js";
import { clearUser, extractApiError, logoutUserAsync } from "./authSlice.js";
import { deleteServerAsync, leaveServerAsync } from "./serverSlice.js";

export const fetchMessages = createAsyncThunk(
  "messages/fetch",
  async (channelId, { rejectWithValue }) => {
    try {
      return await service.getMessages(channelId);
    } catch (error) {
      return rejectWithValue(extractApiError(error, "Unable to load messages"));
    }
  },
);

export const sendMessage = createAsyncThunk(
  "messages/send",
  async (payload, { rejectWithValue }) => {
    try {
      return await service.createMessage(payload);
    } catch (error) {
      return rejectWithValue(extractApiError(error, "Unable to send message"));
    }
  },
);

export const editMessageAsync = createAsyncThunk(
  "messages/edit",
  async (payload, { rejectWithValue }) => {
    try {
      return await service.updateMessage(payload);
    } catch (error) {
      return rejectWithValue(
        extractApiError(error, "Unable to update message"),
      );
    }
  },
);

export const deleteMessageAsync = createAsyncThunk(
  "messages/delete",
  async ({ channelId, messageId }, { rejectWithValue }) => {
    try {
      await service.deleteMessage({ channelId, messageId });
      return messageId;
    } catch (error) {
      return rejectWithValue(
        extractApiError(error, "Unable to delete message"),
      );
    }
  },
);

const initialState = { messages: [], loading: false, error: null };

const upsertMessage = (state, msg) => {
  if (!msg) return;
  const id = msg._id || msg.id;
  if (!state.messages.some((m) => (m._id || m.id) === id)) {
    state.messages.push(msg);
  }
};

const messageSlice = createSlice({
  name: "messages",
  initialState,
  reducers: {
    addMessage: (state, action) => {
      upsertMessage(state, action.payload);
    },
    updateMessage: (state, action) => {
      const index = state.messages.findIndex(
        (message) =>
          (message._id || message.id) ===
          (action.payload._id || action.payload.id),
      );
      if (index !== -1) {
        state.messages[index] = { ...state.messages[index], ...action.payload };
      }
    },
    removeMessage: (state, action) => {
      const targetId =
        action.payload?._id || action.payload?.id || action.payload;
      state.messages = state.messages.filter(
        (message) => (message._id || message.id) !== targetId,
      );
    },
    clearMessages: () => initialState,
    clearMessageError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMessages.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchMessages.fulfilled, (state, action) => {
        state.loading = false;
        state.messages = action.payload || [];
      })
      .addCase(fetchMessages.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(sendMessage.fulfilled, (state, action) => {
        state.error = null;
        upsertMessage(state, action.payload);
      })
      .addCase(sendMessage.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(editMessageAsync.fulfilled, (state, action) => {
        const updated = action.payload;
        const index = state.messages.findIndex(
          (m) => (m._id || m.id) === (updated._id || updated.id),
        );
        if (index !== -1) state.messages[index] = updated;
      })
      .addCase(editMessageAsync.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(deleteMessageAsync.fulfilled, (state, action) => {
        state.messages = state.messages.filter(
          (m) => (m._id || m.id) !== action.payload,
        );
      })
      .addCase(deleteMessageAsync.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(leaveServerAsync.fulfilled, () => initialState)
      .addCase(deleteServerAsync.fulfilled, () => initialState)
      .addCase(logoutUserAsync.fulfilled, () => initialState)
      .addCase(clearUser, () => initialState);
  },
});

export const {
  addMessage,
  updateMessage,
  removeMessage,
  clearMessages,
  clearMessageError,
} = messageSlice.actions;
export default messageSlice.reducer;
