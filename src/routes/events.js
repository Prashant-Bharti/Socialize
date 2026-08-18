const router  = require('express').Router();
const Event   = require('../models/Event');
const protect = require('../middleware/auth');
const { getRecommendations } = require('../utils/recommender');

// ── GET /api/events/recommendations (protected) ──────────────
// AI-powered personalised events for the logged-in user
router.get('/recommendations', protect, async (req, res) => {
  try {
    const events = await Event.find({ isActive: true });
    const scored = getRecommendations(req.user, events);
    res.json({ success: true, events: scored });
  } catch (err) {
    console.error('Recommendations error:', err);
    res.status(500).json({ success: false, message: 'Could not compute recommendations.' });
  }
});

// ── GET /api/events/nearby?lat=&lng=&radius= ─────────────────
// Events within `radius` km (default 50)
router.get('/nearby', async (req, res) => {
  try {
    const { lat, lng, radius = 50 } = req.query;
    if (!lat || !lng) {
      return res.status(400).json({ success: false, message: 'lat and lng are required.' });
    }

    const userLat = parseFloat(lat);
    const userLng = parseFloat(lng);
    const R       = parseFloat(radius);

    const events = await Event.find({ isActive: true, datetime: { $gte: new Date() } });

    function haversine(lat2, lon2) {
      const dL  = (lat2 - userLat) * Math.PI / 180;
      const dO  = (lon2 - userLng) * Math.PI / 180;
      const a   = Math.sin(dL/2)**2 +
                  Math.cos(userLat*Math.PI/180)*Math.cos(lat2*Math.PI/180)*Math.sin(dO/2)**2;
      return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    }

    const nearby = events
      .map(ev => ({ ...ev.toObject(), _distanceKm: +haversine(ev.lat, ev.lng).toFixed(1) }))
      .filter(ev => ev._distanceKm <= R && ev.lat != null)
      .sort((a, b) => a._distanceKm - b._distanceKm);

    res.json({ success: true, events: nearby });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// ── GET /api/events ──────────────────────────────────────────
// All events with optional filters
router.get('/', async (req, res) => {
  try {
    const { search, category, price, page = 1, limit = 20 } = req.query;
    const filter = { isActive: true };

    if (category && category !== 'all') filter.category = category;
    if (price === 'free')               filter.price = 'Free';
    if (price === 'paid')               filter.price = { $ne: 'Free' };
    if (search) {
      filter.$or = [
        { name:        { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { location:    { $regex: search, $options: 'i' } },
        { org:         { $regex: search, $options: 'i' } },
      ];
    }

    const total  = await Event.countDocuments(filter);
    const events = await Event.find(filter)
      .sort({ datetime: 1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    res.json({ success: true, events, total, page: parseInt(page) });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// ── GET /api/events/:id ──────────────────────────────────────
router.get('/:id', async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ success: false, message: 'Event not found.' });
    // Increment views
    await Event.findByIdAndUpdate(req.params.id, { $inc: { views: 1 } });
    res.json({ success: true, event });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// ── POST /api/events (protected) ────────────────────────────
router.post('/', protect, async (req, res) => {
  try {
    const { name, org, description, category, tags, targetAudience,
            location, lat, lng, datetime, price, img, foodAvailable, maxAttendees } = req.body;

    if (!name || !org || !description || !category || !location || !datetime) {
      return res.status(400).json({ success: false, message: 'Required fields missing.' });
    }

    // Smart default image based on category
    const defaultImages = {
      Music:    'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=600&auto=format&fit=crop&q=60',
      Workshop: 'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=600&auto=format&fit=crop&q=60',
      Sports:   'https://images.unsplash.com/photo-1517649763962-0c623066013b?w=600&auto=format&fit=crop&q=60',
      Art:      'https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=600&auto=format&fit=crop&q=60',
      Business: 'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?w=600&auto=format&fit=crop&q=60',
      Festival: 'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=600&auto=format&fit=crop&q=60',
      default:  'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=600&auto=format&fit=crop&q=60',
    };

    const event = await Event.create({
      name, org, description, category,
      tags: Array.isArray(tags) ? tags : (tags ? tags.split(',').map(t=>t.trim()) : []),
      targetAudience: targetAudience || 'Everyone',
      location,
      lat: lat ? parseFloat(lat) : null,
      lng: lng ? parseFloat(lng) : null,
      datetime: new Date(datetime),
      price:    price || 'Free',
      img:      img   || defaultImages[category] || defaultImages.default,
      foodAvailable: !!foodAvailable,
      maxAttendees:  parseInt(maxAttendees) || 0,
      creatorId:    req.user._id,
      creatorEmail: req.user.email,
      creatorName:  req.user.name,
    });

    res.status(201).json({ success: true, message: 'Event created!', event });
  } catch (err) {
    console.error('Create event error:', err);
    res.status(500).json({ success: false, message: 'Could not create event.' });
  }
});

// ── PUT /api/events/:id (protected — own events only) ────────
router.put('/:id', protect, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ success: false, message: 'Event not found.' });
    if (String(event.creatorId) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: 'Not your event.' });
    }

    const allowed = ['name','org','description','category','tags','targetAudience',
                     'location','lat','lng','datetime','price','img','foodAvailable','maxAttendees','isActive'];
    const updates = {};
    allowed.forEach(k => { if (req.body[k] !== undefined) updates[k] = req.body[k]; });

    const updated = await Event.findByIdAndUpdate(req.params.id, { $set: updates }, { new: true });
    res.json({ success: true, event: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Could not update event.' });
  }
});

// ── DELETE /api/events/:id (protected — own events only) ─────
router.delete('/:id', protect, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ success: false, message: 'Event not found.' });
    if (String(event.creatorId) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: 'Not your event.' });
    }
    await Event.findByIdAndUpdate(req.params.id, { isActive: false });
    res.json({ success: true, message: 'Event cancelled.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Could not delete event.' });
  }
});

// ── GET /api/events/my/hosted (protected) ────────────────────
router.get('/my/hosted', protect, async (req, res) => {
  try {
    const events = await Event.find({ creatorId: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, events });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

module.exports = router;
