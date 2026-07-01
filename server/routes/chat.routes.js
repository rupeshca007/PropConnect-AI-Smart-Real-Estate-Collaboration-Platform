const router = require('express').Router();

const conversations = [
  { id: 'c1', participants: ['u1', 'b1'], messages: [], lastMessage: '', lastTime: new Date() },
];

router.get('/conversations', (req, res) => {
  res.json({ success: true, data: conversations });
});

router.get('/conversations/:id/messages', (req, res) => {
  const convo = conversations.find(c => c.id === req.params.id);
  if (!convo) return res.status(404).json({ success: false, message: 'Conversation not found' });
  res.json({ success: true, data: convo.messages });
});

router.post('/conversations/:id/messages', (req, res) => {
  const { text, senderId } = req.body;
  const msg = { id: Date.now().toString(), text, senderId, timestamp: new Date(), read: false };
  const convo = conversations.find(c => c.id === req.params.id);
  if (convo) { convo.messages.push(msg); convo.lastMessage = text; convo.lastTime = new Date(); }
  res.status(201).json({ success: true, data: msg });
});

module.exports = router;
