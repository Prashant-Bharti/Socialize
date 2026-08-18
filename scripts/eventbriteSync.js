/**
 * SOCIALIZE — Eventbrite API Sync
 * Fetches real events from Eventbrite for Indian cities automatically.
 *
 * SETUP:
 *   1. Go to https://www.eventbrite.com/platform/api  →  Create App
 *   2. Get your "Private Token"
 *   3. Add to .env:  EVENTBRITE_TOKEN=your_token_here
 *   4. npm install node-fetch  (already in package.json)
 *
 * RUN:
 *   node scripts/eventbriteSync.js
 *
 * FREE TIER: 1000 API calls/day — more than enough to run hourly.
 */
const fetch = require('node-fetch');
require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const mongoose = require('mongoose');
const Event    = require('../src/models/Event');

const TOKEN = process.env.EVENTBRITE_TOKEN;
const API   = 'https://www.eventbriteapi.com/v3';

// City to Eventbrite location ID mapping (find yours at eventbrite.com)
const CITIES = [
  { name: 'Mumbai',    id: 'KA--Mumbai',    lat: 19.0760, lng: 72.8777 },
  { name: 'Delhi',     id: 'KA--Delhi',     lat: 28.6139, lng: 77.2090 },
  { name: 'Bangalore', id: 'KA--Bangalore', lat: 12.9716, lng: 77.5946 },
  { name: 'Hyderabad', id: 'KA--Hyderabad', lat: 17.3850, lng: 78.4867 },
  { name: 'Chennai',   id: 'KA--Chennai',   lat: 13.0827, lng: 80.2707 },
  { name: 'Kolkata',   id: 'KA--Kolkata',   lat: 22.5726, lng: 88.3639 },
  { name: 'Pune',      id: 'KA--Pune',      lat: 18.5204, lng: 73.8567 },
];

// Map Eventbrite categories to our categories
const CATEGORY_MAP = {
  '103': 'Music', '110': 'Workshop', '108': 'Sports',
  '105': 'Art',   '107': 'Business', '113': 'Festival',
  '102': 'Education', '115': 'Community',
};

function mapCategory(ebCategoryId) {
  return CATEGORY_MAP[ebCategoryId] || 'Community';
}

async function fetchEventsForCity(city) {
  if (!TOKEN) {
    console.error('❌  EVENTBRITE_TOKEN not set in .env');
    return [];
  }

  const url = new URL(`${API}/events/search/`);
  url.searchParams.set('token', TOKEN);
  url.searchParams.set('location.address', city.name + ', India');
  url.searchParams.set('location.within', '30km');
  url.searchParams.set('start_date.range_start', new Date().toISOString());
  url.searchParams.set('expand', 'venue,organizer,ticket_classes');
  url.searchParams.set('page_size', '50');
  url.searchParams.set('sort_by', 'date');

  try {
    const res  = await fetch(url.toString());
    const data = await res.json();

    if (!data.events) {
      console.warn(`  ⚠️  No events for ${city.name}:`, data.error_description || data);
      return [];
    }

    return data.events.map(ev => {
      const venue = ev.venue;
      const lat   = venue?.latitude  ? parseFloat(venue.latitude)  : city.lat;
      const lng   = venue?.longitude ? parseFloat(venue.longitude) : city.lng;

      const priceInfo = ev.ticket_classes?.[0];
      const isFree    = !priceInfo || priceInfo.free || priceInfo.cost?.value === 0;
      const price     = isFree ? 'Free' : `₹${Math.round((priceInfo?.cost?.value || 500) / 100)}`;

      return {
        name:           ev.name?.text?.slice(0, 150) || 'Unnamed Event',
        org:            ev.organizer?.name || 'Unknown Organiser',
        description:    ev.description?.text?.slice(0, 1500) || ev.summary || 'Check Eventbrite for full details.',
        category:       mapCategory(ev.category_id),
        tags:           [city.name.toLowerCase(), mapCategory(ev.category_id).toLowerCase()],
        targetAudience: 'Everyone',
        location:       venue?.address?.localized_address_display || `${city.name}, India`,
        lat, lng,
        datetime:       new Date(ev.start?.utc || Date.now() + 86400000),
        price,
        img:            ev.logo?.original?.url || ev.logo?.url ||
                        'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=600&auto=format&fit=crop&q=60',
        foodAvailable:  false,
        maxAttendees:   ev.capacity || 0,
        creatorEmail:   'eventbrite@socialize.app',
        creatorName:    'Eventbrite Import',
        isActive:       !ev.status || ev.status === 'live',
        externalId:     `eventbrite_${ev.id}`,
      };
    });
  } catch (err) {
    console.error(`  ❌  Error fetching ${city.name}:`, err.message);
    return [];
  }
}

async function syncEventbrite() {
  console.log('🔄  Starting Eventbrite sync…');

  await mongoose.connect(process.env.MONGODB_URI);
  console.log('✅  MongoDB connected');

  let totalNew = 0, totalSkipped = 0;

  for (const city of CITIES) {
    console.log(`\n📍  Fetching events for ${city.name}…`);
    const events = await fetchEventsForCity(city);
    console.log(`   Found ${events.length} events`);

    for (const ev of events) {
      // Skip if already imported (by externalId)
      const exists = await Event.findOne({ externalId: ev.externalId });
      if (exists) { totalSkipped++; continue; }

      // Skip past events
      if (new Date(ev.datetime) < new Date()) { totalSkipped++; continue; }

      await Event.create(ev);
      totalNew++;
    }

    // Rate limiting — be polite to the API
    await new Promise(r => setTimeout(r, 500));
  }

  console.log(`\n✅  Eventbrite sync complete!`);
  console.log(`   New events added: ${totalNew}`);
  console.log(`   Skipped (already exist or past): ${totalSkipped}`);
  console.log(`   Total events in DB: ${await Event.countDocuments()}`);

  await mongoose.disconnect();
  process.exit(0);
}

syncEventbrite().catch(err => {
  console.error('❌  Sync failed:', err);
  process.exit(1);
});
