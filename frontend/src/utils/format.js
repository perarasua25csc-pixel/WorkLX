export function formatINR(value) {
  return `₹${Number(value || 0).toLocaleString('en-IN')}`;
}

export function formatDate(value) {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
}

export function buildGoogleMapsUrl(address, city) {
  const query = [address, city].filter(Boolean).join(', ');
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

export const SERVICE_IMAGES = {
  electrician: '/images/service-electrician.jpg',
  plumber: '/images/service-plumber.jpg',
  'ac technician': '/images/service-ac.jpg',
  carpenter: '/images/service-carpenter.jpg'
};

export function getServiceImage(service) {
  const key = String(service || '').trim().toLowerCase();
  return SERVICE_IMAGES[key] || '/images/hero-banner.jpg';
}

export const STATUS_BADGE_CLASSES = {
  Pending: 'bg-amber-100 text-amber-800 border-amber-200',
  Accepted: 'bg-blue-100 text-blue-800 border-blue-200',
  'In Progress': 'bg-violet-100 text-violet-800 border-violet-200',
  Completed: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  Rejected: 'bg-rose-100 text-rose-800 border-rose-200'
};

export const PAYMENT_BADGE_CLASSES = {
  Paid: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  Pending: 'bg-amber-100 text-amber-800 border-amber-200'
};

export const ROLE_CONFIG = {
  seeker: {
    label: 'Seeker',
    heading: 'Seeker Login',
    registerHeading: 'Create Seeker Account',
    tagline: 'Book trusted electricians, plumbers, AC technicians, and more.',
    dashboardPath: '/seeker',
    loginPath: '/login/seeker',
    registerPath: '/register/seeker',
    accentBg: 'bg-blue-600 hover:bg-blue-700',
    accentText: 'text-blue-600',
    accentBorder: 'border-t-blue-600',
    badgeClass: 'bg-blue-100 text-blue-700'
  },
  worker: {
    label: 'Worker',
    heading: 'Worker Login',
    registerHeading: 'Register as a Skilled Worker',
    tagline: 'Receive instant booking alerts, navigate with Google Maps, and manage direct payments.',
    dashboardPath: '/worker',
    loginPath: '/login/worker',
    registerPath: '/register/worker',
    accentBg: 'bg-emerald-600 hover:bg-emerald-700',
    accentText: 'text-emerald-600',
    accentBorder: 'border-t-emerald-600',
    badgeClass: 'bg-emerald-100 text-emerald-700'
  },
  admin: {
    label: 'Admin',
    heading: 'Admin Console Login',
    tagline: 'Monitor every booking, seeker, worker, and direct Cash/UPI payment in real time.',
    dashboardPath: '/admin',
    loginPath: '/login/admin',
    accentBg: 'bg-violet-600 hover:bg-violet-700',
    accentText: 'text-violet-600',
    accentBorder: 'border-t-violet-600',
    badgeClass: 'bg-violet-100 text-violet-700'
  }
};
