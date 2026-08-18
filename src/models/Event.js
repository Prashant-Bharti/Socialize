const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
  name:           { type: String, required: true, trim: true },
  org:            { type: String, required: true, trim: true },    // Organiser name
  description:    { type: String, required: true },
  category:       { type: String, required: true },                // Music | Tech | Sports …
  tags:           { type: [String], default: [] },                 // ['indie','live music']
  targetAudience: { type: String, default: 'Everyone' },
  location:       { type: String, required: true },                // Human-readable address
  lat:            { type: Number, default: null },
  lng:            { type: Number, default: null },
  datetime:       { type: Date, required: true },
  price:          { type: String, default: 'Free' },               // 'Free' or '₹300'
  img:            { type: String, default: '' },                   // Image URL
  foodAvailable:  { type: Boolean, default: false },
  maxAttendees:   { type: Number, default: 0 },                    // 0 = unlimited
  creatorId:      { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  creatorEmail:   { type: String, default: '' },
  creatorName:    { type: String, default: '' },
  views:          { type: Number, default: 0 },
  isActive:       { type: Boolean, default: true },
}, { timestamps: true });

// Text index for full-text search
eventSchema.index({ name: 'text', description: 'text', category: 'text', tags: 'text' });

module.exports = mongoose.model('Event', eventSchema);
