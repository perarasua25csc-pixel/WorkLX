import { useState } from 'react';
import { X } from 'lucide-react';
import api from '../api/client';
import { formatINR } from '../utils/format';

export default function BookingModal({ worker, user, onClose, onCreated }) {
  const [form, setForm] = useState({
    seekerName: user?.name || '',
    seekerPhone: user?.phone || '',
    address: '',
    city: user?.city || '',
    date: new Date().toISOString().slice(0, 10),
    time: '10:30',
    hours: 2,
    jobDescription: '',
    paymentMethod: 'UPI'
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const estimatedAmount = Math.max(0, Math.round((Number(form.hours) || 0) * (worker.hourlyRate || 0)));

  function updateField(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!/^[0-9]{10}$/.test(form.seekerPhone.trim())) {
      setError('Please enter a valid 10-digit phone number.');
      return;
    }
    if (form.jobDescription.trim().length < 8) {
      setError('Job description must be at least 8 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post('/bookings', {
        workerId: worker._id,
        ...form,
        hours: Number(form.hours)
      });
      onCreated(res.data.booking);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create booking.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="text-lg font-bold text-slate-900">
              Book {worker.name} ({worker.service})
            </h3>
            <p className="text-xs text-slate-500">
              Rate: {formatINR(worker.hourlyRate)}/hr · Pay directly by Cash or UPI
            </p>
          </div>
          <button onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Full Name *</label>
              <input
                className="input-field"
                required
                value={form.seekerName}
                onChange={(e) => updateField('seekerName', e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Phone (10 digits) *</label>
              <input
                className="input-field"
                required
                pattern="[0-9]{10}"
                value={form.seekerPhone}
                onChange={(e) => updateField('seekerPhone', e.target.value)}
                placeholder="9876543210"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-slate-700">Address *</label>
              <input
                className="input-field"
                required
                value={form.address}
                onChange={(e) => updateField('address', e.target.value)}
                placeholder="House no, Street, Landmark"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">City *</label>
              <input
                className="input-field"
                required
                value={form.city}
                onChange={(e) => updateField('city', e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Date *</label>
              <input
                type="date"
                className="input-field"
                required
                value={form.date}
                onChange={(e) => updateField('date', e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Time *</label>
              <input
                type="time"
                className="input-field"
                required
                value={form.time}
                onChange={(e) => updateField('time', e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Hours *</label>
              <input
                type="number"
                min="1"
                max="24"
                className="input-field"
                required
                value={form.hours}
                onChange={(e) => updateField('hours', e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Job Description *</label>
            <textarea
              rows={3}
              className="input-field"
              required
              minLength={8}
              value={form.jobDescription}
              onChange={(e) => updateField('jobDescription', e.target.value)}
              placeholder="Describe the repair or installation work needed..."
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <div>
              <div className="text-xs font-medium text-slate-600">Direct Payment Method</div>
              <div className="mt-1.5 flex items-center gap-4 text-sm">
                <label className="flex cursor-pointer items-center gap-1.5">
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={form.paymentMethod === 'UPI'}
                    onChange={() => updateField('paymentMethod', 'UPI')}
                  />
                  UPI
                </label>
                <label className="flex cursor-pointer items-center gap-1.5">
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={form.paymentMethod === 'Cash'}
                    onChange={() => updateField('paymentMethod', 'Cash')}
                  />
                  Cash
                </label>
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs text-slate-500">
                Estimated ({formatINR(worker.hourlyRate)} × {Number(form.hours) || 0}h)
              </div>
              <div className="text-xl font-bold text-emerald-600">{formatINR(estimatedAmount)}</div>
            </div>
          </div>

          {error && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="btn-base border border-slate-200 text-slate-700 hover:bg-slate-50">
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="btn-base bg-blue-600 text-white hover:bg-blue-700"
            >
              {submitting ? 'Sending Request...' : 'Confirm Booking'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
