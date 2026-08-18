/**
 * SOCIALIZE — AllEvents.in Scraper
 * Scrapes public event listings from AllEvents.in (India's largest event aggregator).
 * Uses Puppeteer for dynamic content rendering.
 *
 * SETUP:
 *   npm install puppeteer  (one-time, ~200MB download of Chromium)
 *
 * RUN:
 *   node scripts/scraper.js
 *   node scripts/scraper.js --city mumbai  (single city)
 *
 * NOTE: Web scraping should be done responsibly:
 *   - Only scrapes publicly visible event listings
 *   - Uses 3-second delays between pages (polite crawling)
 *   - Does not bypass any login or paywall
 *   - Consider reaching out to AllEvents.in for a data partnership instead
 */

require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const mongoose = require('mongoose');
const Event    = require('../src/models/Event');

// Optional: install puppeteer only when scraping
let puppeteer;
try { puppeteer = require('puppeteer'); }
catch(e) { console.error('❌  Run: npm install puppeteer'); process.exit(1); }

const CITIES = [
  { slug:'mumbai',    name:'Mumbai',    lat:19.0760, lng:72.8777 },
  { slug:'delhi',     name:'Delhi',     lat:28.6139, lng:77.2090 },
  { slug:'bangalore', name:'Bangalore', lat:12.9716, lng:77.5946 },
  { slug:'hyderabad', name:'Hyderabad', lat:17.3850, lng:78.4867 },
  { slug:'chennai',   name:'Chennai',   lat:13.0827, lng:80.2707 },
  { slug:'kolkata',   name:'Kolkata',   lat:22.5726, lng:88.3639 },
  { slug:'pune',      name:'Pune',      lat:18.5204, lng:73.8567 },
  { slug:'jaipur',    name:'Jaipur',    lat:26.9124, lng:75.7873 },
  { slug:'lucknow',   name:'Lucknow',   lat:26.8467, lng:80.9462 },
  { slug:'ahmedabad', name:'Ahmedabad', lat:23.0225, lng:72.5714 },
];

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

function guessCategory(title='', desc='') {
  const text = (title + ' ' + desc).toLowerCase();
  if (/concert|music|gig|band|festival|dj|rave|jazz|classical/.test(text)) return 'Music';
  if (/workshop|bootcamp|seminar|training|course|class|learn|tutorial/.test(text)) return 'Workshop';
  if (/run|marathon|cycling|yoga|fitness|sports|match|tournament|trek/.test(text)) return 'Sports';
  if (/art|exhibition|gallery|photography|film|cinema|theatre|comedy/.test(text)) return 'Art';
  if (/startup|business|networking|pitch|conference|summit|invest/.test(text)) return 'Business';
  if (/festival|mela|fair|celebration|party|cultural/.test(text)) return 'Festival';
  if (/book|education|lecture|debate|talk|ted/.test(text)) return 'Education';
  return 'Community';
}

