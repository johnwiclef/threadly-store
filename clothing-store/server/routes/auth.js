const router = require('express').Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

const pack = (u) => ({
  _id: u._id, name: u.name, email: u.email, role: u.role,
  token: jwt.sign({ id: u._id }, process.env.JWT_SECRET, { expiresIn: '7d' }),
});

router.post('/register', async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password || password.length < 6)
    return res.status(400).json({ message: 'Name, email and a 6+ character password are required' });
  if (await User.findOne({ email: email.toLowerCase() }))
    return res.status(400).json({ message: 'Email already registered' });
  res.status(201).json(pack(await User.create({ name, email, password })));
});

router.post('/login', async (req, res) => {
  const user = await User.findOne({ email: (req.body.email || '').toLowerCase() });
  if (!user || !(await user.matches(req.body.password || '')))
    return res.status(401).json({ message: 'Invalid email or password' });
  res.json(pack(user));
});

router.get('/me', protect, (req, res) => res.json(req.user));

module.exports = router;
