import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { FiSun, FiMoon } from 'react-icons/fi';
import { toggleTheme } from '../../store/slices/themeSlice';

/**
 * Dark / light mode switch. Visible on every page and remembers the
 * choice in localStorage (handled by the theme slice).
 */
const ThemeToggle = ({ className = '' }) => {
  const dispatch = useDispatch();
  const mode = useSelector((state) => state.theme.mode);

  return (
    <button
      type="button"
      className={`theme-toggle ${className}`}
      onClick={() => dispatch(toggleTheme())}
      title={mode === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
      aria-label="Toggle dark mode"
    >
      {mode === 'light' ? <FiMoon /> : <FiSun />}
    </button>
  );
};

export default ThemeToggle;
