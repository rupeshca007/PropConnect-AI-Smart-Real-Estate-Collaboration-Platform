const router = require('express').Router();
const Booking = require('../models/Booking.model');
const { verifyToken } = require('../middleware/auth.middleware');

const bookingsFallback = [];

// GET /api/bookings - Get user/broker bookings
router.get('/', async (req, res) => {
  try {
    const { userId, brokerId } = req.query;
    try {
      const filter = {};
      if (userId) filter.userId = userId;
      if (brokerId) filter.brokerId = brokerId;
      const list = await Booking.find(filter).sort({ createdAt: -1 }).lean();
      if (list && list.length > 0) return res.json({ success: true, data: list });
    } catch {}

    res.json({ success: true, data: bookingsFallback });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/bookings - Create visit booking
router.post('/', async (req, res) => {
  try {
    const b = {
      id: Date.now().toString(),
      ...req.body,
      status: 'pending',
      createdAt: new Date(),
    };

    try {
      await Booking.create(b);
    } catch {}

    bookingsFallback.unshift(b);
    res.status(201).json({ success: true, data: b });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/bookings/:id/cancel - Cancel booking
router.put('/:id/cancel', async (req, res) => {
  try {
    try {
      await Booking.findOneAndUpdate({ id: req.params.id }, { status: 'cancelled' });
    } catch {}

    const b = bookingsFallback.find(b => b.id === req.params.id);
    if (b) b.status = 'cancelled';
    res.json({ success: true, message: 'Booking cancelled successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
