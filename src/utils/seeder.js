const Event = require('../models/Event');

const SAMPLE_EVENTS = [
  {
    name: 'Gorakhpur Nauka-Vihar Boating Festival',
    org: 'UP Tourism Board',
    description: 'Experience the serene boat rides at Ramgarh Taal. Perfect for families and nature lovers. This annual event features folk music, traditional food stalls, cultural performances and guided nature walks around the lake. A must-visit experience for Gorakhpur residents and tourists alike.',
    category: 'Festival',
    tags: ['nature', 'family', 'tourism', 'culture', 'boating', 'outdoor'],
    targetAudience: 'Families, Tourists, Nature Lovers',
    location: 'Taramandal, Gorakhpur, UP',
    lat: 26.7410, lng: 83.3855,
    datetime: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
    price: 'Free',
    img: 'https://xperienceadventure.com/wp-content/uploads/2024/01/26789-banner10-1-870x555.jpg',
    foodAvailable: true, maxAttendees: 0,
    creatorEmail: 'seed@socialize.app', creatorName: 'Socialize Team'
  },
  {
    name: 'Indie Music Night — Local Bands Showcase',
    org: 'Delhi Underground Music Collective',
    description: 'Five of Delhi\'s best independent bands take the stage in one epic night. Genres: indie folk, alternative rock, jazz fusion. Expect an intimate crowd, great acoustics, and music you won\'t hear on the radio. Bar & snacks available. 18+ event.',
    category: 'Music',
    tags: ['music', 'indie', 'concert', 'live music', 'bands', 'nightlife', 'performance'],
    targetAudience: 'Music Lovers, Young Adults',
    location: 'Hauz Khas Village, New Delhi',
    lat: 28.5494, lng: 77.2001,
    datetime: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
    price: '₹350',
    img: 'https://images.unsplash.com/photo-1499364615650-ec38552f4f34?w=600&auto=format&fit=crop&q=60',
    foodAvailable: true, maxAttendees: 200,
    creatorEmail: 'seed@socialize.app', creatorName: 'Socialize Team'
  },
  {
    name: 'Full-Stack Web Dev Workshop',
    org: 'CodeCraft Academy',
    description: 'Learn to build and deploy a full-stack web application from scratch in one intensive day. Covers: HTML/CSS, JavaScript, Node.js, MongoDB, and deployment on Render.com. Laptops required. Beginner friendly — no experience needed. Certificate provided.',
    category: 'Workshop',
    tags: ['tech', 'coding', 'workshop', 'javascript', 'web development', 'programming', 'learning'],
    targetAudience: 'Students, Career Switchers, Tech Enthusiasts',
    location: 'Cyber Hub, Gurugram, Haryana',
    lat: 28.4944, lng: 77.0886,
    datetime: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
    price: '₹499',
    img: 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=600&auto=format&fit=crop&q=60',
    foodAvailable: false, maxAttendees: 50,
    creatorEmail: 'seed@socialize.app', creatorName: 'Socialize Team'
  },
  {
    name: 'Community Yoga & Wellness Morning',
    org: 'Lucknow Wellness Circle',
    description: 'Start your Sunday with a refreshing outdoor yoga session in Janeshwar Mishra Park. Suitable for all levels. Instructors will guide you through pranayam, asanas, and meditation. Bring your own mat. Healthy breakfast snacks provided after the session.',
    category: 'Sports',
    tags: ['yoga', 'wellness', 'fitness', 'health', 'meditation', 'outdoor', 'morning', 'community'],
    targetAudience: 'Health Enthusiasts, All Ages',
    location: 'Janeshwar Mishra Park, Lucknow, UP',
    lat: 26.8567, lng: 80.9462,
    datetime: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
    price: 'Free',
    img: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=600&auto=format&fit=crop&q=60',
    foodAvailable: true, maxAttendees: 100,
    creatorEmail: 'seed@socialize.app', creatorName: 'Socialize Team'
  },
  {
    name: 'Photography Walk — Old City Heritage',
    org: 'Lens & Light Photography Club',
    description: 'Explore the architectural gems of Old Lucknow through your camera lens. Spots include Bara Imambara, Rumi Darwaza, and Chota Imambara. Led by professional photographers. All skill levels welcome. Phone cameras are fine! Prints will be exhibited the next week.',
    category: 'Art',
    tags: ['photography', 'art', 'heritage', 'culture', 'walk', 'creative', 'community'],
    targetAudience: 'Photographers, Art Lovers, Tourists',
    location: 'Bara Imambara, Lucknow, UP',
    lat: 26.8727, lng: 80.9122,
    datetime: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    price: 'Free',
    img: 'https://images.unsplash.com/photo-1452587925148-ce544e77e70d?w=600&auto=format&fit=crop&q=60',
    foodAvailable: false, maxAttendees: 30,
    creatorEmail: 'seed@socialize.app', creatorName: 'Socialize Team'
  },
  {
    name: 'Startup Pitch Night — Lucknow Edition',
    org: 'UP Startup Hub',
    description: 'Watch 10 early-stage startups pitch their ideas to a panel of investors and mentors. Network with founders, developers, designers, and VCs. Great opportunity for students and professionals looking to enter the startup ecosystem. Free entry, light refreshments provided.',
    category: 'Business',
    tags: ['startup', 'business', 'networking', 'entrepreneurship', 'tech', 'investment', 'career'],
    targetAudience: 'Entrepreneurs, Students, Investors',
    location: 'Regus Business Centre, Lucknow',
    lat: 26.8467, lng: 80.9462,
    datetime: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000),
    price: 'Free',
    img: 'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?w=600&auto=format&fit=crop&q=60',
    foodAvailable: true, maxAttendees: 150,
    creatorEmail: 'seed@socialize.app', creatorName: 'Socialize Team'
  },
];

async function seedDatabase() {
  try {
    const count = await Event.countDocuments();
    if (count === 0) {
      await Event.insertMany(SAMPLE_EVENTS);
      console.log(`🌱  Database seeded with ${SAMPLE_EVENTS.length} sample events`);
    }
  } catch (err) {
    console.error('Seeder error:', err.message);
  }
}

module.exports = { seedDatabase };
