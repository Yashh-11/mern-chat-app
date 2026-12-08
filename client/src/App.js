import React, { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';

import { loadUser } from './store/slices/authSlice';
import { connectSocket, disconnectSocket } from './services/socket';
import { setOnlineUsers, updateUserStatus } from './store/slices/chatSlice';

import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import MessengerPage from './pages/MessengerPage';
import MeetingHomePage from './pages/MeetingHomePage';
import MeetingRoomPage from './pages/MeetingRoomPage';
import ProfilePage from './pages/ProfilePage';
import NotFoundPage from './pages/NotFoundPage';
import ProtectedRoute from './components/common/ProtectedRoute';
import ToastStack from './components/common/ToastStack';

function App() {
  const dispatch = useDispatch();
  const { user, token } = useSelector((state) => state.auth);

  // Re-validate the stored session on first load
  useEffect(() => {
    if (token) dispatch(loadUser());
  }, [dispatch, token]);

  // One global socket connection for the whole app
  useEffect(() => {
    if (!user) {
      disconnectSocket();
      return undefined;
    }

    const socket = connectSocket(user._id);

    socket.on('users:online', (ids) => dispatch(setOnlineUsers(ids)));
    socket.on('user:status', ({ userId, isOnline }) =>
      dispatch(updateUserStatus({ userId, isOnline }))
    );

    return () => {
      socket.off('users:online');
      socket.off('user:status');
    };
  }, [user, dispatch]);

  return (
    <>
      <ToastStack />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={user ? <Navigate to="/chat" replace /> : <LoginPage />} />
        <Route path="/register" element={user ? <Navigate to="/chat" replace /> : <RegisterPage />} />

        <Route
          path="/chat"
          element={
            <ProtectedRoute>
              <MessengerPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/meet"
          element={
            <ProtectedRoute>
              <MeetingHomePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/meet/:roomId"
          element={
            <ProtectedRoute>
              <MeetingRoomPage />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  );
}

export default App;
