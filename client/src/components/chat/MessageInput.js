import React, { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import EmojiPicker from 'emoji-picker-react';
import { FiSmile, FiImage, FiSend, FiX } from 'react-icons/fi';

import { sendMessage, uploadImage } from '../../store/slices/chatSlice';
import { getSocket } from '../../services/socket';

/**
 * Message composer: text, emoji picker and image upload.
 */
const MessageInput = ({ receiverId }) => {
  const dispatch = useDispatch();
  const me = useSelector((state) => state.auth.user);
  const sending = useSelector((state) => state.chat.sending);
  const themeMode = useSelector((state) => state.theme.mode);

  const [text, setText] = useState('');
  const [showEmoji, setShowEmoji] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const fileRef = useRef(null);
  const typingTimer = useRef(null);

  // Tell the other side when we start / stop typing
  const emitTyping = (isTyping) => {
    const socket = getSocket();
    if (socket && me && receiverId) {
      socket.emit('typing', { from: me._id, to: receiverId, isTyping });
    }
  };

  const handleChange = (e) => {
    setText(e.target.value);
    emitTyping(true);
    clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(() => emitTyping(false), 1500);
  };

  useEffect(() => () => clearTimeout(typingTimer.current), []);

  const pushMessage = async (payload) => {
    const result = await dispatch(sendMessage({ receiverId, ...payload }));
    if (sendMessage.fulfilled.match(result)) {
      const socket = getSocket();
      if (socket) {
        socket.emit('message:send', {
          senderId: me._id,
          receiverId,
          message: result.payload,
        });
      }
    } else {
      setError(result.payload || 'Could not send the message');
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    const value = text.trim();
    if (!value) return;

    setText('');
    setShowEmoji(false);
    emitTyping(false);

    const isEmojiOnly = value.length <= 8 && /^[\p{Emoji}\p{Emoji_Component}\s]+$/u.test(value);
    await pushMessage({ text: value, type: isEmojiOnly ? 'emoji' : 'text' });
  };

  const handleEmoji = (emojiData) => {
    setText((prev) => prev + emojiData.emoji);
  };

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setError('Image must be smaller than 5 MB');
      return;
    }

    setUploading(true);
    setError('');
    const result = await dispatch(uploadImage(file));
    setUploading(false);

    if (uploadImage.fulfilled.match(result)) {
      await pushMessage({ imageUrl: result.payload, type: 'image', text: '' });
    } else {
      setError(result.payload || 'Image upload failed');
    }

    if (fileRef.current) fileRef.current.value = '';
  };

  return (
    <div className="composer">
      {error && (
        <div className="alert alert-danger py-2 mb-2 d-flex align-items-center justify-content-between">
          <span>{error}</span>
          <button className="btn btn-sm btn-ghost p-0" onClick={() => setError('')}>
            <FiX />
          </button>
        </div>
      )}

      <form onSubmit={handleSend} className="d-flex align-items-center gap-2 position-relative">
        <button
          type="button"
          className="btn btn-soft btn-icon"
          title="Emoji"
          onClick={() => setShowEmoji((s) => !s)}
        >
          <FiSmile />
        </button>

        <button
          type="button"
          className="btn btn-soft btn-icon"
          title="Send an image"
          onClick={() => fileRef.current?.click()}
          disabled={uploading}
        >
          {uploading ? <span className="spinner-border spinner-border-sm" /> : <FiImage />}
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="d-none"
          onChange={handleFile}
        />

        <input
          type="text"
          className="form-control composer-input"
          placeholder="Type a message..."
          value={text}
          onChange={handleChange}
          onFocus={() => setShowEmoji(false)}
        />

        <button
          type="submit"
          className="btn btn-brand btn-icon"
          title="Send"
          disabled={sending || !text.trim()}
        >
          <FiSend />
        </button>

        {showEmoji && (
          <div className="emoji-picker-wrap">
            <EmojiPicker
              onEmojiClick={handleEmoji}
              theme={themeMode === 'dark' ? 'dark' : 'light'}
              height={380}
              width={320}
              lazyLoadEmojis
            />
          </div>
        )}
      </form>
    </div>
  );
};

export default MessageInput;
