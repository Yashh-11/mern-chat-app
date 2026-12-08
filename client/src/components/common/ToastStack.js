import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { FiBell, FiX } from 'react-icons/fi';
import { clearNotification } from '../../store/slices/chatSlice';

/**
 * Small toast stack used for new-message notifications and feedback.
 */
const ToastStack = () => {
  const dispatch = useDispatch();
  const notification = useSelector((state) => state.chat.notification);

  useEffect(() => {
    if (!notification) return undefined;
    const timer = setTimeout(() => dispatch(clearNotification()), 4000);
    return () => clearTimeout(timer);
  }, [notification, dispatch]);

  if (!notification) return null;

  return (
    <div className="toast-stack">
      <div className="toast-card">
        <div className="text-primary" style={{ fontSize: '1.1rem' }}>
          <FiBell />
        </div>
        <div className="flex-grow-1">
          <div className="fw-bold" style={{ fontSize: '0.88rem' }}>
            {notification.title || 'New message'}
          </div>
          <div className="text-muted-2" style={{ fontSize: '0.82rem' }}>
            {notification.body}
          </div>
        </div>
        <button
          type="button"
          className="btn btn-sm btn-ghost p-1"
          onClick={() => dispatch(clearNotification())}
          aria-label="Dismiss"
        >
          <FiX />
        </button>
      </div>
    </div>
  );
};

export default ToastStack;
