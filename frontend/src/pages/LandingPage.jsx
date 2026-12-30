import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck, Wrench, UserCheck } from 'lucide-react';
import { ROLE_CONFIG } from '../utils/format';

const PORTAL_ITEMS = [
  { role: 'seeker', icon: UserCheck, canRegister: true },
  { role: 'worker', icon: Wrench, canRegister: true },
  { role: 'admin', icon: ShieldCheck, canRegister: false }
];

export default function LandingPage() {
  return (
    <div className="space-y-8 py-4">
      <section className="card-surface p-6 sm:p-10">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Direct Cash &amp; UPI Payments · Real-Time Booking Alerts
          </span>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            WorkLX — Skilled local professionals on demand
          </h1>
          <p className="mt-3 text-base text-slate-600">
            Book verified electricians, plumbers, AC technicians, and carpenters near you. Choose
            your role portal below — each role has its own dedicated login and protected workspace.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
          {PORTAL_ITEMS.map(({ role, icon: Icon, canRegister }) => {
            const cfg = ROLE_CONFIG[role];
            return (
              <div
                key={role}
                className={`card-surface flex flex-col justify-between border-t-4 p-5 ${cfg.accentBorder}`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className={`rounded-lg p-2 ${cfg.badgeClass}`}>
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="font-mono text-xs text-slate-400">{cfg.loginPath}</span>
                  </div>
                  <h2 className={`mt-4 text-lg font-bold ${cfg.accentText}`}>{cfg.heading}</h2>
                  <p className="mt-1.5 text-sm text-slate-600">{cfg.tagline}</p>
                </div>

                <div className="mt-5 flex flex-col gap-2">
                  <Link to={cfg.loginPath} className={`btn-base text-white ${cfg.accentBg}`}>
                    Sign in as {cfg.label}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  {canRegister ? (
                    <Link
                      to={cfg.registerPath}
                      className="btn-base border border-slate-200 text-xs text-slate-700 hover:bg-slate-50"
                    >
                      Register as {cfg.label}
                    </Link>
                  ) : (
                    <span className="py-1.5 text-center text-xs text-slate-400">
                      No public registration for Admin
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
