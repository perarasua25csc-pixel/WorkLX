require('dotenv').config();
const http = require('http');
const connectDB = require('./config/db');
const createApp = require('./app');
const initSocket = require('./socket');

const PORT = process.env.PORT || 5000;

async function startServer() {
  await connectDB(process.env.MONGO_URI);
  console.log('MongoDB connected successfully.');

  const { app, allowedOrigins } = createApp();
  const server = http.createServer(app);
  const io = initSocket(server, allowedOrigins);
  app.set('io', io);

  server.listen(PORT, () => {
    console.log(`WorkLX backend listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start WorkLX backend:', err.message);
  process.exit(1);
});
