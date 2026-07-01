const router = require('express').Router();
const notifs = [{ id: 'n1', type: 'message', title: 'New message from Rajesh Kumar', read: false, createdAt: new Date() }];
router.get('/', (req, res) => res.json({ success: true, data: notifs }));
router.put('/read-all', (req, res) => { notifs.forEach(n => n.read = true); res.json({ success: true }); });
module.exports = router;
