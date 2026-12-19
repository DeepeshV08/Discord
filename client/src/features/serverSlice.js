import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import * as service from "../services/server.service.js";
import { clearUser, extractApiError, logoutUserAsync } from "./authSlice.js";

export const fetchServers = createAsyncThunk(
  "servers/fetch",
  async (_, { rejectWithValue }) => {
    try {
      return await service.getServers();
    } catch (error) {
      return rejectWithValue(extractApiError(error, "Unable to load servers"));
    }
  },
);

export const createServerAsync = createAsyncThunk(
  "servers/create",
  async (payload, { rejectWithValue }) => {
    try {
      return await service.createServer(payload);
    } catch (error) {
      return rejectWithValue(extractApiError(error, "Unable to create server"));
    }
  },
);

export const joinServerAsync = createAsyncThunk(
  "servers/join",
  async (inviteCode, { rejectWithValue }) => {
    try {
      return await service.joinServer(inviteCode.trim());
    } catch (error) {
      return rejectWithValue(extractApiError(error, "Unable to join server"));
    }
  },
);

export const leaveServerAsync = createAsyncThunk(
  "servers/leave",
  async (serverId, { rejectWithValue }) => {
    try {
      await service.leaveServer(serverId);
      return serverId;
    } catch (error) {
      return rejectWithValue(extractApiError(error, "Unable to leave server"));
    }
  },
);

export const deleteServerAsync = createAsyncThunk(
  "servers/delete",
  async (serverId, { rejectWithValue }) => {
    try {
      await service.deleteServer(serverId);
      return serverId;
    } catch (error) {
      return rejectWithValue(extractApiError(error, "Unable to delete server"));
    }
  },
);

export const fetchServerMembers = createAsyncThunk(
  "servers/members",
  async (serverId, { rejectWithValue }) => {
    try {
      return { serverId, members: await service.getServerMembers(serverId) };
    } catch (error) {
      return rejectWithValue(extractApiError(error, "Unable to load members"));
    }
  },
);

const initialState = {
  servers: [],
  selectedServer: null,
  members: [],
  loading: false,
  error: null,
};

const serverSlice = createSlice({
  name: "servers",
  initialState,
  reducers: {
    selectServer: (state, action) => {
      state.selectedServer =
        state.servers.find(
          (server) => (server._id || server.id) === action.payload,
        ) || action.payload;
    },
    clearServerError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchServers.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchServers.fulfilled, (state, action) => {
        state.loading = false;
        state.servers = action.payload || [];
        const selectedId = state.selectedServer?._id || state.selectedServer?.id;
        const stillExists = state.servers.find(
          (s) => (s._id || s.id) === selectedId,
        );
        state.selectedServer = stillExists || state.servers[0] || null;
      })
      .addCase(fetchServers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(createServerAsync.fulfilled, (state, action) => {
        state.error = null;
        state.servers.push(action.payload);
        state.selectedServer = action.payload;
      })
      .addCase(createServerAsync.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(joinServerAsync.fulfilled, (state, action) => {
        state.error = null;
        const joinedId = action.payload?._id || action.payload?.id;
        if (
          joinedId &&
          !state.servers.some((s) => (s._id || s.id) === joinedId)
        ) {
          state.servers.push(action.payload);
        }
        state.selectedServer = action.payload;
      })
      .addCase(joinServerAsync.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(leaveServerAsync.fulfilled, (state, action) => {
        state.servers = state.servers.filter(
          (s) => (s._id || s.id) !== action.payload,
        );
        state.selectedServer = state.servers[0] || null;
        state.members = [];
      })
      .addCase(deleteServerAsync.fulfilled, (state, action) => {
        state.servers = state.servers.filter(
          (s) => (s._id || s.id) !== action.payload,
        );
        state.selectedServer = state.servers[0] || null;
        state.members = [];
      })
      .addCase(fetchServerMembers.fulfilled, (state, action) => {
        state.members = action.payload.members || [];
      })
      .addCase(logoutUserAsync.fulfilled, () => initialState)
      .addCase(clearUser, () => initialState);
  },
});

export const { selectServer, clearServerError } = serverSlice.actions;
export default serverSlice.reducer;
