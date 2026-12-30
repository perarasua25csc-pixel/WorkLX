# WorkLX — On-Demand Skilled Worker Marketplace

WorkLX connects **Seekers**, **Workers**, and **Admins** through separate role-enforced portals, real-time Socket.io booking notifications, live GPS tracking, direct **Cash / UPI** payment records, and post-completion ratings & reviews.

## Key Features

1. **Separate Role Login & Strict Access Control**
   - `/login/seeker` (Blue) — Seeker login + `/register/seeker`
   - `/login/worker` (Emerald) — Worker login + `/register/worker`
   - `/login/admin` (Violet) — Admin login only (**no public registration**; `POST /api/auth/register/admin` returns `403`)
   - Backend enforces role matching on login and JWT role authorization on every API route.

2. **Seeker Booking Flow**
   - Browse workers by skill, name, or city with hourly rate, rating, and availability.
   - Booking form validates name, 10-digit phone, address, city, date, time, hours, and job description.
   - Automatic estimate calculated as `hourlyRate × hours`.
   - Status workflow enforced server-side: `Pending → Accepted → In Progress → Completed` (or `Pending → Rejected`).

3. **Real-Time Worker Notifications (Socket.io + MongoDB)**
   - Only the booked worker receives the real-time `booking:new` Socket.io alert with a popup, Web Audio chime, and unread badge.
   - Shows seeker name, service, address, date, and time with **Accept** and **Reject** buttons.
   - Notifications are persisted in MongoDB so offline workers see them on next login.
   - Seekers are notified in real time when bookings are accepted, rejected, updated, or marked Paid.

4. **Worker Dashboard**
   - **My Bookings** shows only that worker's bookings with seeker name, phone, email, address, job description, schedule, status, and payment details.
   - **Open in Google Maps** button for every booking address.
   - Live GPS tracking updates during active jobs.

5. **Admin Dashboard**
   - View every booking with seeker details, worker details, service, address, date, status, and payment details.
   - Real-time Socket.io updates, search bar, status filter, payment filter (`All`, `Paid`, `Pending`), and **Total Paid Amount** KPI.

6. **Direct Payments & Reviews (No Razorpay / No Mock Payment Mode)**
   - Direct payment via **Cash** or **UPI** only.
   - Stores `estimatedAmount`, final `amount`, `method`, `status` (`Pending` or `Paid`), and `paidDate`.
   - Workers can enter the final amount and mark a booking **Paid**.
   - Seekers can submit ratings (1–5) and reviews after a booking is **Completed**.

---

## Project Structure

```
WorkLX/
├── backend/          # Node.js, Express, MongoDB/Mongoose, JWT, Socket.io, Jest/Supertest
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── socket/
│   │   ├── app.js
│   │   ├── seed.js
│   │   └── server.js
│   └── tests/api.test.js
└── frontend/         # React 18, Vite, Tailwind CSS, React Router, Axios, Socket.io-client
    ├── src/
    │   ├── api/
    │   ├── components/
    │   ├── context/
    │   ├── pages/
    │   └── utils/
    └── vercel.json
```

---

## Demo Seed Accounts

All demo accounts share password: `password123`

| Role | Email | Portal |
| --- | --- | --- |
| Seeker | `arun@worklx.test` | `/login/seeker` |
| Seeker | `priya@worklx.test` | `/login/seeker` |
| Worker | `karthik@worklx.test` (Electrician, ₹450/hr) | `/login/worker` |
| Worker | `meena@worklx.test` (Plumber, ₹400/hr) | `/login/worker` |
| Worker | `suresh@worklx.test` (AC Technician, ₹600/hr) | `/login/worker` |
| Worker | `divya@worklx.test` (Carpenter, ₹500/hr) | `/login/worker` |
| Admin | `admin@worklx.test` | `/login/admin` |

---

## Running Locally

### 1. Backend
```bash
cd backend
cp .env.example .env
# Update MONGO_URI and JWT_SECRET in .env
npm install
npm run seed
npm run dev
```

### 2. Frontend
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Open `http://localhost:5173`.

### 3. Tests
```bash
cd backend
npm test
```

---

## Deployment

### Frontend → Vercel
1. Import this GitHub repository in **Vercel**.
2. Set **Root Directory** to `frontend`.
3. Add Environment Variables:
   - `VITE_API_URL=https://<your-backend-host>/api`
   - `VITE_SOCKET_URL=https://<your-backend-host>`
4. Deploy (`frontend/vercel.json` handles React Router SPA rewrites automatically).

### Backend → Render / Railway / Fly.io (Persistent Node + Socket.io)
Because Socket.io requires persistent WebSocket connections, deploy `backend/` to a persistent Node host (using `backend/Dockerfile` or `npm start`) with these environment variables:
- `PORT=5000`
- `MONGO_URI=<your MongoDB Atlas connection string>`
- `JWT_SECRET=<strong random secret>`
- `CLIENT_URL=https://<your-vercel-domain>.vercel.app`
