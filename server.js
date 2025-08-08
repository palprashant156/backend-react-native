const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const app = express();
const PORT = 3002; // hard-coded
const MONGODB_URI = 'mongodb://localhost:27017/reactnative'; // hard-coded

app.use(cors());
app.use(express.json());

// Connect to Mongo
mongoose
  .connect(MONGODB_URI)
  .then(() => console.log('Mongo connected'))
  .catch((err) => console.error('Mongo connection error:', err));

// Model
const Reservation = mongoose.model(
  'Reservation',
  new mongoose.Schema(
    {
      name: { type: String, required: true },
      regNo: { type: String, required: true },
      seatNo: { type: Number, required: true },
    },
    { timestamps: true }
  )
);

// Routes
app.get('/', (_req, res) => res.send('DailyFuel backend running'));

app.get('/api/health', (_req, res) => res.json({ ok: true }));

app.post('/api/login', (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) return res.status(400).json({ ok: false, error: 'Missing credentials' });
  return res.json({ ok: true, token: 'demo-token', user: { username } });
});

app.post('/api/reservations', async (req, res) => {
  try {
    const { name, regNo, seatNo } = req.body || {};
    if (!name || !regNo || typeof seatNo !== 'number') {
      return res.status(400).json({ ok: false, error: 'Missing fields' });
    }
    const saved = await Reservation.create({ name, regNo, seatNo });
    res.json({ ok: true, reservation: saved });
  } catch (e) {
    res.status(500).json({ ok: false, error: e.message });
  }
});

app.get('/api/reservations', async (_req, res) => {
  try {
    const list = await Reservation.find().sort({ createdAt: -1 }).limit(50);
    res.json({ ok: true, reservations: list });
  } catch (e) {
    res.status(500).json({ ok: false, error: e.message });
  }
});

app.listen(PORT, () => {
  console.log(`API listening on http://localhost:${PORT}`);
  console.log('Backend is successfully connected (API started)');
});
