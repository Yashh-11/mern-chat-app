import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import FriendList from '../components/chat/FriendList';
import ChatWindow from '../components/chat/ChatWindow';
import { fetchUsers, receiveMessage, messageSent, updateMessageStatus, setTyping, setNotification } from '../store/slices/chatSlice';
import { getSocket } from '../services/socket';

/**
 * The main messenger screen: friend list on the left, chat on the right.
 * All real-time wiring for chat lives here.
 */
const MessengerPage = () => {
  const dispatch = useDispatch();
  const me = useSelector((state) => state.auth.user);
  const selectedUser = useSelector((state) => state.chat.selectedUser);

  const [showChatMobile, setShowChatMobile] = useState(false);
  const [lightbox, setLightbox] = useState(null);

  // Load the friend list once
  useEffect(() => {
    dispatch(fetchUsers());
  }, [dispatch]);

  // Subscribe to every chat-related socket event
  useEffect(() => {
    const socket = getSocket();
    if (!socket) return undefined;

    const onReceive = ({ message }) => {
      dispatch(receiveMessage(message));
      const senderId = typeof message.sender === 'object' ? message.sender._id : message.sender;
      if (senderId !== me._id) {
        dispatch(
          setNotification({
            title: message.sender?.name || 'New message',
            body: message.type === 'image' ? '📷 Photo' : message.text,
          })
        );
      }
    };

    const onSent = ({ message }) => dispatch(messageSent(message));
    const onDelivered = ({ messageIds }) =>
      dispatch(updateMessageStatus({ messageIds, status: 'delivered' }));
    const onSeen = () => dispatch(updateMessageStatus({ messageIds: [], status: 'seen' }));
    const onTyping = (payload) => dispatch(setTyping(payload));

    socket.on('message:receive', onReceive);
    socket.on('message:sent', onSent);
    socket.on('messages:delivered', onDelivered);
    socket.on('messages:seen', onSeen);
    socket.on('typing', onTyping);

    return () => {
      socket.off('message:receive', onReceive);
      socket.off('message:sent', onSent);
      socket.off('messages:delivered', onDelivered);
      socket.off('messages:seen', onSeen);
      socket.off('typing', onTyping);
    };
  }, [dispatch, me._id]);

  return (
    <div className="app-shell">
      <div className={showChatMobile ? 'hidden-mobile' : ''} style={{ display: 'contents' }}>
        <FriendList onSelect={() => setShowChatMobile(true)} />
      </div>

      {selectedUser ? (
        <ChatWindow onBack={() => setShowChatMobile(false)} onImageClick={setLightbox} />
      ) : (
        <section className="chat-panel">
          <div className="empty-state">
            <div className="empty-icon">💬</div>
            <h4>Welcome to MERN Chat</h4>
            <p className="mb-0" style={{ maxWidth: 420 }}>
              Pick a friend from the list to start chatting. Messages are delivered instantly and
              you can share emojis and images.
            </p>
          </div>
        </section>
      )}

      {lightbox && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center"
          style={{ background: 'rgba(0,0,0,0.85)', zIndex: 3000, cursor: 'zoom-out' }}
          onClick={() => setLightbox(null)}
          role="presentation"
        >
          <img src={lightbox} alt="Preview" style={{ maxWidth: '92%', maxHeight: '92%', borderRadius: 12 }} />
        </div>
      )}
    </div>
  );
};

export default MessengerPage;
