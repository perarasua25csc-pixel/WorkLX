import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck, Wrench, UserCheck } from 'lucide-react';
import { ROLE_CONFIG } from '../utils/format';

const PORTAL_ITEMS = [
  { role: 'seeker', icon: UserCheck, canRegister: true },
  { role: 'worker', icon: Wrench, canRegister: true },
  { role: 'admin', icon: ShieldCheck, canRegister: false }
];

const FEATURED_SERVICES = [
  {
    title: 'Electrician',
    desc: 'MCB boards, wiring, lighting & inverter setup',
    image: '/images/service-electrician.jpg',
    rate: 'From ₹450/hr'
  },
  {
    title: 'Plumber',
    desc: 'Leak repairs, sink faucets & bathroom fittings',
    image: '/images/service-plumber.jpg',
    rate: 'From ₹400/hr'
  },
  {
    title: 'AC Technician',
    desc: 'Split AC servicing, foam wash & cooling checks',
    image: '/images/service-ac.jpg',
    rate: 'From ₹600/hr'
  },
  {
    title: 'Carpenter',
    desc: 'Wall shelves, hinges, doors & furniture repairs',
    image: '/images/service-carpenter.jpg',
    rate: 'From ₹500/hr'
  }
];

export default function LandingPage() {
  return (
    <div className="space-y-8 py-4">
      <section className="card-surface overflow-hidden">
        <div className="grid grid-cols-1 items-center lg:grid-cols-12">
          <div className="p-6 sm:p-10 lg:col-span-7">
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
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/login/seeker" className="btn-base bg-blue-600 text-white hover:bg-blue-700">
                Book a Service
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/register/worker"
                className="btn-base border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
              >
                Join as a Worker
              </Link>
            </div>
          </div>
          <div className="h-64 w-full lg:col-span-5 lg:h-full">
            <img
              src="/images/hero-banner.jpg"
              alt="Skilled WorkLX technician ready for home service"
              className="h-full w-full object-cover object-center"
            />
          </div>
        </div>
      </section>

      {/* Role Portals */}
      <section className="space-y-3">
        <h2 className="text-lg font-bold text-slate-900">Choose Your Login Portal</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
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
                  <h3 className={`mt-4 text-lg font-bold ${cfg.accentText}`}>{cfg.heading}</h3>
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

      {/* Popular Services Gallery */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">Popular Home Services</h2>
          <Link to="/login/seeker" className="text-xs font-semibold text-blue-600 hover:underline">
            Browse all workers →
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURED_SERVICES.map((svc) => (
            <Link
              key={svc.title}
              to="/login/seeker"
              className="card-surface group overflow-hidden transition hover:shadow-md"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100">
                <img
                  src={svc.image}
                  alt={`${svc.title} service`}
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                />
              </div>
              <div className="p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-semibold text-slate-900">{svc.title}</h3>
                  <span className="text-xs font-semibold text-emerald-600">{svc.rate}</span>
                </div>
                <p className="mt-1 text-xs text-slate-600">{svc.desc}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
