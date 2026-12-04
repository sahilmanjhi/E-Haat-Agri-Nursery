import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { fetchAdminNotifications, markAdminNotificationsRead } from '../services/api';

const POLL_INTERVAL_MS = 8000;

export default function AdminNotificationBell({
  open,
  onToggle,
  onClose,
  onNavigate
}) {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const wrapperRef = useRef(null);

  const loadNotifications = useCallback(async ({ showSpinner = false } = {}) => {
    if (showSpinner) setLoading(true);
    const res = await fetchAdminNotifications(20);
    if (res && res.status === 'success') {
      setNotifications(Array.isArray(res.notifications) ? res.notifications : []);
      setUnreadCount(Number(res.unread_count || 0));
    }
    if (showSpinner) setLoading(false);
  }, []);

  useEffect(() => {
    loadNotifications({ showSpinner: true });

    const handleSyncEvent = () => {
      loadNotifications();
    };
    const handleStorageEvent = (e) => {
      if (e.key === 'ehaat_data_sync_timestamp') {
        loadNotifications();
      }
    };
    const handleFocus = () => {
      loadNotifications();
    };
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        loadNotifications();
      }
    };

    window.addEventListener('ehaat_data_changed', handleSyncEvent);
    window.addEventListener('storage', handleStorageEvent);
    window.addEventListener('focus', handleFocus);
    document.addEventListener('visibilitychange', handleVisibility);

    let channel = null;
    if (typeof BroadcastChannel !== 'undefined') {
      try {
        channel = new BroadcastChannel('ehaat_sync');
        channel.onmessage = () => {
          loadNotifications();
        };
      } catch {
        channel = null;
      }
    }

    const pollTimer = setInterval(() => {
      if (document.visibilityState === 'visible') {
        loadNotifications();
      }
    }, POLL_INTERVAL_MS);

    return () => {
      window.removeEventListener('ehaat_data_changed', handleSyncEvent);
      window.removeEventListener('storage', handleStorageEvent);
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('visibilitychange', handleVisibility);
      clearInterval(pollTimer);
      if (channel) {
        try {
          channel.close();
        } catch {}
      }
    };
  }, [loadNotifications]);

  // Close dropdown on click outside
  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        onClose?.();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open, onClose]);

  const handleToggleClick = () => {
    const nextOpen = !open;
    if (nextOpen) {
      loadNotifications();
    }
    onToggle?.();
  };

  const handleMarkAllRead = async () => {
    const res = await markAdminNotificationsRead(null);
    if (res && res.status === 'success') {
      setUnreadCount(0);
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
    }
  };

  const handleItemClick = async (notif) => {
    if (!notif.is_read) {
      const res = await markAdminNotificationsRead(notif.id);
      if (res && res.status === 'success') {
        setUnreadCount(Number(res.unread_count || 0));
        setNotifications((prev) =>
          prev.map((n) => (n.id === notif.id ? { ...n, is_read: true } : n))
        );
      }
    }
    onClose?.();
    if (notif.target_path && onNavigate) {
      onNavigate(notif.target_path);
    }
  };

  const getDotClass = (category) => {
    if (category === 'low_stock') return 'itmu-notif-dot itmu-notif-dot--amber';
    if (category === 'out_of_stock' || category === 'order_cancelled') return 'itmu-notif-dot itmu-notif-dot--red';
    if (category === 'customer_registered') return 'itmu-notif-dot itmu-notif-dot--blue';
    return 'itmu-notif-dot';
  };

  return (
    <div className="itmu-dropdown-rel" ref={wrapperRef}>
      <button
        type="button"
        className="itmu-notif-btn"
        onClick={handleToggleClick}
        aria-label="Notifications"
      >
        <Bell size={20} color="#172B24" />
        {unreadCount > 0 && (
          <span className="itmu-notif-badge">{unreadCount > 99 ? '99+' : unreadCount}</span>
        )}
      </button>

      {open && (
        <div className="itmu-dropdown-panel itmu-notif-panel">
          <div className="itmu-dropdown-head">
            <strong>Notifications</strong>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span className="itmu-chip-small">
                {unreadCount > 0 ? `${unreadCount} New` : 'All Read'}
              </span>
              {unreadCount > 0 && (
                <button
                  type="button"
                  className="itmu-notif-mark-all-btn"
                  onClick={handleMarkAllRead}
                  title="Mark all notifications as read"
                >
                  <CheckCheck size={14} />
                  <span>Mark read</span>
                </button>
              )}
            </div>
          </div>

          <div className="itmu-notif-list">
            {loading && notifications.length === 0 ? (
              <div className="itmu-notif-empty">Loading live notifications...</div>
            ) : notifications.length === 0 ? (
              <div className="itmu-notif-empty">
                No notifications yet. New customer orders and stock alerts will appear here automatically.
              </div>
            ) : (
              notifications.map((notif) => (
                <button
                  key={notif.id}
                  type="button"
                  className={`itmu-notif-item itmu-notif-item--clickable ${!notif.is_read ? 'itmu-notif-item--unread' : ''}`}
                  onClick={() => handleItemClick(notif)}
                >
                  <div className={getDotClass(notif.category)} />
                  <div style={{ textAlign: 'left', flex: 1 }}>
                    <p>
                      <strong>{notif.title}:</strong> {notif.message}
                    </p>
                    <small>{notif.time_ago || notif.created_at}</small>
                  </div>
                </button>
              ))
            )}
          </div>

          <div className="itmu-dropdown-foot">
            <button type="button" onClick={onClose}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
}
