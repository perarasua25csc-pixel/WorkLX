import { useCallback, useEffect, useState } from 'react';
import { ExternalLink, Search } from 'lucide-react';
import api from '../api/client';
import { useSocket } from '../context/SocketContext';
import {
  buildGoogleMapsUrl,
  formatDate,
  formatINR,
  PAYMENT_BADGE_CLASSES,
  STATUS_BADGE_CLASSES
} from '../utils/format';

export default function AdminDashboard() {
  const { socket } = useSocket();
  const [bookings, setBookings] = useState([]);
  const [summary, setSummary] = useState({
    totalBookings: 0,
    activeCount: 0,
    completedCount: 0,
    totalPaidAmount: 0
  });
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [paymentFilter, setPaymentFilter] = useState('All');
  const [lastEvent, setLastEvent] = useState('');
  const [loading, setLoading] = useState(true);

  const loadBookings = useCallback(async () => {
    try {
      const res = await api.get('/bookings/admin/all', {
        params: { search, status: statusFilter, paymentStatus: paymentFilter }
      });
      setBookings(res.data.bookings || []);
      if (res.data.summary) setSummary(res.data.summary);
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, paymentFilter]);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  useEffect(() => {
    if (!socket) return;
    const onCreated = ({ booking }) => {
      setLastEvent(`New booking ${booking?.bookingCode || ''} created.`);
      loadBookings();
    };
    const onUpdated = ({ booking }) => {
      setLastEvent(`Booking ${booking?.bookingCode || ''} updated (${booking?.status || ''}).`);
      loadBookings();
    };

    socket.on('admin:booking:created', onCreated);
    socket.on('admin:booking:updated', onUpdated);
    return () => {
      socket.off('admin:booking:created', onCreated);
      socket.off('admin:booking:updated', onUpdated);
    };
  }, [socket, loadBookings]);

  return (
    <div className="space-y-5">
      <div className="card-surface flex flex-wrap items-center justify-between gap-3 border-l-4 border-l-violet-600 p-5">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Admin Dashboard — All Bookings</h1>
          <p className="text-xs text-slate-500">
            {lastEvent || 'Real-time oversight across all seekers, workers, statuses, and direct payments.'}
          </p>
        </div>
        <span className="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
          <span className="h-2 w-2 rounded-full bg-emerald-500" />
          Real-Time Updates
        </span>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="card-surface p-4">
          <div className="text-xs text-slate-500">Total Bookings</div>
          <div className="mt-1 text-2xl font-bold text-slate-900">{summary.totalBookings}</div>
        </div>
        <div className="card-surface p-4">
          <div className="text-xs text-slate-500">Active Jobs</div>
          <div className="mt-1 text-2xl font-bold text-violet-600">{summary.activeCount}</div>
        </div>
        <div className="card-surface p-4">
          <div className="text-xs text-slate-500">Completed</div>
          <div className="mt-1 text-2xl font-bold text-slate-900">{summary.completedCount}</div>
        </div>
        <div className="card-surface p-4">
          <div className="text-xs text-slate-500">Total Paid Amount</div>
          <div className="mt-1 text-2xl font-bold text-emerald-600">
            {formatINR(summary.totalPaidAmount)}
          </div>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="card-surface flex flex-wrap items-center gap-2.5 p-3.5">
        <div className="relative min-w-[200px] flex-1">
          <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
          <input
            className="input-field !py-1.5 !pl-8 text-xs"
            placeholder="Search seeker, worker, service, city, address..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className="input-field !w-auto !py-1.5 text-xs"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          {['All', 'Pending', 'Accepted', 'In Progress', 'Completed', 'Rejected'].map((s) => (
            <option key={s} value={s}>
              Status: {s}
            </option>
          ))}
        </select>
        <select
          className="input-field !w-auto !py-1.5 text-xs"
          value={paymentFilter}
          onChange={(e) => setPaymentFilter(e.target.value)}
        >
          <option value="All">Payment: All</option>
          <option value="Paid">Paid</option>
          <option value="Pending">Pending</option>
        </select>
      </div>

      {/* Bookings Table */}
      <div className="card-surface overflow-x-auto">
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
              <th className="p-3 font-semibold">ID / Date</th>
              <th className="p-3 font-semibold">Seeker Details</th>
              <th className="p-3 font-semibold">Worker &amp; Service</th>
              <th className="p-3 font-semibold">Address</th>
              <th className="p-3 font-semibold">Status</th>
              <th className="p-3 font-semibold">Payment (Cash/UPI)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-slate-500">
                  Loading bookings...
                </td>
              </tr>
            ) : bookings.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-slate-500">
                  No bookings match the selected filters.
                </td>
              </tr>
            ) : (
              bookings.map((b) => (
                <tr key={b._id} className="hover:bg-slate-50">
                  <td className="whitespace-nowrap p-3 align-top">
                    <div className="font-mono font-semibold text-slate-900">{b.bookingCode}</div>
                    <div className="text-slate-500">
                      {b.date} · {b.time}
                    </div>
                  </td>
                  <td className="p-3 align-top">
                    <div className="font-semibold text-slate-900">{b.seekerName}</div>
                    <div className="text-slate-600">{b.seekerPhone}</div>
                    <div className="text-slate-500">{b.seekerEmail}</div>
                  </td>
                  <td className="p-3 align-top">
                    <div className="font-semibold text-slate-900">{b.workerId?.name || 'Worker'}</div>
                    <div className="font-medium text-emerald-600">{b.service}</div>
                    <div className="text-slate-500">{b.workerId?.phone || ''}</div>
                  </td>
                  <td className="max-w-[220px] p-3 align-top">
                    <div className="text-slate-700">
                      {b.address}, {b.city}
                    </div>
                    <a
                      href={buildGoogleMapsUrl(b.address, b.city)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-0.5 inline-flex items-center gap-1 text-blue-600 hover:underline"
                    >
                      Google Maps <ExternalLink className="h-3 w-3" />
                    </a>
                  </td>
                  <td className="p-3 align-top">
                    <span
                      className={`inline-block rounded-full border px-2 py-0.5 font-medium ${
                        STATUS_BADGE_CLASSES[b.status] || ''
                      }`}
                    >
                      {b.status}
                    </span>
                  </td>
                  <td className="whitespace-nowrap p-3 align-top">
                    <div className="font-bold text-slate-900">
                      {formatINR(b.payment?.amount)} ({b.payment?.method})
                    </div>
                    <div className="mt-1">
                      <span
                        className={`inline-block rounded-full border px-2 py-0.5 text-[11px] font-medium ${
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
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
