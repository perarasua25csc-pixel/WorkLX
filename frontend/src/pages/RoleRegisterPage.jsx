import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ROLE_CONFIG } from '../utils/format';

const SERVICES = ['Electrician', 'Plumber', 'AC Technician', 'Carpenter', 'Painter', 'Cleaner'];

export default function RoleRegisterPage({ role }) {
  const cfg = ROLE_CONFIG[role];
  const { registerByRole } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    city: '',
    service: 'Electrician',
    hourlyRate: 450,
    experience: '2 yrs',
    bio: ''
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function updateField(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await registerByRole(role, {
        ...form,
        hourlyRate: Number(form.hourlyRate)
      });
      navigate(cfg.dashboardPath, { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-md py-6">
      <div className={`card-surface border-t-4 p-6 sm:p-8 ${cfg.accentBorder}`}>
        <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${cfg.badgeClass}`}>
          {cfg.label.toUpperCase()} REGISTRATION
        </span>
        <h1 className={`mt-3 text-2xl font-bold ${cfg.accentText}`}>{cfg.registerHeading}</h1>
        <p className="mt-1 text-sm text-slate-600">{cfg.tagline}</p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Full Name *</label>
            <input
              className="input-field"
              required
              value={form.name}
              onChange={(e) => updateField('name', e.target.value)}
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Email *</label>
            <input
              type="email"
              className="input-field"
              required
              value={form.email}
              onChange={(e) => updateField('email', e.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Phone (10 digits) *</label>
              <input
                className="input-field"
                required
                pattern="[0-9]{10}"
                value={form.phone}
                onChange={(e) => updateField('phone', e.target.value)}
                placeholder="9876543210"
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

          {role === 'worker' && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">Service *</label>
                  <select
                    className="input-field"
                    value={form.service}
                    onChange={(e) => updateField('service', e.target.value)}
                  >
                    {SERVICES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">Hourly Rate (₹) *</label>
                  <input
                    type="number"
                    min="50"
                    className="input-field"
                    required
                    value={form.hourlyRate}
                    onChange={(e) => updateField('hourlyRate', e.target.value)}
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">Experience</label>
                <input
                  className="input-field"
                  value={form.experience}
                  onChange={(e) => updateField('experience', e.target.value)}
                  placeholder="e.g. 5 yrs"
                />
              </div>
            </>
          )}

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Password *</label>
            <input
              type="password"
              minLength={6}
              className="input-field"
              required
              value={form.password}
              onChange={(e) => updateField('password', e.target.value)}
              placeholder="Minimum 6 characters"
            />
          </div>

          {error && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className={`btn-base w-full py-2.5 text-white ${cfg.accentBg}`}
          >
            {submitting ? 'Creating Account...' : `Register as ${cfg.label}`}
          </button>
        </form>

        <div className="mt-4 text-center text-xs text-slate-500">
          Already have an account?{' '}
          <Link to={cfg.loginPath} className={`font-semibold hover:underline ${cfg.accentText}`}>
            Sign in here
          </Link>
        </div>
      </div>
    </div>
  );
}
