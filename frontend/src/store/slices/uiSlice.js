import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  theme: 'light',
  language: 'bn',
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    setTheme(state, action) {
      state.theme = action.payload === 'dark' ? 'dark' : 'light';
    },
    toggleTheme(state) {
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
    },
    setLanguage(state, action) {
      state.language = action.payload === 'en' ? 'en' : 'bn';
    },
    toggleLanguage(state) {
      state.language = state.language === 'en' ? 'bn' : 'en';
    },
  },
});

export const { setTheme, toggleTheme, setLanguage, toggleLanguage } = uiSlice.actions;
export default uiSlice.reducer;
