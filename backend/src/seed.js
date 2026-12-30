require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');
const Booking = require('./models/Booking');
const Notification = require('./models/Notification');

async function seed() {
  await connectDB(process.env.MONGO_URI);
  console.log('Connected to MongoDB for seeding...');

  await Promise.all([
    Notification.deleteMany({}),
    Booking.deleteMany({}),
    User.deleteMany({})
  ]);

  const [seeker1, seeker2] = await User.create([
    {
      name: 'Arun Kumar',
      email: 'arun@worklx.test',
      password: 'password123',
      phone: '9876543210',
      city: 'Erode',
      role: 'seeker'
    },
    {
      name: 'Priya Nair',
      email: 'priya@worklx.test',
      password: 'password123',
      phone: '9876501234',
      city: 'Coimbatore',
      role: 'seeker'
    }
  ]);

  const [worker1, worker2, worker3, worker4] = await User.create([
    {
      name: 'Karthik Raj',
      email: 'karthik@worklx.test',
      password: 'password123',
      phone: '9123456780',
      city: 'Erode',
      role: 'worker',
      service: 'Electrician',
      hourlyRate: 450,
      experience: '6 yrs',
      availability: 'Available',
      bio: 'Licensed electrician specializing in home wiring, MCB boards, inverter setup, and LED lighting.',
      rating: 5.0,
      reviewsCount: 1
    },
    {
      name: 'Meena Devi',
      email: 'meena@worklx.test',
      password: 'password123',
      phone: '9234567890',
      city: 'Coimbatore',
      role: 'worker',
      service: 'Plumber',
      hourlyRate: 400,
      experience: '5 yrs',
      availability: 'Available',
      bio: 'Fast leak repairs, bathroom fittings, motor installations, and kitchen sink plumbing.',
      rating: 4.9,
      reviewsCount: 0
    },
    {
      name: 'Suresh Babu',
      email: 'suresh@worklx.test',
      password: 'password123',
      phone: '9345678901',
      city: 'Erode',
      role: 'worker',
      service: 'AC Technician',
      hourlyRate: 600,
      experience: '8 yrs',
      availability: 'Available',
      bio: 'Split & window AC servicing, foam wash, gas refilling, and cooling diagnostics.',
      rating: 5.0,
      reviewsCount: 1
    },
    {
      name: 'Divya Shankar',
      email: 'divya@worklx.test',
      password: 'password123',
      phone: '9456789012',
      city: 'Salem',
      role: 'worker',
      service: 'Carpenter',
      hourlyRate: 500,
      experience: '4 yrs',
      availability: 'Busy',
      bio: 'Modular furniture repairs, door locks, wardrobe hinges, and custom shelving.',
      rating: 4.7,
      reviewsCount: 0
    }
  ]);

  await User.create({
    name: 'WorkLX Admin',
    email: 'admin@worklx.test',
    password: 'password123',
    phone: '9000000001',
    city: 'Chennai',
    role: 'admin'
  });

  const [b1] = await Booking.create([
    {
      bookingCode: 'BK-1001',
      seekerId: seeker1._id,
      workerId: worker1._id,
      seekerName: seeker1.name,
      seekerPhone: seeker1.phone,
      seekerEmail: seeker1.email,
      address: '42 Perundurai Road, Near Collectorate',
      city: 'Erode',
      date: '2026-12-30',
      time: '10:30',
      hours: 2,
      jobDescription: 'Fix tripping MCB switch and install two LED ceiling lights.',
      service: 'Electrician',
      status: 'Pending',
      payment: {
        method: 'UPI',
        estimatedAmount: 900,
        amount: 900,
        status: 'Pending',
        paidDate: null
      }
    },
    {
      bookingCode: 'BK-1002',
      seekerId: seeker2._id,
      workerId: worker2._id,
      seekerName: seeker2.name,
      seekerPhone: seeker2.phone,
      seekerEmail: seeker2.email,
      address: '18 Race Course Road, Gopalapuram',
      city: 'Coimbatore',
      date: '2026-12-30',
      time: '14:00',
      hours: 3,
      jobDescription: 'Repair kitchen sink leakage and replace bathroom angle valve.',
      service: 'Plumber',
      status: 'In Progress',
      payment: {
        method: 'Cash',
        estimatedAmount: 1200,
        amount: 1200,
        status: 'Pending',
        paidDate: null
      },
      liveTracking: {
        active: true,
        lat: 11.0018,
        lng: 76.9629,
        eta: 'On site',
        updatedAt: new Date()
      }
    },
    {
      bookingCode: 'BK-1003',
      seekerId: seeker1._id,
      workerId: worker3._id,
      seekerName: seeker1.name,
      seekerPhone: seeker1.phone,
      seekerEmail: seeker1.email,
      address: '42 Perundurai Road, Near Collectorate',
      city: 'Erode',
      date: '2026-12-27',
      time: '11:00',
      hours: 2,
      jobDescription: 'Split AC foam wash servicing and cooling check.',
      service: 'AC Technician',
      status: 'Completed',
      payment: {
        method: 'UPI',
        estimatedAmount: 1200,
        amount: 1350,
        status: 'Paid',
        paidDate: new Date('2026-12-27T13:15:00Z')
      },
      review: {
        rating: 5,
        comment: 'Very punctual and cleaned up neatly after AC servicing.',
        createdAt: new Date('2026-12-27T15:00:00Z')
      }
    },
    {
      bookingCode: 'BK-1004',
      seekerId: seeker2._id,
      workerId: worker1._id,
      seekerName: seeker2.name,
      seekerPhone: seeker2.phone,
      seekerEmail: seeker2.email,
      address: '104 Avinashi Road, Peelamedu',
      city: 'Coimbatore',
      date: '2026-12-25',
      time: '16:00',
      hours: 2,
      jobDescription: 'Install inverter socket and verify earthing connection.',
      service: 'Electrician',
      status: 'Completed',
      payment: {
        method: 'Cash',
        estimatedAmount: 900,
        amount: 900,
        status: 'Paid',
        paidDate: new Date('2026-12-25T18:10:00Z')
      },
      review: {
        rating: 5,
        comment: 'Quick diagnosis and neat wiring work!',
        createdAt: new Date('2026-12-25T19:00:00Z')
      }
    }
  ]);

  await Notification.create({
    recipientId: worker1._id,
    bookingId: b1._id,
    type: 'booking_new',
    title: 'New Electrician Booking Request',
    message: `${seeker1.name} requested Electrician on 2026-12-30 at 10:30`,
    meta: {
      bookingCode: b1.bookingCode,
      seekerName: seeker1.name,
      workerName: worker1.name,
      service: 'Electrician',
      address: '42 Perundurai Road, Near Collectorate, Erode',
      date: '2026-12-30',
      time: '10:30',
      status: 'Pending'
    },
    read: false
  });

  console.log('Seed completed cleanly (direct Cash/UPI payments only).');
  console.log('Demo accounts (password: password123):');
  console.log('  Seeker : arun@worklx.test, priya@worklx.test');
  console.log('  Worker : karthik@worklx.test, meena@worklx.test, suresh@worklx.test, divya@worklx.test');
  console.log('  Admin  : admin@worklx.test');

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
