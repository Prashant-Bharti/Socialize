const router  = require('express').Router();
const jwt     = require('jsonwebtoken');
const User    = require('../models/User');
const protect = require('../middleware/auth');

// Helper: sign a JWT token
function signToken(id) {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });
}

// ── POST /api/auth/register ──────────────────────────────────
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, city, work, interest, bio } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Name, email and password are required.' });
    }

    const exists = await User.findOne({ email });
    if (exists) {
      return res.status(400).json({ success: false, message: 'Email already registered.' });
    }

    const user = await User.create({
      name, email, password, city, work,
      interest: Array.isArray(interest) ? interest : (interest ? [interest] : []),
      bio
    });

    const token = signToken(user._id);
    res.status(201).json({ success: true, token, user: user.toSafeObject() });

  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ success: false, message: 'Server error during registration.' });
  }
});

// ── POST /api/auth/login ─────────────────────────────────────
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password required.' });
    }

    const user = await User.findOne({ email });
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const token = signToken(user._id);
    res.json({ success: true, token, user: user.toSafeObject() });

  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ success: false, message: 'Server error during login.' });
  }
});

// ── GET /api/auth/me (protected) ─────────────────────────────
router.get('/me', protect, async (req, res) => {
  res.json({ success: true, user: req.user.toSafeObject() });
});

// ── PUT /api/auth/profile (protected) ───────────────────────
router.put('/profile', protect, async (req, res) => {
  try {
    const { name, city, work, interest, bio, lat, lng } = req.body;

    const updates = { name, city, work, bio };
    if (lat  !== undefined) updates.lat = lat;
    if (lng  !== undefined) updates.lng = lng;
    if (interest !== undefined) {
      updates.interest = Array.isArray(interest) ? interest : [interest];
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updates },
      { new: true, runValidators: true }
    ).select('-password');

    res.json({ success: true, user: user.toSafeObject() });

  } catch (err) {
    console.error('Profile update error:', err);
    res.status(500).json({ success: false, message: 'Could not update profile.' });
  }
});

module.exports = router;
