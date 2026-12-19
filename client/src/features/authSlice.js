import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import {
  getMe,
  loginUser,
  logoutUser,
  registerUser,
} from "../services/auth.service";
import {
  updateProfile,
  updateProfilePicture,
} from "../services/user.service";

const responseData = (response) =>
  response?.data ?? response?.user ?? response;

export const extractApiError = (error, fallback) =>
  error?.response?.data?.errors?.[0]?.msg ||
  error?.response?.data?.errors?.[0]?.message ||
  error?.response?.data?.message ||
  error?.message ||
  fallback;

export const loginUserAsync = createAsyncThunk(
  "auth/login",
  async (data, { rejectWithValue }) => {
    try {
      const response = await loginUser(data);
      return responseData(response);
    } catch (error) {
      return rejectWithValue(extractApiError(error, "Unable to sign in"));
    }
  },
);

export const registerUserAsync = createAsyncThunk(
  "auth/register",
  async (data, { rejectWithValue }) => {
    try {
      const response = await registerUser(data);
      return responseData(response);
    } catch (error) {
      return rejectWithValue(
        extractApiError(error, "Unable to create your account"),
      );
    }
  },
);

export const getMeAsync = createAsyncThunk(
  "auth/me",
  async (_, { rejectWithValue }) => {
    try {
      return responseData(await getMe());
    } catch (error) {
      return rejectWithValue(
        extractApiError(error, "Your session has expired"),
      );
    }
  },
);

export const logoutUserAsync = createAsyncThunk(
  "auth/logout",
  async (_, { rejectWithValue }) => {
    try {
      return await logoutUser();
    } catch (error) {
      return rejectWithValue(extractApiError(error, "Unable to sign out"));
    }
  },
);

export const updateProfileAsync = createAsyncThunk(
  "auth/updateProfile",
  async (payload, { rejectWithValue }) => {
    try {
      return await updateProfile(payload);
    } catch (error) {
      return rejectWithValue(
        extractApiError(error, "Unable to update profile"),
      );
    }
  },
);

export const updateProfilePicAsync = createAsyncThunk(
  "auth/updateProfilePic",
  async (formData, { rejectWithValue }) => {
    try {
      return await updateProfilePicture(formData);
    } catch (error) {
      return rejectWithValue(
        extractApiError(error, "Unable to update profile picture"),
      );
    }
  },
);

const authSlice = createSlice({
  name: "auth",
  initialState: {
    user: null,
    isAuthenticated: false,
    loading: true,
    error: null,
  },
  reducers: {
    clearUser: (state) => {
      state.user = null;
      state.isAuthenticated = false;
      state.loading = false;
      state.error = null;
    },
    clearAuthError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUserAsync.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUserAsync.fulfilled, (state, action) => {
        state.user = action.payload;
        state.loading = false;
        state.error = null;
        state.isAuthenticated = true;
      })
      .addCase(loginUserAsync.rejected, (state, action) => {
        state.user = null;
        state.isAuthenticated = false;
        state.loading = false;
        state.error = action.payload || action.error.message;
      })
      .addCase(getMeAsync.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getMeAsync.fulfilled, (state, action) => {
        state.user = action.payload;
        state.isAuthenticated = true;
        state.error = null;
        state.loading = false;
      })
      .addCase(getMeAsync.rejected, (state) => {
        state.user = null;
        state.loading = false;
        state.error = null;
        state.isAuthenticated = false;
      })
      .addCase(registerUserAsync.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(registerUserAsync.fulfilled, (state, action) => {
        state.user = action.payload;
        state.isAuthenticated = true;
        state.loading = false;
        state.error = null;
      })
      .addCase(registerUserAsync.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || action.error.message;
      })
      .addCase(logoutUserAsync.fulfilled, (state) => {
        state.user = null;
        state.isAuthenticated = false;
        state.loading = false;
        state.error = null;
      })
      .addCase(logoutUserAsync.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || action.error.message;
      })
      .addCase(updateProfileAsync.fulfilled, (state, action) => {
        state.user = action.payload;
        state.error = null;
      })
      .addCase(updateProfilePicAsync.fulfilled, (state, action) => {
        state.user = action.payload;
        state.error = null;
      });
  },
});

export const { clearUser, clearAuthError } = authSlice.actions;

export default authSlice.reducer;
