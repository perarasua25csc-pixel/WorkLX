import { useState } from 'react';
import { Star, X } from 'lucide-react';
import api from '../api/client';

export default function ReviewModal({ booking, onClose, onSubmitted }) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const res = await api.post(`/bookings/${booking._id}/review`, { rating, comment });
      onSubmitted(res.data.booking);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not submit review.');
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
            <h3 className="text-base font-bold text-slate-900">Rate &amp; Review</h3>
            <p className="text-xs text-slate-500">
              {booking.bookingCode} · {booking.workerId?.name || booking.service}
            </p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700">Your Rating</label>
            <div className="flex gap-1.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className="p-1"
                  aria-label={`${star} star`}
                >
                  <Star
                    className={`h-6 w-6 ${
                      star <= rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Review Comment</label>
            <textarea
              rows={3}
              className="input-field"
              required
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share feedback about quality and punctuality..."
            />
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
              {saving ? 'Submitting...' : 'Submit Review'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
