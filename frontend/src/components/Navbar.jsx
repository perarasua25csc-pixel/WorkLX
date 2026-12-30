import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bell, Check, LogOut, Volume2, VolumeX, X, Zap } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { ROLE_CONFIG } from '../utils/format';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const {
    notifications,
    unreadCount,
    soundEnabled,
    toggleSound,
    markAsRead,
    markAllAsRead,
    fetchNotifications,
    pushPopup
  } = useSocket();
  const [open, setOpen] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const navigate = useNavigate();

  const roleCfg = user ? ROLE_CONFIG[user.role] : null;

  async function handleRespond(bookingId, notifId, status) {
    setBusyId(notifId || bookingId);
    try {
      await api.patch(`/bookings/${bookingId}/status`, { status });
      if (notifId) await markAsRead(notifId);
      await fetchNotifications();
      pushPopup({
        type: status === 'Accepted' ? 'booking_accepted' : 'booking_rejected',
        title: `Booking ${status}`,
        message: `You marked the booking as ${status}. The seeker has been notified.`,
        duration: 5000
      });
    } catch (err) {
      pushPopup({
        type: 'booking_rejected',
        title: 'Action failed',
        message: err.response?.data?.message || 'Could not update booking.',
        duration: 5000
      });
    } finally {
      setBusyId(null);
    }
  }

  function handleLogout() {
    logout();
    setOpen(false);
    navigate('/');
  }

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link
          to={isAuthenticated && roleCfg ? roleCfg.dashboardPath : '/'}
          className="flex items-center gap-2 text-lg font-bold tracking-tight text-slate-900"
        >
          <span
            className={`flex h-8 w-8 items-center justify-center rounded-lg text-white ${
              user?.role === 'worker'
                ? 'bg-emerald-600'
                : user?.role === 'admin'
                  ? 'bg-violet-600'
                  : 'bg-blue-600'
            }`}
          >
            <Zap className="h-4 w-4" />
          </span>
          <span>WorkLX</span>
          {roleCfg && (
            <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${roleCfg.badgeClass}`}>
              {roleCfg.label}
            </span>
          )}
        </Link>

        {!isAuthenticated ? (
          <nav className="flex items-center gap-2 text-xs sm:text-sm">
            <Link to="/login/seeker" className="rounded-lg px-3 py-1.5 font-medium text-blue-600 hover:bg-blue-50">
              Seeker
            </Link>
            <Link to="/login/worker" className="rounded-lg px-3 py-1.5 font-medium text-emerald-600 hover:bg-emerald-50">
              Worker
            </Link>
            <Link to="/login/admin" className="rounded-lg px-3 py-1.5 font-medium text-violet-600 hover:bg-violet-50">
              Admin
            </Link>
          </nav>
        ) : (
          <div className="flex items-center gap-2">
            <span className="hidden text-sm text-slate-600 sm:inline">{user.name}</span>

            <button
              onClick={toggleSound}
              title={soundEnabled ? 'Notification sound ON' : 'Notification sound OFF'}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100"
            >
              {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            </button>

            <div className="relative">
              <button
                onClick={() => setOpen((v) => !v)}
                className="relative rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100"
                aria-label="Notifications"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-rose-600 px-1 text-[11px] font-bold text-white">
                    {unreadCount}
                  </span>
                )}
              </button>

              {open && (
                <div className="absolute right-0 mt-2 w-80 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl sm:w-96">
                  <div className="flex items-center justify-between border-b border-slate-100 px-4 py-2.5">
                    <span className="text-sm font-semibold text-slate-900">Notifications</span>
                    <div className="flex items-center gap-2">
                      {unreadCount > 0 && (
                        <button
                          onClick={markAllAsRead}
                          className="text-xs font-medium text-blue-600 hover:underline"
                        >
                          Mark all read
                        </button>
                      )}
                      <button onClick={() => setOpen(false)} className="text-slate-400 hover:text-slate-600">
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  <div className="max-h-80 divide-y divide-slate-100 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <p className="p-5 text-center text-xs text-slate-500">No notifications yet.</p>
                    ) : (
                      notifications.map((n) => {
                        const showWorkerActions =
                          user.role === 'worker' &&
                          n.type === 'booking_new' &&
                          n.bookingId &&
                          !n.read;
                        return (
                          <div
                            key={n._id}
                            className={`p-3.5 text-xs ${n.read ? 'bg-white' : 'bg-emerald-50/50'}`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <span className="font-semibold text-slate-900">{n.title}</span>
                              {!n.read && (
                                <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-emerald-500" />
                              )}
                            </div>
                            <p className="mt-0.5 text-slate-600">{n.message}</p>
                            {n.meta?.service && (
                              <div className="mt-1.5 space-y-0.5 text-slate-500">
                                {n.meta.seekerName && <div>Seeker: {n.meta.seekerName}</div>}
                                <div>
                                  {n.meta.service} · {n.meta.date} at {n.meta.time}
                                </div>
                                {n.meta.address && <div>Address: {n.meta.address}</div>}
                              </div>
                            )}
                            {showWorkerActions && (
                              <div className="mt-2.5 flex items-center gap-2">
                                <button
                                  disabled={busyId === n._id}
                                  onClick={() => handleRespond(n.bookingId, n._id, 'Accepted')}
                                  className="btn-base bg-emerald-600 px-3 py-1 text-xs text-white hover:bg-emerald-700"
                                >
                                  <Check className="h-3.5 w-3.5" /> Accept
                                </button>
                                <button
                                  disabled={busyId === n._id}
                                  onClick={() => handleRespond(n.bookingId, n._id, 'Rejected')}
                                  className="btn-base bg-rose-600 px-3 py-1 text-xs text-white hover:bg-rose-700"
                                >
                                  <X className="h-3.5 w-3.5" /> Reject
                                </button>
                              </div>
                            )}
                            {!n.read && !showWorkerActions && (
                              <button
                                onClick={() => markAsRead(n._id)}
                                className="mt-1.5 text-[11px] font-medium text-blue-600 hover:underline"
                              >
                                Mark read
                              </button>
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              )}
            </div>

            <button
              onClick={handleLogout}
              className="btn-base border border-slate-200 px-3 py-1.5 text-xs text-slate-700 hover:bg-slate-100"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
