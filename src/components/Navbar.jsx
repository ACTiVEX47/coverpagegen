import React from 'react';
import { FaSun, FaMoon } from 'react-icons/fa';

const Navbar = ({ theme, onToggleTheme }) => {
  const next = theme === 'dark' ? 'light' : 'dark';
  return (
    <header className="navbar">
      <div className="navbar-inner">
        <h1 className="navbar-title">Cover Page Editor</h1>
        <button
          type="button"
          className="theme-toggle"
          onClick={onToggleTheme}
          aria-label={`Switch to ${next} mode`}
          title={`Switch to ${next} mode`}
        >
          {theme === 'dark' ? <FaSun /> : <FaMoon />}
        </button>
      </div>
    </header>
  );
};

export default Navbar;
