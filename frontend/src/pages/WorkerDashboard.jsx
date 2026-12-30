import { useCallback, useEffect, useState } from 'react';
import {
  Check,
  ExternalLink,
  Mail,
  MapPin,
  Navigation,
  Phone,
  X
} from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import PaymentModal from '../components/PaymentModal';
import {
  buildGoogleMapsUrl,
  formatDate,
  formatINR,
  PAYMENT_BADGE_CLASSES,
  STATUS_BADGE_CLASSES
} from '../utils/format';

export default function WorkerDashboard() {
  const { user } = useAuth();
  const { socket, unreadCount, fetchNotifications, pushPopup } = useSocket();

  const [bookings, setBookings] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [paymentBooking, setPaymentBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/bookings/worker/me');
      setBookings(res.data.bookings || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  useEffect(() => {
    if (!socket) return;
    const onNew = ({ booking }) => {
      if (booking) {
        setBookings((prev) => [booking, ...prev.filter((b) => b._id !== booking._id)]);
      }
    };
    const onUpdated = ({ booking }) => {
      if (booking) {
        setBookings((prev) => prev.map((b) => (b._id === booking._id ? booking : b)));
      }
    };

    socket.on('booking:new', onNew);
    socket.on('booking:updated', onUpdated);
    return () => {
      socket.off('booking:new', onNew);
      socket.off('booking:updated', onUpdated);
    };
  }, [socket]);

  async function updateStatus(bookingId, status) {
    setBusyId(bookingId);
    try {
      const res = await api.patch(`/bookings/${bookingId}/status`, { status });
      setBookings((prev) => prev.map((b) => (b._id === bookingId ? res.data.booking : b)));
      fetchNotifications();
      pushPopup({
        type: status === 'Rejected' ? 'booking_rejected' : 'booking_accepted',
        title: `Status updated: ${status}`,
        message: `Booking ${res.data.booking.bookingCode} is now ${status}.`,
        duration: 4500
      });
    } catch (err) {
      pushPopup({
        type: 'booking_rejected',
        title: 'Update failed',
        message: err.response?.data?.message || 'Could not update booking status.',
        duration: 5000
      });
    } finally {
      setBusyId(null);
    }
  }

  async function shareLiveLocation(booking) {
    if (!navigator.geolocation) {
      pushPopup({
        type: 'booking_status',
        title: 'Location unavailable',
        message: 'Your browser does not support live geolocation.',
        duration: 4000
      });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const res = await api.patch(`/bookings/${booking._id}/location`, {
            active: true,
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
            eta: 'On the way'
          });
          setBookings((prev) => prev.map((b) => (b._id === booking._id ? res.data.booking : b)));
          pushPopup({
            type: 'booking_accepted',
            title: 'Live Location Shared',
            message: 'The seeker can now see your updated GPS location.',
            duration: 4000
          });
        } catch {
          // Ignore
        }
      },
      async () => {
        // Fallback manual location update if permission denied
        const res = await api.patch(`/bookings/${booking._id}/location`, {
          active: true,
          lat: booking.liveTracking?.lat || 11.341,
          lng: booking.liveTracking?.lng || 77.7172,
          eta: 'On site'
        });
        setBookings((prev) => prev.map((b) => (b._id === booking._id ? res.data.booking : b)));
      }
    );
  }

  const visibleBookings =
    statusFilter === 'All' ? bookings : bookings.filter((b) => b.status === statusFilter);

  const totalPaid = bookings
    .filter((b) => b.payment?.status === 'Paid')
    .reduce((sum, b) => sum + Number(b.payment?.amount || 0), 0);

  return (
    <div className="space-y-5">
      <div className="card-surface flex flex-wrap items-center justify-between gap-3 border-l-4 border-l-emerald-600 p-5">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Worker Dashboard — {user?.name}</h1>
          <p className="text-xs text-slate-500">
            {user?.service} · {formatINR(user?.hourlyRate)}/hr · {user?.city} · Total Earned:{' '}
            <strong className="text-emerald-600">{formatINR(totalPaid)}</strong>
          </p>
        </div>
        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold ${
            unreadCount > 0 ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'
          }`}
        >
          {unreadCount > 0 ? `${unreadCount} Unread Alert${unreadCount > 1 ? 's' : ''}` : 'All Caught Up'}
        </span>
      </div>

      {/* Status Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {['All', 'Pending', 'Accepted', 'In Progress', 'Completed', 'Rejected'].map((st) => (
          <button
            key={st}
            onClick={() => setStatusFilter(st)}
            className={`whitespace-nowrap rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
              statusFilter === st
                ? 'border-emerald-600 bg-emerald-600 text-white'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-slate-900">My Bookings</h2>
        {loading ? (
          <div className="card-surface p-8 text-center text-sm text-slate-500">Loading your bookings...</div>
        ) : visibleBookings.length === 0 ? (
          <div className="card-surface p-8 text-center text-sm text-slate-500">
            No bookings assigned to you in &ldquo;{statusFilter}&rdquo;.
          </div>
        ) : (
          <div className="space-y-3">
            {visibleBookings.map((b) => (
              <div key={b._id} className="card-surface space-y-3 p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs text-slate-500">{b.bookingCode}</span>
                      <span className="font-semibold text-slate-900">{b.seekerName}</span>
                      <span
                        className={`rounded-full border px-2 py-0.5 text-xs font-medium ${
                          STATUS_BADGE_CLASSES[b.status] || ''
                        }`}
                      >
                        {b.status}
                      </span>
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-600">
                      <span className="flex items-center gap-1">
                        <Phone className="h-3.5 w-3.5 text-slate-400" />
                        {b.seekerPhone}
                      </span>
                      <span className="flex items-center gap-1">
                        <Mail className="h-3.5 w-3.5 text-slate-400" />
                        {b.seekerEmail}
                      </span>
                    </div>
                  </div>
                  <div className="text-right text-xs">
                    <div className="text-base font-bold text-slate-900">
                      {formatINR(b.payment?.amount)}
                    </div>
                    <div className="mt-0.5 flex items-center justify-end gap-1.5">
                      <span className="text-slate-600">{b.payment?.method}</span>
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${
                          PAYMENT_BADGE_CLASSES[b.payment?.status] || ''
                        }`}
                      >
                        {b.payment?.status}
                      </span>
                    </div>
                    {b.payment?.paidDate && (
                      <div className="mt-0.5 text-[11px] text-slate-500">
                        Paid {formatDate(b.payment.paidDate)}
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-1.5 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700">
                  <div>
                    <strong>Job:</strong> {b.jobDescription}
                  </div>
                  <div>
                    <strong>Schedule:</strong> {b.date} at {b.time} ({b.hours} hr{b.hours > 1 ? 's' : ''}) ·{' '}
                    <strong>Estimated:</strong> {formatINR(b.payment?.estimatedAmount)}
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-slate-400" />
                      {b.address}, {b.city}
                    </span>
                    <a
                      href={buildGoogleMapsUrl(b.address, b.city)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-blue-600 hover:underline"
                    >
                      Open in Google Maps
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>

                {b.liveTracking?.active && b.status === 'In Progress' && (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-violet-200 bg-violet-50 px-3 py-2 text-xs text-violet-800">
                    <span className="flex items-center gap-2 font-medium">
                      <Navigation className="h-3.5 w-3.5" />
                      Live Tracking Active · {b.liveTracking.eta || 'En route'}
                    </span>
                    <button
                      onClick={() => shareLiveLocation(b)}
                      className="rounded-md border border-violet-300 bg-white px-2.5 py-1 font-medium text-violet-700 hover:bg-violet-100"
                    >
                      Update GPS Location
                    </button>
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {b.status === 'Pending' && (
                    <>
                      <button
                        disabled={busyId === b._id}
                        onClick={() => updateStatus(b._id, 'Accepted')}
                        className="btn-base bg-emerald-600 px-3 py-1.5 text-xs text-white hover:bg-emerald-700"
                      >
                        <Check className="h-3.5 w-3.5" /> Accept
                      </button>
                      <button
                        disabled={busyId === b._id}
                        onClick={() => updateStatus(b._id, 'Rejected')}
                        className="btn-base bg-rose-600 px-3 py-1.5 text-xs text-white hover:bg-rose-700"
                      >
                        <X className="h-3.5 w-3.5" /> Reject
                      </button>
                    </>
                  )}
                  {b.status === 'Accepted' && (
                    <button
                      disabled={busyId === b._id}
                      onClick={() => updateStatus(b._id, 'In Progress')}
                      className="btn-base bg-violet-600 px-3 py-1.5 text-xs text-white hover:bg-violet-700"
                    >
                      <Navigation className="h-3.5 w-3.5" /> Start Job &amp; Live Tracking
                    </button>
                  )}
                  {b.status === 'In Progress' && (
                    <>
                      <button
                        disabled={busyId === b._id}
                        onClick={() => updateStatus(b._id, 'Completed')}
                        className="btn-base bg-emerald-600 px-3 py-1.5 text-xs text-white hover:bg-emerald-700"
                      >
                        <Check className="h-3.5 w-3.5" /> Mark Completed
                      </button>
                      <button
                        onClick={() => shareLiveLocation(b)}
                        className="btn-base border border-violet-300 bg-white px-3 py-1.5 text-xs text-violet-700 hover:bg-violet-50"
                      >
                        Share GPS
                      </button>
                    </>
                  )}
                  {(b.status === 'Completed' || b.status === 'In Progress') &&
                    b.payment?.status !== 'Paid' && (
                      <button
                        onClick={() => setPaymentBooking(b)}
                        className="btn-base border border-emerald-500 bg-white px-3 py-1.5 text-xs text-emerald-700 hover:bg-emerald-50"
                      >
                        Enter Final Amount &amp; Mark Paid
                      </button>
                    )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {paymentBooking && (
        <PaymentModal
          booking={paymentBooking}
          onClose={() => setPaymentBooking(null)}
          onUpdated={(updated) => {
            setBookings((prev) => prev.map((b) => (b._id === updated._id ? updated : b)));
            setPaymentBooking(null);
          }}
        />
      )}
    </div>
  );
}
