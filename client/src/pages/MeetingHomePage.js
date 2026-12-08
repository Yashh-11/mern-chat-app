import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { FiVideo, FiPlus, FiLogIn, FiClock, FiAlertCircle } from 'react-icons/fi';

import Navbar from '../components/layout/Navbar';
import { createMeeting, joinMeeting, fetchMyMeetings, clearMeetingError } from '../store/slices/meetingSlice';

/**
 * Meeting home: create a new room or join one with a code.
 */
const MeetingHomePage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error, myMeetings } = useSelector((state) => state.meeting);

  const [title, setTitle] = useState('');
  const [code, setCode] = useState('');
  const [localError, setLocalError] = useState('');

  useEffect(() => {
    dispatch(fetchMyMeetings());
  }, [dispatch]);

  const handleCreate = async (e) => {
    e.preventDefault();
    const result = await dispatch(createMeeting(title || 'Instant meeting'));
    if (createMeeting.fulfilled.match(result)) {
      navigate(`/meet/${result.payload.roomId}`);
    }
  };

  const handleJoin = async (e) => {
    e.preventDefault();
    const roomId = code.trim();
    if (!roomId) {
      setLocalError('Enter a meeting code to join');
      return;
    }
    setLocalError('');
    const result = await dispatch(joinMeeting(roomId));
    if (joinMeeting.fulfilled.match(result)) {
      navigate(`/meet/${roomId}`);
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-body)' }}>
      <Navbar title="MERN Meet" showBack backTo="/chat" />

      <div className="container py-5">
        <div className="text-center mb-5">
          <div className="auth-logo mx-auto mb-3">
            <FiVideo />
          </div>
          <h1 className="mb-2" style={{ fontSize: '2rem' }}>
            Video meetings
          </h1>
          <p className="text-muted-2 mb-0">
            Start a new room or join one with a code - live audio, video and screen sharing.
          </p>
        </div>

        {(error || localError) && (
          <div className="alert alert-danger d-flex align-items-center gap-2 mx-auto" style={{ maxWidth: 720 }}>
            <FiAlertCircle />
            <span>{localError || error}</span>
            <button
              className="btn btn-sm btn-ghost ms-auto p-0"
              onClick={() => {
                setLocalError('');
                dispatch(clearMeetingError());
              }}
            >
              Dismiss
            </button>
          </div>
        )}

        <div className="row g-4 justify-content-center">
          <div className="col-md-6 col-lg-5">
            <div className="card h-100 p-4">
              <div className="feature-icon">
                <FiPlus />
              </div>
              <h4 className="mb-2">New meeting</h4>
              <p className="text-muted-2" style={{ fontSize: '0.9rem' }}>
                Create a room and share the code with anyone you want to invite.
              </p>

              <form onSubmit={handleCreate} className="mt-auto">
                <input
                  type="text"
                  className="form-control mb-3"
                  placeholder="Meeting title (optional)"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
                <button type="submit" className="btn btn-brand w-100" disabled={loading}>
                  {loading ? (
                    <span className="spinner-border spinner-border-sm" />
                  ) : (
                    <>
                      <FiVideo className="me-2" /> Create meeting
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>

          <div className="col-md-6 col-lg-5">
            <div className="card h-100 p-4">
              <div className="feature-icon">
                <FiLogIn />
              </div>
              <h4 className="mb-2">Join a meeting</h4>
              <p className="text-muted-2" style={{ fontSize: '0.9rem' }}>
                Got a code from a friend? Paste it below to jump straight in.
              </p>

              <form onSubmit={handleJoin} className="mt-auto">
                <input
                  type="text"
                  className="form-control mb-3"
                  placeholder="e.g. abcd-efgh-ijkl"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                />
                <button type="submit" className="btn btn-soft w-100" disabled={loading}>
                  <FiLogIn className="me-2" /> Join meeting
                </button>
              </form>
            </div>
          </div>
        </div>

        {myMeetings.length > 0 && (
          <div className="mt-5">
            <h5 className="mb-3 d-flex align-items-center gap-2">
              <FiClock /> Your recent meetings
            </h5>
            <div className="row g-3">
              {myMeetings.map((m) => (
                <div className="col-md-6 col-lg-4" key={m._id}>
                  <div className="card p-3 h-100">
                    <div className="d-flex justify-content-between align-items-start mb-2">
                      <div className="fw-bold">{m.title}</div>
                      <span
                        className="badge"
                        style={{ background: m.isActive ? 'var(--success)' : 'var(--text-muted)' }}
                      >
                        {m.isActive ? 'Active' : 'Ended'}
                      </span>
                    </div>
                    <div className="text-muted-2 mb-3" style={{ fontSize: '0.8rem' }}>
                      Code: <code>{m.roomId}</code>
                    </div>
                    <button
                      type="button"
                      className="btn btn-soft btn-sm mt-auto"
                      onClick={() => navigate(`/meet/${m.roomId}`)}
                    >
                      Open room
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MeetingHomePage;
