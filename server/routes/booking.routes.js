const router = require('express').Router();
const bookings = [];
router.get('/', (req, res) => res.json({ success: true, data: bookings }));
router.post('/', (req, res) => { const b = { id: Date.now().toString(), ...req.body, status: 'pending', createdAt: new Date() }; bookings.push(b); res.status(201).json({ success: true, data: b }); });
router.put('/:id/cancel', (req, res) => { const b = bookings.find(b => b.id === req.params.id); if (b) b.status = 'cancelled'; res.json({ success: true }); });
module.exports = router;
