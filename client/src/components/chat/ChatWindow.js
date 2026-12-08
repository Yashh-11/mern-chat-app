import React, { useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { FiArrowLeft, FiVideo, FiMoreVertical } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';

import Avatar from '../common/Avatar';
import MessageBubble from './MessageBubble';
import MessageInput from './MessageInput';
import { fetchMessages, markSeen, clearUnread } from '../../store/slices/chatSlice';
import { getSocket } from '../../services/socket';

const sameDay = (a, b) =>
  new Date(a).toDateString() === new Date(b).toDateString();

const dayLabel = (date) => {
  const d = new Date(date);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  if (d.toDateString() === today.toDateString()) return 'Today';
  if (d.toDateString() === yesterday.toDateString()) return 'Yesterday';
  return d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
};

/**
 * Right column: the conversation with the selected friend.
 */
const ChatWindow = ({ onBack, onImageClick }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { selectedUser, messages, loadingMessages, onlineUsers, typingUsers } = useSelector(
    (state) => state.chat
  );
  const me = useSelector((state) => state.auth.user);

  const bottomRef = useRef(null);

  // Load history whenever a different friend is opened
  useEffect(() => {
    if (!selectedUser) return;
    dispatch(fetchMessages(selectedUser._id));
    dispatch(clearUnread(selectedUser._id));

    const socket = getSocket();
    if (socket) socket.emit('message:seen', { by: me._id, chatWith: selectedUser._id });
    dispatch(markSeen(selectedUser._id));
  }, [selectedUser, dispatch, me._id]);

  // Keep the view pinned to the newest message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typingUsers]);

  if (!selectedUser) return null;

  const isOnline = onlineUsers.includes(selectedUser._id) || selectedUser.isOnline;
  const isTyping = typingUsers[selectedUser._id];

  return (
    <section className="chat-panel">
      <header className="chat-header">
        <button
          type="button"
          className="btn btn-ghost btn-icon d-md-none"
          onClick={onBack}
          title="Back to friends"
        >
          <FiArrowLeft />
        </button>

        <Avatar user={selectedUser} showStatus isOnline={isOnline} />

        <div className="flex-grow-1" style={{ minWidth: 0 }}>
          <div className="fw-bold" style={{ fontSize: '1rem' }}>
            {selectedUser.name}
          </div>
          <div className="text-muted-2" style={{ fontSize: '0.78rem' }}>
            {isTyping ? 'typing...' : isOnline ? 'Online' : 'Offline'}
          </div>
        </div>

        <button
          type="button"
          className="btn btn-soft btn-icon"
          title="Start a video meeting"
          onClick={() => navigate('/meet')}
        >
          <FiVideo />
        </button>
        <button type="button" className="btn btn-ghost btn-icon" title="More">
          <FiMoreVertical />
        </button>
      </header>

      <div className="messages-area">
        {loadingMessages && (
          <div className="spinner-center">
            <div className="spinner-border text-primary" role="status" />
          </div>
        )}

        {!loadingMessages && messages.length === 0 && (
          <div className="empty-state">
            <div className="empty-icon">👋</div>
            <h5>Say hello to {selectedUser.name}</h5>
            <p className="mb-0">This is the beginning of your conversation.</p>
          </div>
        )}

        {!loadingMessages &&
          messages.map((m, i) => {
            const senderId = typeof m.sender === 'object' ? m.sender._id : m.sender;
            const isMine = senderId === me._id;
            const showDay = i === 0 || !sameDay(messages[i - 1].createdAt, m.createdAt);

            return (
              <React.Fragment key={m._id}>
                {showDay && (
                  <div className="day-divider">
                    <span>{dayLabel(m.createdAt)}</span>
                  </div>
                )}
                <MessageBubble message={m} isMine={isMine} onImageClick={onImageClick} />
              </React.Fragment>
            );
          })}

        {isTyping && (
          <div className="typing-indicator">
            <span className="typing-dots">
              <span />
              <span />
              <span />
            </span>
            {selectedUser.name} is typing
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      <MessageInput receiverId={selectedUser._id} />
    </section>
  );
};

export default ChatWindow;
