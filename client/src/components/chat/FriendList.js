import React, { useMemo, useState } from 'react';
import { FiSearch, FiLogOut, FiUser, FiVideo, FiX } from 'react-icons/fi';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';

import Avatar from '../common/Avatar';
import ThemeToggle from '../common/ThemeToggle';
import { setSelectedUser } from '../../store/slices/chatSlice';
import { logout } from '../../store/slices/authSlice';
import { disconnectSocket } from '../../services/socket';

const timeAgo = (date) => {
  if (!date) return '';
  const diff = Date.now() - new Date(date).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'now';
  if (mins < 60) return `${mins}m`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d`;
  return new Date(date).toLocaleDateString();
};

/**
 * Left column: brand header, search box, and the list of every registered
 * user with their last message, unread badge and online dot.
 */
const FriendList = ({ onSelect }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { users, selectedUser, onlineUsers, loadingUsers } = useSelector((state) => state.chat);
  const me = useSelector((state) => state.auth.user);

  const [term, setTerm] = useState('');

  const filtered = useMemo(() => {
    if (!term.trim()) return users;
    const q = term.trim().toLowerCase();
    return users.filter(
      (u) => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)
    );
  }, [users, term]);

  const handleLogout = async () => {
    disconnectSocket();
    await dispatch(logout());
    navigate('/login');
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div className="d-flex align-items-center justify-content-between mb-3">
          <div className="d-flex align-items-center gap-2">
            <span className="brand-mark">💬</span>
            <div>
              <div className="fw-bold" style={{ fontSize: '1.02rem', lineHeight: 1.1 }}>
                MERN Chat
              </div>
              <div className="text-muted-2" style={{ fontSize: '0.72rem' }}>
                {onlineUsers.length} online
              </div>
            </div>
          </div>
          <div className="d-flex align-items-center gap-2">
            <ThemeToggle />
            <button
              type="button"
              className="btn btn-ghost btn-icon"
              title="Video meeting"
              onClick={() => navigate('/meet')}
            >
              <FiVideo />
            </button>
          </div>
        </div>

        <div className="input-group">
          <span className="input-group-text">
            <FiSearch />
          </span>
          <input
            type="text"
            className="form-control"
            placeholder="Search friends by name..."
            value={term}
            onChange={(e) => setTerm(e.target.value)}
          />
          {term && (
            <button className="btn btn-soft" type="button" onClick={() => setTerm('')}>
              <FiX />
            </button>
          )}
        </div>
      </div>

      <div className="friend-list">
        {loadingUsers && (
          <div className="spinner-center">
            <div className="spinner-border text-primary" role="status" />
          </div>
        )}

        {!loadingUsers && filtered.length === 0 && (
          <div className="text-center text-muted-2 py-5 px-3">
            <div style={{ fontSize: '2rem' }}>🔍</div>
            <p className="mb-0 mt-2" style={{ fontSize: '0.88rem' }}>
              {users.length === 0
                ? 'No other users yet. Invite a friend to register!'
                : 'No friends match your search.'}
            </p>
          </div>
        )}

        {filtered.map((u) => {
          const isOnline = onlineUsers.includes(u._id) || u.isOnline;
          const isActive = selectedUser?._id === u._id;
          return (
            <div
              key={u._id}
              className={`friend-item ${isActive ? 'active' : ''}`}
              onClick={() => {
                dispatch(setSelectedUser(u));
                if (onSelect) onSelect();
              }}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && dispatch(setSelectedUser(u))}
            >
              <Avatar user={u} showStatus isOnline={isOnline} />
              <div className="friend-meta">
                <div className="d-flex justify-content-between align-items-center">
                  <span className="friend-name">{u.name}</span>
                  <span className="text-muted-2" style={{ fontSize: '0.7rem' }}>
                    {timeAgo(u.lastMessageAt)}
                  </span>
                </div>
                <div className="d-flex justify-content-between align-items-center">
                  <span className="friend-preview">
                    {u.lastMessage || (isOnline ? 'Online' : 'Tap to start chatting')}
                  </span>
                  {u.unreadCount > 0 && <span className="unread-badge">{u.unreadCount}</span>}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div
        className="p-3 d-flex align-items-center gap-2"
        style={{ borderTop: '1px solid var(--border-color)' }}
      >
        <Avatar user={me} size="avatar-sm" showStatus isOnline />
        <div className="flex-grow-1" style={{ minWidth: 0 }}>
          <div className="friend-name">{me?.name}</div>
          <div className="friend-preview">{me?.email}</div>
        </div>
        <button
          type="button"
          className="btn btn-ghost btn-icon"
          title="My profile"
          onClick={() => navigate('/profile')}
        >
          <FiUser />
        </button>
        <button
          type="button"
          className="btn btn-ghost btn-icon"
          title="Log out"
          onClick={handleLogout}
        >
          <FiLogOut />
        </button>
      </div>
    </aside>
  );
};

export default FriendList;
