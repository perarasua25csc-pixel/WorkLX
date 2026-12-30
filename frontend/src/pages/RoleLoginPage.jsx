import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ROLE_CONFIG } from '../utils/format';

export default function RoleLoginPage({ role }) {
  const cfg = ROLE_CONFIG[role];
  const { loginByRole } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await loginByRole(role, email.trim(), password);
      navigate(cfg.dashboardPath, { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Sign in failed. Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  }

  const demoEmail =
    role === 'seeker'
      ? 'arun@worklx.test'
      : role === 'worker'
        ? 'karthik@worklx.test'
        : 'admin@worklx.test';

  return (
    <div className="mx-auto max-w-md py-6">
      <div className={`card-surface border-t-4 p-6 sm:p-8 ${cfg.accentBorder}`}>
        <div className="flex items-center justify-between">
          <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${cfg.badgeClass}`}>
            {cfg.label.toUpperCase()} PORTAL
          </span>
          <span className="font-mono text-xs text-slate-400">{cfg.loginPath}</span>
        </div>

        <h1 className={`mt-3 text-2xl font-bold ${cfg.accentText}`}>{cfg.heading}</h1>
        <p className="mt-1 text-sm text-slate-600">{cfg.tagline}</p>

        {role === 'admin' && (
          <div className="mt-4 flex items-start gap-2 rounded-lg border border-violet-200 bg-violet-50 p-3 text-xs text-violet-800">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
            <span>Admin access is restricted. Public registration is disabled for this role.</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Email Address</label>
            <input
              type="email"
              className="input-field"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={demoEmail}
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Password</label>
            <input
              type="password"
              className="input-field"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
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
            {submitting ? 'Signing in...' : `Sign in as ${cfg.label}`}
          </button>
        </form>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4 text-xs text-slate-500">
          <span>
            Demo: <code className="font-mono text-slate-700">{demoEmail}</code> /{' '}
            <code className="font-mono text-slate-700">password123</code>
          </span>
          {role !== 'admin' ? (
            <Link to={cfg.registerPath} className={`font-semibold hover:underline ${cfg.accentText}`}>
              Create {cfg.label} Account
            </Link>
          ) : (
            <Link to="/" className="font-medium text-slate-600 hover:underline">
              Back to Home
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
