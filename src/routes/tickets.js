const router  = require('express').Router();
const Ticket  = require('../models/Ticket');
const Event   = require('../models/Event');
const protect = require('../middleware/auth');
const { generateTicketQR, generateTicketToken } = require('../utils/qrGenerator');

// ── POST /api/tickets/book (protected) ──────────────────────
router.post('/book', protect, async (req, res) => {
  try {
    const { eventId } = req.body;
    if (!eventId) return res.status(400).json({ success: false, message: 'eventId required.' });

    const event = await Event.findById(eventId);
    if (!event || !event.isActive) {
      return res.status(404).json({ success: false, message: 'Event not found or cancelled.' });
    }

    // Check if already booked
    const existing = await Ticket.findOne({ eventId, userId: req.user._id, status: 'active' });
    if (existing) {
      return res.status(400).json({ success: false, message: 'You already have a ticket for this event!', ticket: existing });
    }

    // Check capacity
    if (event.maxAttendees > 0) {
      const booked = await Ticket.countDocuments({ eventId, status: 'active' });
      if (booked >= event.maxAttendees) {
        return res.status(400).json({ success: false, message: 'Sorry, this event is fully booked.' });
      }
    }

    const ticketToken = generateTicketToken(eventId, req.user._id);

    // Generate QR code
    const qrCode = await generateTicketQR({
      ticketToken,
      eventId: String(eventId),
      userId:  String(req.user._id),
      eventName: event.name
    });

    const ticket = await Ticket.create({
      eventId,
      userId:        req.user._id,
      userEmail:     req.user.email,
      userName:      req.user.name,
      eventName:     event.name,
      eventDate:     event.datetime,
      eventLocation: event.location,
      ticketToken,
      qrCode,
    });

    res.status(201).json({ success: true, message: 'Ticket booked!', ticket });
  } catch (err) {
    console.error('Booking error:', err);
    res.status(500).json({ success: false, message: 'Could not complete booking.' });
  }
});

// ── GET /api/tickets/my (protected) ─────────────────────────
router.get('/my', protect, async (req, res) => {
  try {
    const tickets = await Ticket.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .populate('eventId', 'name datetime location img category');
    res.json({ success: true, tickets });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// ── GET /api/tickets/:id (protected) ────────────────────────
router.get('/:id', protect, async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.id).populate('eventId');
    if (!ticket) return res.status(404).json({ success: false, message: 'Ticket not found.' });
    if (String(ticket.userId) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: 'Not your ticket.' });
    }
    res.json({ success: true, ticket });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// ── DELETE /api/tickets/:id — Cancel a ticket ───────────────
router.delete('/:id', protect, async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) return res.status(404).json({ success: false, message: 'Ticket not found.' });
    if (String(ticket.userId) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: 'Not your ticket.' });
    }
    ticket.status = 'cancelled';
    await ticket.save();
    res.json({ success: true, message: 'Ticket cancelled.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

module.exports = router;

// NOTE: To enable ticket confirmation emails, uncomment these two lines:
// const { sendTicketConfirmation } = require('../utils/mailer');
// After ticket.save(), add:  sendTicketConfirmation(ticket, event).catch(()=>{});
