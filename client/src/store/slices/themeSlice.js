import { createSlice } from '@reduxjs/toolkit';

const savedTheme = (() => {
  try {
    return localStorage.getItem('mern-chat-theme') || 'light';
  } catch (e) {
    return 'light';
  }
})();

const applyTheme = (theme) => {
  document.documentElement.setAttribute('data-theme', theme);
  try {
    localStorage.setItem('mern-chat-theme', theme);
  } catch (e) {
    /* storage may be unavailable */
  }
};

const themeSlice = createSlice({
  name: 'theme',
  initialState: { mode: savedTheme },
  reducers: {
    toggleTheme: (state) => {
      state.mode = state.mode === 'light' ? 'dark' : 'light';
      applyTheme(state.mode);
    },
    setTheme: (state, action) => {
      state.mode = action.payload;
      applyTheme(state.mode);
    },
  },
});

export const { toggleTheme, setTheme } = themeSlice.actions;
export default themeSlice.reducer;
