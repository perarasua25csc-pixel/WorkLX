import { useState } from 'react';
import { BellRing, Check, X } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';

export default function NotificationPopup() {
  const { user } = useAuth();
  const { popups, dismissPopup, markAsRead, fetchNotifications } = useSocket();
  const [busyId, setBusyId] = useState(null);

  if (popups.length === 0) return null;

  async function respond(popup, status) {
    if (!popup.booking?._id) return;
    setBusyId(popup.id);
    try {
      await api.patch(`/bookings/${popup.booking._id}/status`, { status });
      if (popup.notificationId) await markAsRead(popup.notificationId);
      await fetchNotifications();
      dismissPopup(popup.id);
    } catch {
      dismissPopup(popup.id);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2.5">
      {popups.map((p) => {
        const isWorkerBookingAlert = p.type === 'booking_new' && user?.role === 'worker' && p.booking;
        const borderColor =
          p.type === 'booking_new' || p.type === 'booking_accepted'
            ? 'border-l-emerald-600'
            : p.type === 'booking_rejected'
              ? 'border-l-rose-600'
              : 'border-l-blue-600';

        return (
          <div
            key={p.id}
            className={`toast-animate rounded-xl border border-slate-200 border-l-4 bg-white p-4 shadow-xl ${borderColor}`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                <BellRing className="h-4 w-4 text-emerald-600" />
                {p.title}
              </div>
              <button onClick={() => dismissPopup(p.id)} className="text-slate-400 hover:text-slate-600">
                <X className="h-4 w-4" />
              </button>
            </div>

            {isWorkerBookingAlert ? (
              <>
                <div className="mt-2 space-y-1 text-xs text-slate-700">
                  <div>
                    <strong>Seeker:</strong> {p.booking.seekerName}
                  </div>
                  <div>
                    <strong>Service:</strong> {p.booking.service}
                  </div>
                  <div>
                    <strong>Address:</strong> {p.booking.address}, {p.booking.city}
                  </div>
                  <div>
                    <strong>Date &amp; Time:</strong> {p.booking.date} at {p.booking.time}
                  </div>
                </div>
                <div className="mt-3 flex gap-2">
                  <button
                    disabled={busyId === p.id}
                    onClick={() => respond(p, 'Accepted')}
                    className="btn-base flex-1 bg-emerald-600 px-3 py-1.5 text-xs text-white hover:bg-emerald-700"
                  >
                    <Check className="h-3.5 w-3.5" /> Accept
                  </button>
                  <button
                    disabled={busyId === p.id}
                    onClick={() => respond(p, 'Rejected')}
                    className="btn-base flex-1 bg-rose-600 px-3 py-1.5 text-xs text-white hover:bg-rose-700"
                  >
                    <X className="h-3.5 w-3.5" /> Reject
                  </button>
                </div>
              </>
            ) : (
              <p className="mt-1.5 text-xs text-slate-600">{p.message}</p>
            )}
          </div>
        );
      })}
    </div>
  );
}
