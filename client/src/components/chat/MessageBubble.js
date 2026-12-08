import React from 'react';
import { FiCheck, FiCheckCircle } from 'react-icons/fi';

/**
 * A single chat bubble. Renders text, emoji-only or image messages and
 * shows the delivered / seen ticks for outgoing messages.
 */
const MessageBubble = ({ message, isMine, onImageClick }) => {
  const time = new Date(message.createdAt).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  const isEmojiOnly =
    message.type === 'emoji' ||
    (message.type === 'text' &&
      message.text &&
      message.text.length <= 8 &&
      /^[\p{Emoji}\p{Emoji_Component}\s]+$/u.test(message.text));

  const renderTicks = () => {
    if (!isMine) return null;
    if (message.status === 'seen') {
      return (
        <span className="ticks seen" title="Seen">
          <FiCheckCircle />
        </span>
      );
    }
    if (message.status === 'delivered') {
      return (
        <span className="ticks" title="Delivered">
          <FiCheck />
          <FiCheck style={{ marginLeft: '-6px' }} />
        </span>
      );
    }
    return (
      <span className="ticks" title="Sent">
        <FiCheck />
      </span>
    );
  };

  return (
    <div className={`message-row ${isMine ? 'out' : 'in'}`}>
      <div className={`bubble ${isMine ? 'out' : 'in'} ${isEmojiOnly ? 'emoji-only' : ''}`}>
        {message.type === 'image' && message.imageUrl && (
          <img
            src={message.imageUrl}
            alt="Shared"
            onClick={() => onImageClick && onImageClick(message.imageUrl)}
          />
        )}

        {message.text && <div>{message.text}</div>}

        {!isEmojiOnly && (
          <div className="bubble-time">
            <span>{time}</span>
            {renderTicks()}
          </div>
        )}
      </div>
    </div>
  );
};

export default MessageBubble;
