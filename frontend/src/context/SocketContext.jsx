import { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import { io } from 'socket.io-client';
import api from '../api/client';
import { useAuth } from './AuthContext';
import { playNotificationChime } from '../utils/sound';

const SocketContext = createContext(null);

const SOCKET_URL =
  import.meta.env.VITE_SOCKET_URL ||
  (import.meta.env.VITE_API_URL ? import.meta.env.VITE_API_URL.replace(/\/api\/?$/, '') : 'http://localhost:5000');

export function SocketProvider({ children }) {
  const { user, token } = useAuth();
  const [socket, setSocket] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [popups, setPopups] = useState([]);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const soundRef = useRef(true);

  useEffect(() => {
    soundRef.current = soundEnabled;
  }, [soundEnabled]);

  const dismissPopup = useCallback((id) => {
    setPopups((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const pushPopup = useCallback(
    (popup) => {
      const id = popup.id || `pop-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setPopups((prev) => [{ ...popup, id }, ...prev].slice(0, 4));
      if (popup.duration !== 0) {
        setTimeout(() => {
          setPopups((prev) => prev.filter((p) => p.id !== id));
        }, popup.duration || 10000);
      }
    },
    []
  );

  const fetchNotifications = useCallback(async () => {
    if (!token || !user) return;
    try {
      const res = await api.get('/notifications');
      setNotifications(res.data.notifications || []);
      setUnreadCount(res.data.unreadCount || 0);
    } catch {
      // Ignore transient errors
    }
  }, [token, user]);

  const markAsRead = useCallback(async (id) => {
    try {
      const res = await api.patch(`/notifications/${id}/read`);
      setNotifications((prev) => prev.map((n) => (n._id === id ? { ...n, read: true } : n)));
      setUnreadCount(res.data.unreadCount ?? 0);
    } catch {
      // Ignore
    }
  }, []);

  const markAllAsRead = useCallback(async () => {
    try {
      await api.patch('/notifications/read-all');
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      setUnreadCount(0);
    } catch {
      // Ignore
    }
  }, []);

  useEffect(() => {
    if (!token || !user) {
      setSocket(null);
      setNotifications([]);
      setUnreadCount(0);
      setPopups([]);
      return;
    }

    fetchNotifications();

    const s = io(SOCKET_URL, {
      auth: { token },
      transports: ['websocket', 'polling']
    });

    s.on('booking:new', ({ booking, notification }) => {
      if (notification) {
        setNotifications((prev) => [notification, ...prev]);
        setUnreadCount((c) => c + 1);
      }
      if (soundRef.current) {
        playNotificationChime();
      }
      pushPopup({
        type: 'booking_new',
        title: `New ${booking?.service || ''} Booking Request`,
        booking,
        notificationId: notification?._id,
        duration: 0 // Keep popup visible until worker acts or dismisses
      });
    });

    s.on('booking:updated', ({ booking, notification }) => {
      if (notification) {
        setNotifications((prev) => [notification, ...prev]);
        setUnreadCount((c) => c + 1);
        if (soundRef.current) {
          playNotificationChime();
        }
        pushPopup({
          type: notification.type || 'booking_status',
          title: notification.title,
          message: notification.message,
          booking,
          duration: 7000
        });
      }
    });

    setSocket(s);

    return () => {
      s.disconnect();
    };
  }, [token, user, fetchNotifications, pushPopup]);

  const toggleSound = useCallback(() => setSoundEnabled((v) => !v), []);

  return (
    <SocketContext.Provider
      value={{
        socket,
        notifications,
        unreadCount,
        popups,
        soundEnabled,
        toggleSound,
        dismissPopup,
        pushPopup,
        fetchNotifications,
        markAsRead,
        markAllAsRead
      }}
    >
      {children}
    </SocketContext.Provider>
  );
}

export function useSocket() {
  const ctx = useContext(SocketContext);
  if (!ctx) throw new Error('useSocket must be used inside SocketProvider');
  return ctx;
}
