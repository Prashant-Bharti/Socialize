const mongoose = require('mongoose');

const ticketSchema = new mongoose.Schema({
  eventId:     { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
  userId:      { type: mongoose.Schema.Types.ObjectId, ref: 'User',  required: true },
  userEmail:   { type: String, required: true },
  userName:    { type: String, required: true },
  eventName:   { type: String, required: true },
  eventDate:   { type: Date },
  eventLocation: { type: String, default: '' },
  ticketToken: { type: String, unique: true },   // Unique verification code
  qrCode:      { type: String },                 // Base64 PNG data URL
  status:      { type: String, enum: ['active', 'cancelled', 'used'], default: 'active' },
}, { timestamps: true });

module.exports = mongoose.model('Ticket', ticketSchema);
