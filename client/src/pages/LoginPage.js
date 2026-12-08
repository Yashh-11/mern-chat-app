import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { FiMail, FiLock, FiLogIn, FiAlertCircle } from 'react-icons/fi';

import { login, clearAuthMessages } from '../store/slices/authSlice';
import ThemeToggle from '../components/common/ThemeToggle';

const LoginPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector((state) => state.auth);

  const [form, setForm] = useState({ email: '', password: '' });
  const [localError, setLocalError] = useState('');

  const onChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (localError) setLocalError('');
    if (error) dispatch(clearAuthMessages());
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) {
      setLocalError('Please enter both your email and password');
      return;
    }
    const result = await dispatch(login(form));
    if (login.fulfilled.match(result)) {
      navigate('/chat');
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="position-absolute" style={{ top: '1.25rem', right: '1.25rem' }}>
        <ThemeToggle />
      </div>

      <div className="auth-card">
        <div className="text-center mb-4">
          <div className="auth-logo mx-auto mb-3">
            <FiLogIn />
          </div>
          <h2 className="mb-1">Welcome back</h2>
          <p className="text-muted-2 mb-0">Sign in to continue chatting</p>
        </div>

        {(error || localError) && (
          <div className="alert alert-danger d-flex align-items-center gap-2" role="alert">
            <FiAlertCircle />
            <span>{localError || error}</span>
          </div>
        )}

        <form onSubmit={onSubmit} noValidate>
          <div className="mb-3">
            <label className="form-label" htmlFor="email">
              Email address
            </label>
            <div className="input-group">
              <span className="input-group-text">
                <FiMail />
              </span>
              <input
                id="email"
                name="email"
                type="email"
                className="form-control"
                placeholder="you@example.com"
                value={form.email}
                onChange={onChange}
                autoComplete="email"
              />
            </div>
          </div>

          <div className="mb-4">
            <label className="form-label" htmlFor="password">
              Password
            </label>
            <div className="input-group">
              <span className="input-group-text">
                <FiLock />
              </span>
              <input
                id="password"
                name="password"
                type="password"
                className="form-control"
                placeholder="Your password"
                value={form.password}
                onChange={onChange}
                autoComplete="current-password"
              />
            </div>
          </div>

          <button type="submit" className="btn btn-brand w-100 py-2" disabled={loading}>
            {loading ? (
              <>
                <span className="spinner-border spinner-border-sm me-2" role="status" />
                Signing in...
              </>
            ) : (
              'Sign in'
            )}
          </button>
        </form>

        <p className="text-center text-muted-2 mt-4 mb-0">
          Don&apos;t have an account?{' '}
          <Link to="/register" className="fw-semibold">
            Create one
          </Link>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
