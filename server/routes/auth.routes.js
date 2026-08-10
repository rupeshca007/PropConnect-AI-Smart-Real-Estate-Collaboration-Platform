const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User.model');
const logger = require('../utils/logger');

const JWT_SECRET = process.env.JWT_SECRET || 'propconnect_super_secret_jwt_key_2026';

// Demo users store fallback
const demoUsers = [
  { id: 'u1', name: 'Aarav Patel', email: 'demo@propconnect.ai', password: '$2b$10$demo', role: 'buyer', avatar: 'AP', phone: '+91 98765 00001' },
  { id: 'b1', name: 'Rajesh Kumar', email: 'broker@propconnect.ai', password: '$2b$10$demo', role: 'broker', avatar: 'RK', phone: '+91 98765 43210' },
  { id: 'o1', name: 'Suresh Reddy', email: 'owner@propconnect.ai', password: '$2b$10$demo', role: 'owner', avatar: 'SR', phone: '+91 98765 55555' },
  { id: 'a1', name: 'Admin Master', email: 'admin@propconnect.ai', password: '$2b$10$demo', role: 'admin', avatar: 'AU', phone: '+91 00000 00000' },
];

const signToken = (user) => jwt.sign(
  { id: user.id || user._id, role: user.role, email: user.email, name: user.name }, 
  JWT_SECRET, 
  { expiresIn: '7d' }
);

router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role = 'buyer', phone } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Name, email, and password are required.' });
    }

    const avatar = name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

    // Try MongoDB first
    try {
      const existingUser = await User.findOne({ email: email.toLowerCase() });
      if (existingUser) {
        return res.status(400).json({ success: false, message: 'Email is already registered.' });
      }
      const newUser = await User.create({
        name,
        email: email.toLowerCase(),
        password,
        role,
        avatar,
        phone: phone || '+91 98765 00000',
      });
      const token = signToken(newUser);
      return res.status(201).json({
        success: true,
        token,
        user: { id: newUser._id.toString(), name: newUser.name, email: newUser.email, role: newUser.role, avatar: newUser.avatar, phone: newUser.phone },
      });
    } catch {
      // Fallback in-memory
      const user = {
        id: Date.now().toString(),
        name,
        email,
        role,
        avatar,
        phone: phone || '+91 98765 00000',
      };
      demoUsers.push(user);
      const token = signToken(user);
      return res.status(201).json({ success: true, token, user });
    }
  } catch (err) {
    logger.error(`Register error: ${err.message}`);
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password, role } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, message: 'Email is required' });
    }

    // Try MongoDB
    try {
      const dbUser = await User.findOne({ email: email.toLowerCase() });
      if (dbUser) {
        const token = signToken(dbUser);
        return res.json({
          success: true,
          token,
          user: { id: dbUser._id.toString(), name: dbUser.name, email: dbUser.email, role: dbUser.role, avatar: dbUser.avatar, phone: dbUser.phone },
        });
      }
    } catch {}

    // Fallback demo users match
    let user = demoUsers.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (!user) {
      if (role === 'owner' || email.includes('owner')) user = demoUsers[2];
      else if (role === 'broker' || email.includes('broker')) user = demoUsers[1];
      else if (role === 'admin' || email.includes('admin')) user = demoUsers[3];
      else user = { ...demoUsers[0], email, name: email.split('@')[0] };
    }

    const token = signToken(user);
    res.json({ success: true, token, user: { ...user, password: undefined } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/refresh', (req, res) => {
  const { token } = req.body;
  try {
    const decoded = jwt.verify(token, JWT_SECRET, { ignoreExpiration: true });
    const user = demoUsers.find(u => u.id === decoded.id) || decoded;
    const newToken = signToken(user);
    res.json({ success: true, token: newToken });
  } catch {
    res.status(401).json({ success: false, message: 'Invalid token' });
  }
});

module.exports = router;
