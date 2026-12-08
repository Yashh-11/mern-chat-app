import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { FiArrowLeft, FiSave, FiUser, FiAlertCircle, FiCheckCircle } from 'react-icons/fi';

import Avatar from '../components/common/Avatar';
import ThemeToggle from '../components/common/ThemeToggle';
import { updateProfile, clearAuthMessages } from '../store/slices/authSlice';

const ProfilePage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, error, successMessage } = useSelector((state) => state.auth);

  const [form, setForm] = useState({ name: user?.name || '', bio: user?.bio || '' });

  const onSubmit = async (e) => {
    e.preventDefault();
    await dispatch(updateProfile(form));
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-body)' }}>
      <nav
        className="d-flex align-items-center justify-content-between px-3 px-md-4 py-3"
        style={{ background: 'var(--bg-surface)', borderBottom: '1px solid var(--border-color)' }}
      >
        <div className="d-flex align-items-center gap-3">
          <button className="btn btn-ghost btn-icon" onClick={() => navigate('/chat')} title="Back">
            <FiArrowLeft />
          </button>
          <span className="fw-bold">My profile</span>
        </div>
        <ThemeToggle />
      </nav>

      <div className="container py-5" style={{ maxWidth: 640 }}>
        <div className="card p-4">
          <div className="d-flex align-items-center gap-3 mb-4">
            <Avatar user={user} size="avatar-lg" />
            <div>
              <h4 className="mb-0">{user?.name}</h4>
              <div className="text-muted-2">{user?.email}</div>
            </div>
          </div>

          {error && (
            <div className="alert alert-danger d-flex align-items-center gap-2">
              <FiAlertCircle /> {error}
            </div>
          )}
          {successMessage && (
            <div className="alert alert-success d-flex align-items-center gap-2">
              <FiCheckCircle /> {successMessage}
            </div>
          )}

          <form onSubmit={onSubmit}>
            <div className="mb-3">
              <label className="form-label" htmlFor="name">
                Display name
              </label>
              <div className="input-group">
                <span className="input-group-text">
                  <FiUser />
                </span>
                <input
                  id="name"
                  className="form-control"
                  value={form.name}
                  onChange={(e) => {
                    setForm({ ...form, name: e.target.value });
                    dispatch(clearAuthMessages());
                  }}
                />
              </div>
            </div>

            <div className="mb-4">
              <label className="form-label" htmlFor="bio">
                Bio
              </label>
              <textarea
                id="bio"
                className="form-control"
                rows="3"
                maxLength="140"
                value={form.bio}
                onChange={(e) => {
                  setForm({ ...form, bio: e.target.value });
                  dispatch(clearAuthMessages());
                }}
              />
              <div className="text-muted-2 mt-1" style={{ fontSize: '0.78rem' }}>
                {form.bio.length}/140 characters
              </div>
            </div>

            <button type="submit" className="btn btn-brand">
              <FiSave className="me-2" /> Save changes
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
