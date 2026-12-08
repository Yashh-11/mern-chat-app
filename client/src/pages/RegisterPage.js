import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { FiUser, FiMail, FiLock, FiUserPlus, FiAlertCircle } from 'react-icons/fi';

import { register, clearAuthMessages } from '../store/slices/authSlice';
import ThemeToggle from '../components/common/ThemeToggle';

const RegisterPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector((state) => state.auth);

  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [localError, setLocalError] = useState('');

  const onChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (localError) setLocalError('');
    if (error) dispatch(clearAuthMessages());
  };

  const onSubmit = async (e) => {
    e.preventDefault();

    if (!form.name || !form.email || !form.password) {
      setLocalError('Please fill in your name, email and password');
      return;
    }
    if (form.password.length < 6) {
      setLocalError('Password must be at least 6 characters');
      return;
    }
    if (form.password !== form.confirm) {
      setLocalError('The two passwords do not match');
      return;
    }

    const result = await dispatch(
      register({ name: form.name, email: form.email, password: form.password })
    );
    if (register.fulfilled.match(result)) {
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
            <FiUserPlus />
          </div>
          <h2 className="mb-1">Create your account</h2>
          <p className="text-muted-2 mb-0">Join and start chatting in seconds</p>
        </div>

        {(error || localError) && (
          <div className="alert alert-danger d-flex align-items-center gap-2" role="alert">
            <FiAlertCircle />
            <span>{localError || error}</span>
          </div>
        )}

        <form onSubmit={onSubmit} noValidate>
          <div className="mb-3">
            <label className="form-label" htmlFor="name">
              Full name
            </label>
            <div className="input-group">
              <span className="input-group-text">
                <FiUser />
              </span>
              <input
                id="name"
                name="name"
                type="text"
                className="form-control"
                placeholder="Jane Doe"
                value={form.name}
                onChange={onChange}
                autoComplete="name"
              />
            </div>
          </div>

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

          <div className="mb-3">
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
                placeholder="At least 6 characters"
                value={form.password}
                onChange={onChange}
                autoComplete="new-password"
              />
            </div>
          </div>

          <div className="mb-4">
            <label className="form-label" htmlFor="confirm">
              Confirm password
            </label>
            <div className="input-group">
              <span className="input-group-text">
                <FiLock />
              </span>
              <input
                id="confirm"
                name="confirm"
                type="password"
                className="form-control"
                placeholder="Repeat your password"
                value={form.confirm}
                onChange={onChange}
                autoComplete="new-password"
              />
            </div>
          </div>

          <button type="submit" className="btn btn-brand w-100 py-2" disabled={loading}>
            {loading ? (
              <>
                <span className="spinner-border spinner-border-sm me-2" role="status" />
                Creating account...
              </>
            ) : (
              'Create account'
            )}
          </button>
        </form>

        <p className="text-center text-muted-2 mt-4 mb-0">
          Already registered?{' '}
          <Link to="/login" className="fw-semibold">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
};

export default RegisterPage;
