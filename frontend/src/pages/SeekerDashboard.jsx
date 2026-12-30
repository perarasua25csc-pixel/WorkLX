import { useCallback, useEffect, useState } from 'react';
import { Calendar, MapPin, Navigation, Search, Star } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import BookingModal from '../components/BookingModal';
import ReviewModal from '../components/ReviewModal';
import {
  formatDate,
  formatINR,
  getServiceImage,
  PAYMENT_BADGE_CLASSES,
  STATUS_BADGE_CLASSES
} from '../utils/format';

export default function SeekerDashboard() {
  const { user } = useAuth();
  const { socket, pushPopup } = useSocket();

  const [workers, setWorkers] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [search, setSearch] = useState('');
  const [serviceFilter, setServiceFilter] = useState('All');
  const [selectedWorker, setSelectedWorker] = useState(null);
  const [reviewBooking, setReviewBooking] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [wRes, bRes] = await Promise.all([
        api.get('/workers', { params: { service: serviceFilter, search } }),
        api.get('/bookings/seeker/me')
      ]);
      setWorkers(wRes.data.workers || []);
      setBookings(bRes.data.bookings || []);
    } finally {
      setLoading(false);
    }
  }, [serviceFilter, search]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    if (!socket) return;

    const handleUpdated = ({ booking }) => {
      if (!booking) return;
      setBookings((prev) => prev.map((b) => (b._id === booking._id ? booking : b)));
    };
    const handleLocation = ({ bookingId, liveTracking }) => {
      setBookings((prev) =>
        prev.map((b) => (b._id === bookingId ? { ...b, liveTracking } : b))
      );
    };

    socket.on('booking:updated', handleUpdated);
    socket.on('booking:location', handleLocation);
    return () => {
      socket.off('booking:updated', handleUpdated);
      socket.off('booking:location', handleLocation);
    };
  }, [socket]);

  return (
    <div className="space-y-6">
      <div className="card-surface flex flex-wrap items-center justify-between gap-3 border-l-4 border-l-blue-600 p-5">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Seeker Dashboard — {user?.name}</h1>
          <p className="text-xs text-slate-500">
            {user?.email} · {user?.phone} · {user?.city}
          </p>
        </div>
        <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700">
          {bookings.length} Booking{bookings.length === 1 ? '' : 's'}
        </span>
      </div>

      {/* Browse Skilled Workers */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-slate-900">Find &amp; Book Skilled Workers</h2>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
              <input
                className="input-field !py-1.5 !pl-8 text-xs sm:w-56"
                placeholder="Search name, skill, city..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <select
              className="input-field !w-auto !py-1.5 text-xs"
              value={serviceFilter}
              onChange={(e) => setServiceFilter(e.target.value)}
            >
              {['All', 'Electrician', 'Plumber', 'AC Technician', 'Carpenter', 'Painter', 'Cleaner'].map(
                (s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                )
              )}
            </select>
          </div>
        </div>

        {loading ? (
          <div className="card-surface p-8 text-center text-sm text-slate-500">Loading workers...</div>
        ) : workers.length === 0 ? (
          <div className="card-surface p-8 text-center text-sm text-slate-500">
            No workers matched your search.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {workers.map((w) => (
              <div key={w._id} className="card-surface flex flex-col justify-between overflow-hidden">
                <div className="relative aspect-[4/3] w-full bg-slate-100">
                  <img
                    src={getServiceImage(w.service)}
                    alt={`${w.name} — ${w.service}`}
                    className="h-full w-full object-cover"
                  />
                  <span
                    className={`absolute right-2.5 top-2.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold shadow-sm ${
                      w.availability === 'Available'
                        ? 'bg-emerald-600 text-white'
                        : 'bg-amber-500 text-white'
                    }`}
                  >
                    {w.availability}
                  </span>
                </div>
                <div className="flex flex-1 flex-col justify-between gap-3 p-4">
                  <div>
                    <h3 className="font-semibold text-slate-900">{w.name}</h3>
                    <p className="text-xs font-medium text-blue-600">{w.service}</p>
                    <div className="mt-2 space-y-1 text-xs text-slate-600">
                      <div className="flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-slate-400" />
                        {w.city} · {w.experience}
                      </div>
                      <div className="flex items-center gap-1">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                        <strong className="text-slate-800">{Number(w.rating || 5).toFixed(1)}</strong>
                        <span>({w.reviewsCount || 0} reviews)</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                    <div className="text-xs text-slate-500">
                      <strong className="text-sm text-slate-900">{formatINR(w.hourlyRate)}</strong>/hr
                    </div>
                    <button
                      onClick={() => setSelectedWorker(w)}
                      className="btn-base bg-blue-600 px-3 py-1.5 text-xs text-white hover:bg-blue-700"
                    >
                      Book Now
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* My Bookings */}
      <section className="space-y-3">
        <h2 className="text-base font-bold text-slate-900">My Bookings</h2>
        {bookings.length === 0 ? (
          <div className="card-surface p-8 text-center text-sm text-slate-500">
            You haven't made any bookings yet. Pick a skilled worker above to get started.
          </div>
        ) : (
          <div className="space-y-3">
            {bookings.map((b) => (
              <div key={b._id} className="card-surface space-y-3 p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs text-slate-500">{b.bookingCode}</span>
                      <span className="font-semibold text-slate-900">
                        {b.workerId?.name || 'Worker'} · {b.service}
                      </span>
                      <span
                        className={`rounded-full border px-2 py-0.5 text-xs font-medium ${
                          STATUS_BADGE_CLASSES[b.status] || ''
                        }`}
                      >
                        {b.status}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600">{b.jobDescription}</p>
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
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-2 border-t border-slate-100 pt-2.5 text-xs text-slate-600 sm:grid-cols-3">
                  <div className="flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5 text-slate-400" />
                    {b.date} at {b.time} ({b.hours}h)
                  </div>
                  <div>
                    <strong>Address:</strong> {b.address}, {b.city}
                  </div>
                  <div>
                    <strong>Paid Date:</strong> {formatDate(b.payment?.paidDate)}
                  </div>
                </div>

                {b.liveTracking?.active && b.status === 'In Progress' && (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-violet-200 bg-violet-50 px-3 py-2 text-xs text-violet-800">
                    <span className="flex items-center gap-2 font-medium">
                      <Navigation className="h-3.5 w-3.5" />
                      Live Tracking Active · ETA: {b.liveTracking.eta || 'En route'}
                      {b.liveTracking.lat && b.liveTracking.lng && (
                        <span className="font-mono text-[11px]">
                          ({b.liveTracking.lat.toFixed(4)}, {b.liveTracking.lng.toFixed(4)})
                        </span>
                      )}
                    </span>
                  </div>
                )}

                {b.status === 'Completed' && (
                  <div className="pt-1">
                    {b.review?.rating ? (
                      <div className="rounded-lg bg-emerald-50 p-3 text-xs text-emerald-900">
                        <div className="font-semibold">
                          Your Review: {'★'.repeat(b.review.rating)}
                          {'☆'.repeat(5 - b.review.rating)}
                        </div>
                        <p className="mt-0.5 text-slate-700">&ldquo;{b.review.comment}&rdquo;</p>
                      </div>
                    ) : (
                      <button
                        onClick={() => setReviewBooking(b)}
                        className="btn-base bg-emerald-600 px-3 py-1.5 text-xs text-white hover:bg-emerald-700"
                      >
                        <Star className="h-3.5 w-3.5" /> Rate &amp; Review Worker
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {selectedWorker && (
        <BookingModal
          worker={selectedWorker}
          user={user}
          onClose={() => setSelectedWorker(null)}
          onCreated={(newBooking) => {
            setBookings((prev) => [newBooking, ...prev]);
            setSelectedWorker(null);
            pushPopup({
              type: 'booking_accepted',
              title: 'Booking Sent!',
              message: `Request ${newBooking.bookingCode} sent directly to ${selectedWorker.name}.`,
              duration: 5000
            });
          }}
        />
      )}

      {reviewBooking && (
        <ReviewModal
          booking={reviewBooking}
          onClose={() => setReviewBooking(null)}
          onSubmitted={(updated) => {
            setBookings((prev) => prev.map((b) => (b._id === updated._id ? updated : b)));
            setReviewBooking(null);
            loadData();
          }}
        />
      )}
    </div>
  );
}
