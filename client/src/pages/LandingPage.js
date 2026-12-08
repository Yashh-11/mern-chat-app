import React from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  FiVideo,
  FiUsers,
  FiZap,
  FiImage,
  FiMoon,
  FiCheckCircle,
  FiArrowRight,
} from 'react-icons/fi';

import ThemeToggle from '../components/common/ThemeToggle';

const FEATURES = [
  {
    icon: <FiZap />,
    title: 'Real-time messaging',
    text: 'Messages arrive instantly over Socket.IO - no refresh, no delay.',
  },
  {
    icon: <FiUsers />,
    title: 'See who is online',
    text: 'A green dot shows every active user, updating live as they come and go.',
  },
  {
    icon: <FiCheckCircle />,
    title: 'Delivered & seen',
    text: 'Know exactly when your message was delivered and when it was read.',
  },
  {
    icon: <FiImage />,
    title: 'Emojis & images',
    text: 'Express yourself with a full emoji picker and instant image sharing.',
  },
  {
    icon: <FiVideo />,
    title: 'Video meetings',
    text: 'Create or join a room for live audio, video and screen sharing.',
  },
  {
    icon: <FiMoon />,
    title: 'Dark & light mode',
    text: 'A polished theme for every hour, remembered across visits.',
  },
];

const LandingPage = () => {
  const user = useSelector((state) => state.auth.user);

  return (
    <div className="landing-hero">
      <nav className="container d-flex align-items-center justify-content-between mb-5">
        <div className="d-flex align-items-center gap-2">
          <span className="brand-mark">💬</span>
          <span className="fw-bold" style={{ fontSize: '1.15rem' }}>
            MERN Chat
          </span>
        </div>
        <div className="d-flex align-items-center gap-2">
          <ThemeToggle />
          {user ? (
            <Link to="/chat" className="btn btn-brand">
              Open app
            </Link>
          ) : (
            <>
              <Link to="/login" className="btn btn-soft">
                Sign in
              </Link>
              <Link to="/register" className="btn btn-brand">
                Get started
              </Link>
            </>
          )}
        </div>
      </nav>

      <div className="container">
        <div className="row align-items-center g-5">
          <div className="col-lg-6">
            <span className="hero-badge mb-3">
              <FiZap /> Real-time MERN messenger
            </span>
            <h1 className="hero-title mb-3">
              Chat instantly. <span className="gradient-text">Meet face to face.</span>
            </h1>
            <p className="text-secondary-2 mb-4" style={{ fontSize: '1.08rem', maxWidth: 520 }}>
              A complete messenger built with React, Redux, Node, Express, MongoDB and Socket.IO -
              with a Google Meet style video room built in.
            </p>

            <div className="d-flex flex-wrap gap-3 mb-4">
              <Link to={user ? '/chat' : '/register'} className="btn btn-brand btn-lg">
                {user ? 'Go to chats' : 'Start chatting free'} <FiArrowRight className="ms-1" />
              </Link>
              <Link to={user ? '/meet' : '/login'} className="btn btn-soft btn-lg">
                <FiVideo className="me-2" /> Start a meeting
              </Link>
            </div>

            <div className="d-flex flex-wrap gap-4 text-muted-2" style={{ fontSize: '0.85rem' }}>
              <span>✓ No credit card</span>
              <span>✓ Works on mobile</span>
              <span>✓ Dark mode included</span>
            </div>
          </div>

          <div className="col-lg-6">
            <div className="card p-3" style={{ borderRadius: 22 }}>
              <div className="d-flex align-items-center gap-2 mb-3">
                <span className="brand-mark" style={{ width: 34, height: 34, fontSize: '0.95rem' }}>
                  💬
                </span>
                <div className="fw-bold">Team chat</div>
                <span className="ms-auto badge" style={{ background: 'var(--online)' }}>
                  3 online
                </span>
              </div>

              <div className="d-flex flex-column gap-2">
                <div className="message-row in">
                  <div className="bubble in">
                    Hey! Are we still on for the design review? 🎨
                    <div className="bubble-time">09:41</div>
                  </div>
                </div>
                <div className="message-row out">
                  <div className="bubble out">
                    Absolutely - jumping on a call in 5 minutes.
                    <div className="bubble-time">09:42 ✓✓</div>
                  </div>
                </div>
                <div className="message-row in">
                  <div className="bubble in">
                    Perfect, I&apos;ll share my screen 🖥️
                    <div className="bubble-time">09:42</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="row g-4 mt-5">
          {FEATURES.map((f) => (
            <div className="col-md-6 col-lg-4" key={f.title}>
              <div className="feature-card">
                <div className="feature-icon">{f.icon}</div>
                <h5 className="mb-2">{f.title}</h5>
                <p className="text-muted-2 mb-0" style={{ fontSize: '0.9rem' }}>
                  {f.text}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="text-center mt-5 pt-3">
          <h3 className="mb-2">Ready to try it?</h3>
          <p className="text-muted-2 mb-4">Create an account in seconds and start chatting.</p>
          <Link to={user ? '/chat' : '/register'} className="btn btn-brand btn-lg">
            {user ? 'Open MERN Chat' : 'Create your account'}
          </Link>
        </div>
      </div>
    </div>
  );
};

export default LandingPage;
