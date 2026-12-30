import { useState } from 'react';
import { X } from 'lucide-react';
import api from '../api/client';
import { formatINR } from '../utils/format';

export default function PaymentModal({ booking, onClose, onUpdated }) {
  const [amount, setAmount] = useState(booking.payment?.amount || booking.payment?.estimatedAmount || 0);
  const [method, setMethod] = useState(booking.payment?.method || 'UPI');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (Number(amount) <= 0) {
      setError('Final amount must be greater than zero.');
      return;
    }
    setSaving(true);
    try {
      const res = await api.patch(`/bookings/${booking._id}/payment`, {
        amount: Number(amount),
        method,
        status: 'Paid'
      });
      onUpdated(res.data.booking);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update payment.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900">Record Direct Payment</h3>
            <p className="text-xs text-slate-500">
              {booking.bookingCode} · Est: {formatINR(booking.payment?.estimatedAmount)}
            </p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Final Amount (₹) *</label>
            <input
              type="number"
              min="1"
              required
              className="input-field"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Payment Method *</label>
            <select
              className="input-field"
              value={method}
              onChange={(e) => setMethod(e.target.value)}
            >
              <option value="UPI">UPI</option>
              <option value="Cash">Cash</option>
            </select>
          </div>

          {error && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
              {error}
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="btn-base border border-slate-200 text-slate-700">
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="btn-base bg-emerald-600 text-white hover:bg-emerald-700"
            >
              {saving ? 'Saving...' : 'Mark Paid'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
