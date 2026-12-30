const request = require('supertest');
const createApp = require('../src/app');
const { ALLOWED_TRANSITIONS } = require('../src/controllers/bookingController');

const { app } = createApp();

describe('WorkLX API security, validation, and workflow rules', () => {
  test('GET /api/health reports direct-cash-upi payment mode (no Razorpay)', async () => {
    const res = await request(app).get('/api/health');
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.paymentMode).toBe('direct-cash-upi');
  });

  test('POST /api/auth/register/admin is blocked publicly with 403', async () => {
    const res = await request(app).post('/api/auth/register/admin').send({
      name: 'Fake Admin',
      email: 'fake@worklx.test',
      password: 'password123',
      phone: '9999999999',
      city: 'Chennai'
    });
    expect(res.statusCode).toBe(403);
    expect(res.body.message).toMatch(/admin/i);
  });

  test('POST /api/auth/login/seeker rejects invalid email format', async () => {
    const res = await request(app).post('/api/auth/login/seeker').send({
      email: 'not-an-email',
      password: 'password123'
    });
    expect(res.statusCode).toBe(400);
  });

  test('POST /api/auth/register/worker validates required fields', async () => {
    const res = await request(app).post('/api/auth/register/worker').send({
      name: 'A',
      email: 'bad@worklx.test',
      password: '123',
      phone: '12345',
      city: '',
      service: '',
      hourlyRate: 0
    });
    expect(res.statusCode).toBe(400);
  });

  test('Protected endpoints reject unauthenticated requests with 401', async () => {
    const endpoints = [
      { method: 'get', url: '/api/auth/me' },
      { method: 'get', url: '/api/workers' },
      { method: 'get', url: '/api/bookings/seeker/me' },
      { method: 'get', url: '/api/bookings/worker/me' },
      { method: 'get', url: '/api/bookings/admin/all' },
      { method: 'get', url: '/api/notifications' }
    ];

    for (const ep of endpoints) {
      const res = await request(app)[ep.method](ep.url);
      expect(res.statusCode).toBe(401);
    }
  });

  test('Booking status workflow enforces Pending -> Accepted -> In Progress -> Completed or Rejected', () => {
    expect(ALLOWED_TRANSITIONS.Pending).toEqual(['Accepted', 'Rejected']);
    expect(ALLOWED_TRANSITIONS.Accepted).toEqual(['In Progress']);
    expect(ALLOWED_TRANSITIONS['In Progress']).toEqual(['Completed']);
    expect(ALLOWED_TRANSITIONS.Completed).toEqual([]);
    expect(ALLOWED_TRANSITIONS.Rejected).toEqual([]);
  });

  test('Unknown route returns 404 JSON', async () => {
    const res = await request(app).get('/api/does-not-exist');
    expect(res.statusCode).toBe(404);
  });
});
