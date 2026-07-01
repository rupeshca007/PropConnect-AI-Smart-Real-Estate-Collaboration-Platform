const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Demo users store
const users = [
  { id: 'u1', name: 'Aarav Patel', email: 'demo@propconnect.ai', password: '$2b$10$demo', role: 'buyer', avatar: 'AP' },
  { id: 'b1', name: 'Rajesh Kumar', email: 'broker@propconnect.ai', password: '$2b$10$demo', role: 'broker', avatar: 'RK' },
  { id: 'a1', name: 'Admin User', email: 'admin@propconnect.ai', password: '$2b$10$demo', role: 'admin', avatar: 'AU' },
];

const signToken = (user) => jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET || 'secret', { expiresIn: '7d' });

router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role = 'buyer' } = req.body;
    if (!name || !email || !password) return res.status(400).json({ success: false, message: 'All fields required' });
    const user = { id: Date.now().toString(), name, email, role, avatar: name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() };
    users.push(user);
    const token = signToken(user);
    res.status(201).json({ success: true, token, user: { ...user, password: undefined } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    // Demo: any password works
    const user = users.find(u => u.email === email) || users[0];
    const token = signToken(user);
    res.json({ success: true, token, user: { ...user, password: undefined } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/refresh', (req, res) => {
  const { token } = req.body;
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret', { ignoreExpiration: true });
    const user = users.find(u => u.id === decoded.id) || users[0];
    const newToken = signToken(user);
    res.json({ success: true, token: newToken });
  } catch {
    res.status(401).json({ success: false, message: 'Invalid token' });
  }
});

module.exports = router;