async function scrapeCity(browser, city) {
  const page = await browser.newPage();
  await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36');
  await page.setViewport({ width: 1280, height: 800 });

  const url = `https://allevents.in/${city.slug}/all#list`;
  console.log(`  Scraping: ${url}`);

  try {
    await page.goto(url, { waitUntil: 'networkidle2', timeout: 30000 });
    await sleep(2000);

    // Scroll to load more events
    for (let i = 0; i < 3; i++) {
      await page.evaluate(() => window.scrollBy(0, window.innerHeight * 2));
      await sleep(1500);
    }

    // Extract event data from the page
    const events = await page.evaluate((cityName, cityLat, cityLng) => {
      const cards = document.querySelectorAll('.event-item, [class*="event-card"], .event-list-item, article');
      const results = [];

      cards.forEach(card => {
        try {
          const titleEl   = card.querySelector('h1,h2,h3,h4,[class*="title"],[class*="name"]');
          const dateEl    = card.querySelector('[class*="date"],[class*="time"],time');
          const venueEl   = card.querySelector('[class*="venue"],[class*="location"],[class*="address"]');
          const imgEl     = card.querySelector('img');
          const priceEl   = card.querySelector('[class*="price"],[class*="cost"],[class*="ticket"]');
          const linkEl    = card.querySelector('a[href]');
          const descEl    = card.querySelector('[class*="desc"],[class*="summary"],[class*="about"]');

          const title = titleEl?.innerText?.trim();
          if (!title || title.length < 5) return;

          const dateText  = dateEl?.innerText?.trim() || '';
          const venue     = venueEl?.innerText?.trim() || `${cityName}, India`;
          const img       = imgEl?.src || '';
          const priceText = priceEl?.innerText?.trim() || '';
          const link      = linkEl?.href || '';
          const desc      = descEl?.innerText?.trim() || '';

          // Parse price
          const priceMatch = priceText.match(/[\d,]+/);
          const price = priceText.toLowerCase().includes('free') || !priceMatch ? 'Free' : `₹${priceMatch[0]}`;

          // Rough datetime — default to 7 days from now if we can't parse
          let datetime = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
          const dateMatch = dateText.match(/(\d{1,2})\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)/i);
          if (dateMatch) {
            const months = {Jan:0,Feb:1,Mar:2,Apr:3,May:4,Jun:5,Jul:6,Aug:7,Sep:8,Oct:9,Nov:10,Dec:11};
            datetime = new Date();
            datetime.setMonth(months[dateMatch[2]]);
            datetime.setDate(parseInt(dateMatch[1]));
            datetime.setHours(18, 0, 0, 0);
            if (datetime < new Date()) datetime.setFullYear(datetime.getFullYear() + 1);
          }

          if (img && (img.includes('data:') || img.includes('placeholder'))) return;

          results.push({
            title, venue, price, dateText, img, link, desc,
            datetime: datetime.toISOString(),
            cityLat, cityLng, cityName
          });
        } catch (e) { /* skip bad card */ }
      });

      return results.slice(0, 30); // Max 30 per city
    }, city.name, city.lat, city.lng);

    await page.close();
    return events;

  } catch (err) {
    console.error(`  ❌  Error scraping ${city.name}:`, err.message);
    await page.close();
    return [];
  }
}

async function scrapeAndSave() {
  console.log('🕷️   Starting AllEvents.in scrape…');
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('✅  MongoDB connected');

  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage']
  });

  const singleCity = process.argv.find(a => a.startsWith('--city='))?.split('=')[1];
  const citiesToScrape = singleCity ? CITIES.filter(c => c.slug === singleCity) : CITIES;

  let totalNew = 0;

  for (const city of citiesToScrape) {
    console.log(`\n📍  ${city.name}…`);
    const raw = await scrapeCity(browser, city);
    console.log(`   Scraped ${raw.length} events`);

    for (const ev of raw) {
      // Dedup by name + city
      const exists = await Event.findOne({
        name: { $regex: new RegExp(ev.title.slice(0, 20), 'i') },
        location: { $regex: new RegExp(city.name, 'i') }
      });
      if (exists) continue;

      await Event.create({
        name:           ev.title.slice(0, 150),
        org:            `Event in ${city.name}`,
        description:    ev.desc || `Join us for ${ev.title} in ${ev.venue}. See event link for full details.`,
        category:       guessCategory(ev.title, ev.desc),
        tags:           [city.name.toLowerCase(), guessCategory(ev.title, ev.desc).toLowerCase()],
        targetAudience: 'Everyone',
        location:       ev.venue || city.name,
        lat:            city.lat + (Math.random()-0.5)*0.04,
        lng:            city.lng + (Math.random()-0.5)*0.04,
        datetime:       new Date(ev.datetime),
        price:          ev.price,
        img:            ev.img?.startsWith('http') ? ev.img :
                        'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=600&auto=format&fit=crop&q=60',
        foodAvailable:  false,
        maxAttendees:   0,
        creatorEmail:   'scraper@socialize.app',
        creatorName:    'Auto Import',
        isActive:       true,
        externalLink:   ev.link,
      });
      totalNew++;
    }

    // Polite delay between cities
    await sleep(3000);
  }

  await browser.close();
  console.log(`\n✅  Scrape complete! New events: ${totalNew}`);
  console.log(`📊  Total events: ${await Event.countDocuments()}`);
  await mongoose.disconnect();
  process.exit(0);
}

scrapeAndSave().catch(err => {
  console.error('❌  Scraper failed:', err);
  process.exit(1);
});
