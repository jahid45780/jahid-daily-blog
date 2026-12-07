import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  user: null,
  accessToken: null,
  initialized: false,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials(state, action) {
      state.user = action.payload?.user || null;
      state.accessToken = action.payload?.accessToken || null;
      state.initialized = true;
    },
    clearCredentials(state) {
      state.user = null;
      state.accessToken = null;
      state.initialized = true;
    },
    setAuthInitialized(state) {
      state.initialized = true;
    },
  },
});

export const { setCredentials, clearCredentials, setAuthInitialized } = authSlice.actions;
export default authSlice.reducer;
