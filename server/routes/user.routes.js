const router = require('express').Router();
router.get('/profile', (req, res) => res.json({ success: true, data: { id: 'u1', name: 'Demo User', email: 'demo@propconnect.ai', role: 'buyer' } }));
router.put('/profile', (req, res) => res.json({ success: true, data: { ...req.body, updatedAt: new Date() } }));
module.exports = router;
