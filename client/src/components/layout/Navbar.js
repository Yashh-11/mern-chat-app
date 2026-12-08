import React from 'react';
import { Link } from 'react-router-dom';
import { FiMessageSquare, FiVideo, FiArrowLeft } from 'react-icons/fi';
import ThemeToggle from '../common/ThemeToggle';

/**
 * Shared top bar for the meeting pages.
 */
const Navbar = ({ title = 'MERN Chat', showBack = false, backTo = '/chat' }) => (
  <nav
    className="d-flex align-items-center justify-content-between px-3 px-md-4 py-3"
    style={{ background: 'var(--bg-surface)', borderBottom: '1px solid var(--border-color)' }}
  >
    <div className="d-flex align-items-center gap-3">
      {showBack && (
        <Link to={backTo} className="btn btn-ghost btn-icon" title="Back">
          <FiArrowLeft />
        </Link>
      )}
      <Link to="/" className="d-flex align-items-center gap-2 text-decoration-none">
        <span className="brand-mark">
          <FiMessageSquare />
        </span>
        <span className="fw-bold" style={{ color: 'var(--text-primary)', fontSize: '1.05rem' }}>
          {title}
        </span>
      </Link>
    </div>

    <div className="d-flex align-items-center gap-2">
      <Link to="/chat" className="btn btn-soft btn-sm d-none d-sm-inline-flex align-items-center gap-2">
        <FiMessageSquare /> Chats
      </Link>
      <Link to="/meet" className="btn btn-soft btn-sm d-none d-sm-inline-flex align-items-center gap-2">
        <FiVideo /> Meet
      </Link>
      <ThemeToggle />
    </div>
  </nav>
);

export default Navbar;
