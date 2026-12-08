import React from 'react';
import { Link } from 'react-router-dom';
import { FiHome } from 'react-icons/fi';

const NotFoundPage = () => (
  <div className="auth-wrapper">
    <div className="text-center">
      <h1 style={{ fontSize: '5rem', fontWeight: 800 }} className="gradient-text mb-0">
        404
      </h1>
      <h4 className="mb-2">Page not found</h4>
      <p className="text-muted-2 mb-4">The page you are looking for does not exist.</p>
      <Link to="/" className="btn btn-brand">
        <FiHome className="me-2" /> Back to home
      </Link>
    </div>
  </div>
);

export default NotFoundPage;
