/**
 * SOCIALIZE — Big City Seed Script
 * Populates 120+ realistic events across 10 major Indian cities.
 *
 * HOW TO RUN (from your socialize-app root):
 *   node scripts/bigSeed.js
 *
 * It skips if events already exist to avoid duplicates.
 * Run with --force to re-seed: node scripts/bigSeed.js --force
 */

// require('dotenv').config();
// const Event    = require('../src/models/Event');
require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const Event = require('../src/models/Event');
const mongoose = require('mongoose');

// ── City coordinates ────────────────────────────────────────
const CITIES = {
  mumbai:    { lat: 19.0760, lng: 72.8777 },
  delhi:     { lat: 28.6139, lng: 77.2090 },
  bangalore: { lat: 12.9716, lng: 77.5946 },
  hyderabad: { lat: 17.3850, lng: 78.4867 },
  chennai:   { lat: 13.0827, lng: 80.2707 },
  kolkata:   { lat: 22.5726, lng: 88.3639 },
  pune:      { lat: 18.5204, lng: 73.8567 },
  jaipur:    { lat: 26.9124, lng: 75.7873 },
  lucknow:   { lat: 26.8467, lng: 80.9462 },
  ahmedabad: { lat: 23.0225, lng: 72.5714 },
};

// Helper: days from now
const d = (days, hour=18) => {
  const dt = new Date();
  dt.setDate(dt.getDate() + days);
  dt.setHours(hour, 0, 0, 0);
  return dt;
};

// Helper: offset lat/lng slightly so pins don't stack
const offset = (base, delta=0.02) => +(base + (Math.random()-0.5)*delta).toFixed(5);

const EVENTS = [

  // ═══ MUMBAI ════════════════════════════════════════════════
  {
    name:'Bollywood Dance Workshops — Bandra',
    org:'Mumbai Dance Academy', category:'Workshop',
    tags:['dance','bollywood','workshop','fitness','fun'],
    description:'Learn iconic Bollywood choreography from Bollywood-trained instructors. Suitable for all levels — complete beginners to intermediate dancers. Sessions cover classic hits from the 90s and modern item numbers. Great workout and even better fun!',
    targetAudience:'All ages', location:'Mehboob Studio, Bandra West, Mumbai',
    lat:offset(19.0596), lng:offset(72.8295), datetime:d(3,17),
    price:'₹799', img:'https://images.unsplash.com/photo-1547153760-18fc86324498?w=600&auto=format&fit=crop&q=60',
    foodAvailable:false, maxAttendees:40
  },
  {
    name:'Mumbai International Jazz Festival',
    org:'Jazz India Circuit', category:'Music',
    tags:['jazz','music','festival','live music','international','concert'],
    description:'Two nights of world-class jazz featuring 8 bands from 6 countries. Held at the iconic NCPA waterfront. Expect fusion of Indian classical with contemporary jazz, open air seating, premium bar, and food stalls from award-winning Mumbai chefs.',
    targetAudience:'Music lovers, Adults', location:'NCPA, Nariman Point, Mumbai',
    lat:offset(18.9274), lng:offset(72.8218), datetime:d(7,19),
    price:'₹1,200', img:'https://images.unsplash.com/photo-1511192336575-5a79af67a629?w=600&auto=format&fit=crop&q=60',
    foodAvailable:true, maxAttendees:500
  },
  {
    name:'Startup Pitch Day — Mumbai',
    org:'Nasscom Startup Hub', category:'Business',
    tags:['startup','pitching','business','networking','venture capital','tech'],
    description:'20 early-stage startups pitch to a panel of top VCs and angel investors. Categories: Fintech, Healthtech, Edtech, SaaS. Open to all — founders, students, and investors. Networking dinner follows the pitches. Register free as an audience member.',
    targetAudience:'Entrepreneurs, Investors, Students', location:'WeWork BKC, Bandra-Kurla Complex, Mumbai',
    lat:offset(19.0666), lng:offset(72.8658), datetime:d(12,10),
    price:'Free', img:'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?w=600&auto=format&fit=crop&q=60',
    foodAvailable:true, maxAttendees:200
  },
  {
    name:'Marine Drive Photography Walk',
    org:'Mumbai Street Photographers Collective', category:'Art',
    tags:['photography','art','street photography','marine drive','outdoor','community'],
    description:'Golden hour photography walk along the Queen\'s Necklace. Professional street photographer leads the walk, giving tips on composition, light reading, and Mumbai street culture. All cameras welcome — DSLR, mirrorless, or smartphone.',
    targetAudience:'Photographers, Art enthusiasts', location:'Marine Drive, Churchgate, Mumbai',
    lat:offset(18.9438), lng:offset(72.8233), datetime:d(5,17),
    price:'Free', img:'https://images.unsplash.com/photo-1452587925148-ce544e77e70d?w=600&auto=format&fit=crop&q=60',
    foodAvailable:false, maxAttendees:25
  },
  {
    name:'Dharavi Art Mela — Urban Heritage Walk',
    org:'SNEHA Foundation', category:'Festival',
    tags:['art','culture','heritage','community','urban','social'],
    description:'Explore the creative heart of Dharavi with guided tours of local artisan workshops, leather craftsmen, recycling industries, and a stunning street art trail. End with a community dinner. Organised by award-winning NGO SNEHA.',
    targetAudience:'Tourists, Culture lovers, Everyone', location:'Dharavi, Central Mumbai',
    lat:offset(19.0432), lng:offset(72.8536), datetime:d(9,9),
    price:'₹400', img:'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=600&auto=format&fit=crop&q=60',
    foodAvailable:true, maxAttendees:60
  },
  {
    name:'Powai Lake Half Marathon',
    org:'Mumbai Runners Club', category:'Sports',
    tags:['marathon','running','fitness','sports','outdoor','community'],
    description:'Scenic 21km half marathon around the Powai Lake trail followed by a 5km fun run. Chip-timed event with finisher medals, hydration stations, and post-run breakfast. Open to all fitness levels. Safety marshals throughout.',
    targetAudience:'Runners, Sports enthusiasts', location:'Powai Lake, Hiranandani, Mumbai',
    lat:offset(19.1197), lng:offset(72.9052), datetime:d(16,6),
    price:'₹850', img:'https://images.unsplash.com/photo-1517649763962-0c623066013b?w=600&auto=format&fit=crop&q=60',
    foodAvailable:true, maxAttendees:1000
  },
  {
    name:'Café Artisan — Latte Art Masterclass',
    org:'Blue Tokai Coffee', category:'Workshop',
    tags:['coffee','food','culinary','workshop','art','lifestyle'],
    description:'Learn to create professional latte art patterns from a certified barista. Session covers espresso extraction, milk steaming, and pouring techniques. Includes 4 practice drinks. Take-home recipe booklet provided.',
    targetAudience:'Coffee lovers, Food enthusiasts', location:'Blue Tokai, Lower Parel, Mumbai',
    lat:offset(18.9963), lng:offset(72.8296), datetime:d(4,11),
    price:'₹1,500', img:'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=600&auto=format&fit=crop&q=60',
    foodAvailable:true, maxAttendees:12
  },
  {
    name:'Kala Ghoda Arts Festival — Evening Showcase',
    org:'Kala Ghoda Association', category:'Festival',
    tags:['art','culture','festival','heritage','performance','community'],
    description:'The iconic Mumbai arts festival returns with evening performances, installations, and pop-up exhibitions in the heritage precinct. Featuring 40+ artists, live music, theatre, dance, and interactive installations across 12 venues.',
    targetAudience:'Everyone', location:'Kala Ghoda, Fort, Mumbai',
    lat:offset(18.9297), lng:offset(72.8318), datetime:d(20,17),
    price:'Free', img:'https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=600&auto=format&fit=crop&q=60',
    foodAvailable:true, maxAttendees:0
  },
  {
    name:'Stand-Up Comedy Night — Prashant Gaur',
    org:'Comedy Factory', category:'Festival',
    tags:['comedy','stand-up','entertainment','nightlife','performance'],
    description:'An hour of pure laughs with rising comedy star Prashant Gaur. Known for his sharp observations on Mumbai life, corporate culture, and millennial relationships. 18+ show. Bar open before and after the set.',
    targetAudience:'Adults 18+', location:'The Cuckoo Club, Bandra, Mumbai',
    lat:offset(19.0544), lng:offset(72.8305), datetime:d(6,20),
    price:'₹600', img:'https://images.unsplash.com/photo-1585699324551-f6c309eedeca?w=600&auto=format&fit=crop&q=60',
    foodAvailable:true, maxAttendees:100
  },
  {
    name:'Mindful Morning — Beach Yoga Retreat',
    org:'The Yoga House Mumbai', category:'Sports',
    tags:['yoga','wellness','meditation','beach','morning','health'],
    description:'Start your Sunday right with a 90-min sunrise yoga and meditation session on Versova Beach. Led by certified instructors. Followed by breathing exercises, healthy smoothie, and a 30-min nature walk. All levels welcome. Bring your mat.',
    targetAudience:'Wellness seekers, All ages', location:'Versova Beach, Andheri West, Mumbai',
    lat:offset(19.1259), lng:offset(72.8138), datetime:d(2,6),
    price:'₹350', img:'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=600&auto=format&fit=crop&q=60',
    foodAvailable:true, maxAttendees:50
  },

  // ═══ DELHI ════════════════════════════════════════════════
  {
    name:'Dilli Haat Craft Weekend',
    org:'Delhi Tourism', category:'Festival',
    tags:['crafts','culture','heritage','shopping','food','artisan'],
    description:'Weekend craft mela at the iconic Dilli Haat featuring artisans from 22 states. Handloom sarees, block print textiles, tribal jewellery, bamboo crafts, and live demonstrations. Street food from every region of India.',
    targetAudience:'Families, Tourists, Art lovers', location:'Dilli Haat, INA, New Delhi',
    lat:offset(28.5826), lng:offset(77.2142), datetime:d(4,10),
    price:'₹30', img:'https://images.unsplash.com/photo-1577219491135-ce391730fb2c?w=600&auto=format&fit=crop&q=60',
    foodAvailable:true, maxAttendees:0
  },
  {
    name:'Delhi Tech Summit — AI & Future of Work',
    org:'CII Delhi', category:'Workshop',
    tags:['tech','AI','machine learning','summit','career','innovation','networking'],
    description:'Full-day summit featuring 20 speakers from Google, Microsoft, Adobe, and leading Indian startups on the impact of AI on jobs and business. Includes 4 hands-on workshops, a startup expo, and networking lunch. Certificates provided.',
    targetAudience:'Tech professionals, Students, Entrepreneurs', location:'Aerocity Convention Centre, New Delhi',
    lat:offset(28.5562), lng:offset(77.0999), datetime:d(14,9),
    price:'₹999', img:'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=600&auto=format&fit=crop&q=60',
    foodAvailable:true, maxAttendees:500
  },
  {
    name:'Qutub Festival — Classical Music Night',
    org:'CCRT Ministry of Culture', category:'Music',
    tags:['classical music','culture','heritage','hindustani','carnatic','performance'],
    description:'The legendary Qutub Festival under the stars. Three nights of Indian classical music against the backdrop of the UNESCO-listed Qutub Minar. Featuring Pt. Rajan Sajan Misra (vocal), Rakesh Chaurasia (flute), and Shubha Mudgal.',
    targetAudience:'Music lovers, Culture enthusiasts', location:'Qutub Minar Archaeological Park, Mehrauli, Delhi',
    lat:offset(28.5244), lng:offset(77.1855), datetime:d(8,18),
    price:'Free', img:'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=600&auto=format&fit=crop&q=60',
    foodAvailable:false, maxAttendees:2000
  },
  {
    name:'Lodi Garden Bird Walk',
    org:'Delhi Bird Club', category:'Sports',
    tags:['nature','birds','outdoor','morning','environment','community'],
    description:'Early morning guided bird-watching walk through Lodi Garden with expert ornithologist Dr. Kaveri Singh. Spot 40+ resident and migratory species. Binoculars provided. Ends with chai and discussion at the garden café.',
    targetAudience:'Nature lovers, Families', location:'Lodi Garden, New Delhi',
    lat:offset(28.5929), lng:offset(77.2220), datetime:d(3,6),
    price:'Free', img:'https://images.unsplash.com/photo-1470114716159-e389f8712fda?w=600&auto=format&fit=crop&q=60',
    foodAvailable:true, maxAttendees:30
  },
  {
    name:'Hauz Khas Social — Open Mic Night',
    org:'Hauz Khas Village Collective', category:'Music',
    tags:['open mic','music','poetry','stand-up','indie','social'],
    description:'Monthly open mic night at the iconic Hauz Khas fort ruins. 3-minute slots for musicians, poets, comedians, and spoken word artists. Sign up at the venue (first come first served). Great vibes, fairy lights, and cold beers.',
    targetAudience:'Artists, Young Adults', location:'Hauz Khas Fort, New Delhi',
    lat:offset(28.5494), lng:offset(77.2001), datetime:d(6,19),
    price:'₹200', img:'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=600&auto=format&fit=crop&q=60',
    foodAvailable:true, maxAttendees:150
  },
  {
    name:'Block Printing Workshop — Jaipur Style',
    org:'Craft Culture Delhi', category:'Workshop',
    tags:['art','craft','printing','workshop','handmade','design'],
    description:'Learn the 500-year-old Rajasthani block printing technique from a master artisan. Create your own block-printed scarf or tote bag to take home. All materials provided. Perfect for beginners and design students.',
    targetAudience:'Art lovers, Designers, Students', location:'Haus Khas Village Studio, New Delhi',
    lat:offset(28.5520), lng:offset(77.2050), datetime:d(5,11),
    price:'₹1,800', img:'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&auto=format&fit=crop&q=60',
    foodAvailable:false, maxAttendees:20
  },
  {
    name:'Delhi Half Marathon — Connaught Place',
    org:'Athletics Federation of India', category:'Sports',
    tags:['marathon','running','fitness','sports','delhi'],
    description:'Annual 21km half marathon through the heart of Delhi — Connaught Place → India Gate → Rajpath → back. Chip-timed with finisher medals, hydration points every 2km, medical support, and post-race breakfast. Flat, fast course.',
    targetAudience:'Runners, Sports enthusiasts', location:'Connaught Place, New Delhi',
    lat:offset(28.6315), lng:offset(77.2167), datetime:d(21,6),
    price:'₹900', img:'https://images.unsplash.com/photo-1513593771513-7b58b6c4af38?w=600&auto=format&fit=crop&q=60',
    foodAvailable:true, maxAttendees:5000
  },
  {
    name:'Vegan Food Festival Delhi',
    org:'PlantBase India', category:'Festival',
    tags:['food','vegan','health','festival','culinary','community'],
    description:'Delhi\'s biggest vegan festival with 50+ food stalls, cooking demonstrations by celebrity chefs, nutrition talks, and live music. Try plant-based versions of butter chicken, biryani, mithai, and more. Kid-friendly.',
    targetAudience:'Foodies, Health conscious, Everyone', location:'Select CityWalk, Saket, Delhi',
    lat:offset(28.5270), lng:offset(77.2196), datetime:d(11,11),
    price:'₹100', img:'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600&auto=format&fit=crop&q=60',
    foodAvailable:true, maxAttendees:0
  },
  {
    name:'Python for Data Science — Weekend Bootcamp',
    org:'DataCraft Academy', category:'Workshop',
    tags:['python','data science','coding','tech','workshop','education','career'],
    description:'2-day intensive bootcamp covering Python basics, Pandas, NumPy, Matplotlib, and building your first ML model. Laptop required. Small batches of 20 ensure individual attention. Job placement support included.',
    targetAudience:'Students, Career switchers, Professionals', location:'91springboard, Okhla, New Delhi',
    lat:offset(28.5605), lng:offset(77.2752), datetime:d(9,9),
    price:'₹2,999', img:'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=600&auto=format&fit=crop&q=60',
    foodAvailable:true, maxAttendees:20
  },
  {
    name:'Sufi Music Evening — Nizamuddin',
    org:'Nizamuddin Dargah Trust', category:'Music',
    tags:['sufi','music','qawwali','culture','spiritual','heritage'],
    description:'Thursday evening qawwali session at the historic dargah. Professional performers render devotional qawwalis in the court of Hazrat Nizamuddin Auliya. A spiritual experience unlike any other. No tickets — open to all.',
    targetAudience:'Everyone', location:'Nizamuddin Dargah, New Delhi',
    lat:offset(28.5930), lng:offset(77.2514), datetime:d(2,18),
    price:'Free', img:'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=600&auto=format&fit=crop&q=60',
    foodAvailable:false, maxAttendees:0
  },

  // ═══ BANGALORE ════════════════════════════════════════════
  {
    name:'Bangalore Startup Grind — Founder Stories',
    org:'Startup Grind Bangalore', category:'Business',
    tags:['startup','entrepreneurship','founders','networking','tech','inspiration'],
    description:'Monthly fireside chat with top Bangalore founders. This month: conversation with the founders of Ninjacart (B2B agritech unicorn) on 0-to-1, fundraising mistakes, and building rural supply chains. Networking mixer follows.',
    targetAudience:'Entrepreneurs, Students, Investors', location:'BHIVE Workspace, Koramangala, Bangalore',
    lat:offset(12.9352), lng:offset(77.6245), datetime:d(7,18),
    price:'₹199', img:'https://images.unsplash.com/photo-1559136555-9303baea8ebd?w=600&auto=format&fit=crop&q=60',
    foodAvailable:true, maxAttendees:150
  },
  {
    name:'Cubbon Park Sunday Cycling Ride',
    org:'Bangalore Cyclists', category:'Sports',
    tags:['cycling','outdoor','fitness','community','morning','sports'],
    description:'Weekly sunrise group cycling from Cubbon Park to Nandi Hills viewpoint and back — 40km round trip. All paces welcome. Safety marshals, puncture kit support, and post-ride South Indian breakfast at a local darshini.',
    targetAudience:'Cyclists, Fitness enthusiasts', location:'Cubbon Park, MG Road, Bangalore',
    lat:offset(12.9763), lng:offset(77.5929), datetime:d(1,6),
    price:'Free', img:'https://images.unsplash.com/photo-1558958509-6e31c5d8e9b9?w=600&auto=format&fit=crop&q=60',
    foodAvailable:true, maxAttendees:0
  },
  {
    name:'Indie Music Gig — Koramangala',
    org:'Bangalore Music Collective', category:'Music',
    tags:['indie','music','live','bands','alternative','rock','concert'],
    description:'Five emerging Bangalore indie bands compete for a recording contract in front of 300 music fans. Genres span indie folk, synth-pop, math rock, and Kannada hip-hop. Cheap beer, great acoustics, and an electric atmosphere.',
    targetAudience:'Music lovers, Young adults', location:'Fandom, Koramangala, Bangalore',
    lat:offset(12.9347), lng:offset(77.6279), datetime:d(5,20),
    price:'₹300', img:'https://images.unsplash.com/photo-1499364615650-ec38552f4f34?w=600&auto=format&fit=crop&q=60',
    foodAvailable:true, maxAttendees:300
  },
  {
    name:'AWS Cloud Architecture Workshop',
    org:'Amazon Web Services India', category:'Workshop',
    tags:['cloud','AWS','tech','devops','architecture','certification'],
    description:'Official AWS hands-on workshop on designing highly available, scalable architectures using EC2, RDS, S3, Lambda, and CloudFront. Taught by AWS-certified solutions architects. Laptop required. AWS credits provided to all participants.',
    targetAudience:'Developers, DevOps engineers, IT professionals', location:'Amazon Development Centre, Bagmane Tech Park, Bangalore',
    lat:offset(12.9718), lng:offset(77.6952), datetime:d(10,9),
    price:'₹500', img:'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=600&auto=format&fit=crop&q=60',
    foodAvailable:true, maxAttendees:80
  },
  {
    name:'Lalbagh Botanical Walk',
    org:'Bangalore Nature Club', category:'Sports',
    tags:['nature','plants','outdoor','morning','family','education'],
    description:'Guided walk through Lalbagh featuring its 1,700+ species of plants, century-old trees, and the famous glass house. Expert botanist explains the stories behind rare specimens. Great for families. Ends with filter coffee at the park café.',
    targetAudience:'Nature lovers, Families, Students', location:'Lalbagh Botanical Garden, Bangalore',
    lat:offset(12.9507), lng:offset(77.5848), datetime:d(3,7),
    price:'₹100', img:'https://images.unsplash.com/photo-1501854140801-50d01698950b?w=600&auto=format&fit=crop&q=60',
    foodAvailable:true, maxAttendees:30
  },
  {
    name:'React.js Advanced Patterns Meetup',
    org:'ReactBLR', category:'Workshop',
    tags:['react','javascript','coding','tech','frontend','meetup'],
    description:'Monthly ReactBLR meetup — two technical talks: (1) Advanced Patterns with React Query by a Flipkart engineer (2) Building Design Systems with Tailwind + Radix UI. Lightning talks welcome. Free pizza and drinks.',
    targetAudience:'Developers, Frontend engineers', location:'Thoughtworks, Church Street, Bangalore',
    lat:offset(12.9752), lng:offset(77.6066), datetime:d(8,18),
    price:'Free', img:'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=600&auto=format&fit=crop&q=60',
    foodAvailable:true, maxAttendees:100
  },
  {
    name:'Bangalore International Film Festival — Shorts',
    org:'Karnataka Chalanachitra Academy', category:'Art',
    tags:['film','cinema','art','festival','shorts','creative'],
    description:'Screening of 20 short films selected from 800+ submissions worldwide. After-party with directors. Films span documentary, animation, fiction, and experimental genres. Discussion panel post-screening.',
    targetAudience:'Film lovers, Creatives', location:'Siri Fort Auditorium, Bangalore',
    lat:offset(12.9815), lng:offset(77.5865), datetime:d(13,17),
    price:'₹150', img:'https://images.unsplash.com/photo-1478720568477-152d9b164e26?w=600&auto=format&fit=crop&q=60',
    foodAvailable:false, maxAttendees:200
  },
  {
    name:'Iyengar Yoga Intensive Weekend',
    org:'Ramamani Iyengar Memorial Institute', category:'Sports',
    tags:['yoga','iyengar','wellness','health','intensive','weekend'],
    description:'Two-day intensive Iyengar yoga workshop with certified Level 3 instructor. Focus on back care, alignment, and use of props. Suitable for intermediate practitioners. Limited to 15 participants for personalised attention.',
    targetAudience:'Yoga practitioners, Health seekers', location:'Iyengar Yoga Centre, Jayanagar, Bangalore',
    lat:offset(12.9258), lng:offset(77.5938), datetime:d(15,7),
    price:'₹3,500', img:'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=600&auto=format&fit=crop&q=60',
    foodAvailable:false, maxAttendees:15
  },
  {
    name:'Food Truck Festival — JP Nagar',
    org:'Bangalore Food Lovers Club', category:'Festival',
    tags:['food','festival','trucks','community','family','culinary'],
    description:'30 of Bangalore\'s best food trucks in one place for a weekend festival. Live DJ, beer garden, kids activities, and a chilli-eating contest. Cuisine from 15 countries represented. Free entry — pay only for food.',
    targetAudience:'Foodies, Families, Everyone', location:'JP Nagar Open Grounds, Bangalore',
    lat:offset(12.9081), lng:offset(77.5824), datetime:d(17,11),
    price:'Free', img:'https://images.unsplash.com/photo-1565123409695-7b5ef63a2efb?w=600&auto=format&fit=crop&q=60',
    foodAvailable:true, maxAttendees:0
  },
  {
    name:'UX Design Portfolio Review Night',
    org:'DesignMeetup Bangalore', category:'Workshop',
    tags:['design','UX','portfolio','career','feedback','community'],
    description:'Bring your portfolio (digital or printed) and get feedback from senior UX designers at Swiggy, PhonePe, and InMobi. Open to students and career-switchers entering the design field. Figma design challenges on the night.',
    targetAudience:'Designers, Students, Career changers', location:'IndiQube, Indiranagar, Bangalore',
    lat:offset(12.9784), lng:offset(77.6408), datetime:d(6,18),
    price:'Free', img:'https://images.unsplash.com/photo-1558655146-d09347e92766?w=600&auto=format&fit=crop&q=60',
    foodAvailable:true, maxAttendees:60
  },

  // ═══ HYDERABAD ════════════════════════════════════════════
  {
    name:'Hyderabad Literary Festival',
    org:'HLF Trust', category:'Education',
    tags:['literature','books','reading','writing','culture','authors'],
    description:'Three days of panel discussions, author readings, and writing workshops with 60+ authors including international guests. Genres: fiction, poetry, history, biography, and children\'s literature. Book fair and signing sessions.',
    targetAudience:'Readers, Writers, Students', location:'Hyderabad Public School, Begumpet',
    lat:offset(17.4387), lng:offset(78.4577), datetime:d(18,9),
    price:'₹250', img:'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=600&auto=format&fit=crop&q=60',
    foodAvailable:true, maxAttendees:0
  },
  {
    name:'Golconda Fort Night Trek',
    org:'Hyderabad Trekkers', category:'Sports',
    tags:['trekking','history','outdoor','night','heritage','adventure'],
    description:'Moonlit night trek up Golconda Fort with a historian guide narrating the fort\'s stories — from diamond trade to Aurangzeb\'s siege. Trek difficulty: moderate. Good footwear mandatory. Chai and biscuits at the summit. 10pm start.',
    targetAudience:'Adventure lovers, History buffs', location:'Golconda Fort, Hyderabad',
    lat:offset(17.3833), lng:offset(78.4011), datetime:d(4,22),
    price:'₹350', img:'https://images.unsplash.com/photo-1569409322295-af48d1de3c5e?w=600&auto=format&fit=crop&q=60',
    foodAvailable:true, maxAttendees:40
  },
  {
    name:'Dum Biryani Cooking Masterclass',
    org:'ITC Grand Kakatiya Culinary Team', category:'Workshop',
    tags:['cooking','biryani','culinary','food','hyderabadi','masterclass'],
    description:'Learn the authentic Hyderabadi dum biryani recipe from ITC\'s award-winning Executive Chef. Covers marination, dum cooking technique, the right rice, and secret spice blend. Take home your own biryani and the recipe card.',
    targetAudience:'Food lovers, Home cooks, Tourists', location:'ITC Grand Kakatiya, Begumpet, Hyderabad',
    lat:offset(17.4387), lng:offset(78.4540), datetime:d(6,11),
    price:'₹2,500', img:'https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=600&auto=format&fit=crop&q=60',
    foodAvailable:true, maxAttendees:15
  },
  {
    name:'T-Hub Demo Day — Batch 7',
    org:'T-Hub Hyderabad', category:'Business',
    tags:['startup','demo day','tech','investment','innovation','pitching'],
    description:'T-Hub Batch 7 cohort presents 15 deeptech and enterprise startups to 200+ investors and industry leaders. Sectors: Healthtech, AgriAI, Smart Infrastructure. Networking breakfast included.',
    targetAudience:'Investors, Founders, Industry leaders', location:'T-Hub, IIIT Hyderabad Campus',
    lat:offset(17.4451), lng:offset(78.3497), datetime:d(15,9),
    price:'Free', img:'https://images.unsplash.com/photo-1559136555-9303baea8ebd?w=600&auto=format&fit=crop&q=60',
    foodAvailable:true, maxAttendees:250
  },
  {
    name:'Charminar Heritage Walk & Bazaar',
    org:'Deccan Heritage Trust', category:'Festival',
    tags:['heritage','culture','history','walk','bazaar','tourism'],
    description:'Evening heritage walk around the Charminar, Laad Bazaar, and Mecca Masjid with a conservation architect narrating 400 years of history. Explore the famous bangle and pearl markets. Ends with Hyderabadi haleem and chai.',
    targetAudience:'Tourists, History lovers, Families', location:'Charminar, Old City, Hyderabad',
    lat:offset(17.3616), lng:offset(78.4747), datetime:d(2,16),
    price:'₹300', img:'https://images.unsplash.com/photo-1558642452-9d2a7deb7f62?w=600&auto=format&fit=crop&q=60',
    foodAvailable:true, maxAttendees:30
  },
  {
    name:'Carnatic Classical Music Workshop',
    org:'Swarnalatha Music Academy', category:'Music',
    tags:['carnatic','classical','music','workshop','vocal','education'],
    description:'Two-day intensive workshop on Carnatic music basics — ragas, talas, and composition. Taught by Vidushi Swarnalatha, recipient of the Sangeet Natak Akademi Award. Open to complete beginners and intermediate learners.',
    targetAudience:'Music students, Classical lovers', location:'Ravindra Bharathi, Hyderabad',
    lat:offset(17.4062), lng:offset(78.4691), datetime:d(11,9),
    price:'₹1,200', img:'https://images.unsplash.com/photo-1511192336575-5a79af67a629?w=600&auto=format&fit=crop&q=60',
    foodAvailable:false, maxAttendees:30
  },
  {
    name:'Hussain Sagar Lake Cleanup Drive',
    org:'Hyderabad Urban Forest', category:'Sports',
    tags:['environment','community','cleanup','nature','social','outdoors'],
    description:'Community lake cleanup drive at Hussain Sagar. Join 200+ volunteers for 3 hours of cleanup, followed by a tree plantation ceremony and an eco-awareness session. Gloves and tools provided. Certificate of participation.',
    targetAudience:'Students, Everyone', location:'Tank Bund, Hussain Sagar, Hyderabad',
    lat:offset(17.4282), lng:offset(78.4751), datetime:d(7,7),
    price:'Free', img:'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?w=600&auto=format&fit=crop&q=60',
    foodAvailable:true, maxAttendees:200
  },

  // ═══ CHENNAI ══════════════════════════════════════════════
  {
    name:'Chennai Music Season — Preview Night',
    org:'Music Academy Chennai', category:'Music',
    tags:['carnatic','classical','music','festival','heritage','season'],
    description:'Curtain raiser for the iconic Margazhi Music Season — four legendary artists perform 30-minute sets each: Bombay Jayashri, TM Krishna, Sudha Ragunathan, and Vijay Siva. Sabhā atmosphere, traditional setting.',
    targetAudience:'Classical music lovers', location:'Music Academy, T.T.K Road, Chennai',
    lat:offset(13.0484), lng:offset(80.2596), datetime:d(8,18),
    price:'₹500', img:'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=600&auto=format&fit=crop&q=60',
    foodAvailable:false, maxAttendees:800
  },
  {
    name:'Marina Beach Volleyball Tournament',
    org:'Tamil Nadu Volleyball Federation', category:'Sports',
    tags:['volleyball','sports','beach','tournament','fitness','youth'],
    description:'Beach volleyball tournament on the world\'s second-longest beach. Open teams of 4. Categories: Open, Women, Under-18. Prizes: ₹10,000 for open winners. Registration includes breakfast and participation tee. Sunscreen advised!',
    targetAudience:'Sports lovers, Young adults', location:'Marina Beach, Chennai',
    lat:offset(13.0506), lng:offset(80.2822), datetime:d(3,6),
    price:'₹200', img:'https://images.unsplash.com/photo-1562552476-8ac59b2a2e46?w=600&auto=format&fit=crop&q=60',
    foodAvailable:true, maxAttendees:200
  },
  {
    name:'Kollywood Screenwriters Workshop',
    org:'FEFSI & Film Chambers', category:'Workshop',
    tags:['film','screenwriting','kollywood','creative','writing','education'],
    description:'Three-day workshop on Tamil cinema screenwriting with veteran writers Suba and B. Jeyamohan. Learn story structure, dialogue, character arc, and how to pitch to producers. Limited to 25 serious participants.',
    targetAudience:'Writers, Filmmakers, Students', location:'Sri Thyagaraya College, Chennai',
    lat:offset(13.0729), lng:offset(80.2490), datetime:d(12,10),
    price:'₹1,500', img:'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=600&auto=format&fit=crop&q=60',
    foodAvailable:false, maxAttendees:25
  },
  {
    name:'Theosophical Society Forest Walk',
    org:'Theosophical Society Adyar', category:'Sports',
    tags:['nature','forest','birds','spiritual','community','outdoor'],
    description:'Guided walk through the 260-acre Adyar forest — one of the last remaining urban forests in Chennai. Spot over 100 bird species, century-old banyan trees, and the sacred Adyar river estuary. Free entry on weekends.',
    targetAudience:'Nature lovers, Families', location:'Theosophical Society, Adyar, Chennai',
    lat:offset(13.0025), lng:offset(80.2707), datetime:d(5,7),
    price:'Free', img:'https://images.unsplash.com/photo-1448375240586-882707db888b?w=600&auto=format&fit=crop&q=60',
    foodAvailable:false, maxAttendees:0
  },
  {
    name:'React Native & Flutter Hackathon',
    org:'GDG Chennai', category:'Workshop',
    tags:['mobile dev','flutter','react native','hackathon','coding','tech'],
    description:'48-hour hackathon building mobile apps for social good. Themes: Healthcare, Education, Agriculture. Teams of 2-4. Prizes: ₹50,000 first prize. Mentors from Freshworks, Zoho, and Google available throughout. Food and sleeping space provided.',
    targetAudience:'Developers, Students', location:'IIT Madras Research Park, Chennai',
    lat:offset(12.9916), lng:offset(80.2336), datetime:d(9,9),
    price:'Free', img:'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=600&auto=format&fit=crop&q=60',
    foodAvailable:true, maxAttendees:200
  },

  // ═══ KOLKATA ══════════════════════════════════════════════
  {
    name:'Kolkata International Film Festival',
    org:'KIFF', category:'Art',
    tags:['film','cinema','festival','international','art','culture'],
    description:'Screenings of 180+ films from 70 countries over 10 days at Nandan and Rabindra Sadan. Includes retrospective of Satyajit Ray, new Indian cinema section, and masterclasses with international directors. Day passes available.',
    targetAudience:'Film buffs, Students, Everyone', location:'Nandan Film Centre, Kolkata',
    lat:offset(22.5477), lng:offset(88.3426), datetime:d(11,10),
    price:'₹150', img:'https://images.unsplash.com/photo-1478720568477-152d9b164e26?w=600&auto=format&fit=crop&q=60',
    foodAvailable:false, maxAttendees:0
  },
  {
    name:'Rabindra Sangeet Evening — Victoria Memorial',
    org:'Sangeet Mahal Trust', category:'Music',
    tags:['rabindra sangeet','tagore','music','bengali','culture','heritage'],
    description:'Open-air Rabindra Sangeet performance by students of Sangeet Bhavana, Visva-Bharati, on the lawns of Victoria Memorial. The setting is magical at sunset. Bring a mat. Entry free with Victoria Memorial ticket.',
    targetAudience:'Culture lovers, Everyone', location:'Victoria Memorial, Kolkata',
    lat:offset(22.5448), lng:offset(88.3426), datetime:d(6,17),
    price:'₹50', img:'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=600&auto=format&fit=crop&q=60',
    foodAvailable:false, maxAttendees:500
  },
  {
    name:'College Street Book Crawl',
    org:'Kolkata Book Lovers Association', category:'Education',
    tags:['books','reading','literature','heritage','community','education'],
    description:'Guided book crawl through College Street — the world\'s largest second-hand book market. Expert guide reveals hidden gems, rare finds, and the stories of booksellers. Ends with debates at Coffee House over chai and misal.',
    targetAudience:'Book lovers, Students, Tourists', location:'College Street, Kolkata',
    lat:offset(22.5792), lng:offset(88.3624), datetime:d(4,10),
    price:'Free', img:'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=600&auto=format&fit=crop&q=60',
    foodAvailable:true, maxAttendees:25
  },
  {
    name:'Howrah Bridge Cycling Ride',
    org:'Kolkata Cycling Club', category:'Sports',
    tags:['cycling','sports','howrah','outdoor','community','morning'],
    description:'Early morning 25km cycling circuit from Howrah Bridge through the Maidan, along the Ganges riverside, and back. Flat route, ideal for beginners. Weekly group ride with 50+ regulars. Tea and luchis at a Howrah dhaba post-ride.',
    targetAudience:'Cyclists, All ages', location:'Howrah Bridge, Kolkata',
    lat:offset(22.5851), lng:offset(88.3468), datetime:d(1,5),
    price:'Free', img:'https://images.unsplash.com/photo-1558918664-0a4dee0af87d?w=600&auto=format&fit=crop&q=60',
    foodAvailable:true, maxAttendees:0
  },

  // ═══ PUNE ═════════════════════════════════════════════════
  {
    name:'Pune International Marathon',
    org:'Procam International', category:'Sports',
    tags:['marathon','running','sports','fitness','international'],
    description:'Annual international marathon with full (42.2km), half (21.1km), 10km, and 5km categories. AIMS-certified course through Pune\'s most scenic roads. International elite athletes, RFID timing, expo, finisher medals.',
    targetAudience:'Runners, Athletes', location:'Shivaji Nagar, Pune',
    lat:offset(18.5308), lng:offset(73.8474), datetime:d(18,5),
    price:'₹1,200', img:'https://images.unsplash.com/photo-1517649763962-0c623066013b?w=600&auto=format&fit=crop&q=60',
    foodAvailable:true, maxAttendees:15000
  },
  {
    name:'Fergusson College Open Mic Night',
    org:'FC Alumni Association', category:'Music',
    tags:['open mic','music','comedy','poetry','young','college'],
    description:'Monthly open mic at Fergusson College\'s iconic Gymkhana lawn. College students and young professionals perform music, spoken word, comedy, and acoustic sets. Register on the door. Great energy and a legendary venue.',
    targetAudience:'Students, Young adults', location:'Fergusson College, Pune',
    lat:offset(18.5288), lng:offset(73.8488), datetime:d(5,19),
    price:'Free', img:'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=600&auto=format&fit=crop&q=60',
    foodAvailable:true, maxAttendees:200
  },
  {
    name:'Lavasa Weekend Photography Retreat',
    org:'F8 Photography Club', category:'Art',
    tags:['photography','retreat','nature','art','landscape','weekend'],
    description:'Overnight photography retreat at the hill town of Lavasa. Morning fog landscapes, architectural photography, and portrait sessions with local villagers. Expert post-processing session included. Transport from Pune provided.',
    targetAudience:'Photography enthusiasts', location:'Lavasa Hill Station, near Pune',
    lat:offset(18.4024), lng:offset(73.5126), datetime:d(8,7),
    price:'₹4,500', img:'https://images.unsplash.com/photo-1452587925148-ce544e77e70d?w=600&auto=format&fit=crop&q=60',
    foodAvailable:true, maxAttendees:20
  },
  {
    name:'DevFest Pune — Google Developer Summit',
    org:'GDG Pune', category:'Workshop',
    tags:['google','tech','development','android','flutter','AI','summit'],
    description:'Pune\'s biggest dev fest with 20 sessions on Android, Flutter, Firebase, Google Cloud, and AI/ML. Workshops, codelabs, and a hackathon zone. Free to attend — register online. Food and swag included.',
    targetAudience:'Developers, Students, Tech enthusiasts', location:'Symbiosis Institute of Technology, Pune',
    lat:offset(18.5204), lng:offset(73.8567), datetime:d(13,9),
    price:'Free', img:'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=600&auto=format&fit=crop&q=60',
    foodAvailable:true, maxAttendees:500
  },

  // ═══ JAIPUR ═══════════════════════════════════════════════
  {
    name:'Jaipur Literature Festival — Evening Edition',
    org:'Teamwork Arts', category:'Education',
    tags:['literature','books','authors','jaipur','culture','writing'],
    description:'The world\'s largest literary festival — special evening edition with 12 sessions featuring international and Indian authors. Book readings, debates, cultural performances, and the iconic literary bazaar. Diggi Palace setting.',
    targetAudience:'Readers, Writers, Culture lovers', location:'Diggi Palace, Jaipur',
    lat:offset(26.9124), lng:offset(75.7873), datetime:d(20,15),
    price:'Free', img:'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=600&auto=format&fit=crop&q=60',
    foodAvailable:true, maxAttendees:0
  },
  {
    name:'Amber Fort Sunrise Yoga Session',
    org:'Rajasthan Yoga Society', category:'Sports',
    tags:['yoga','sunrise','heritage','wellness','meditation','rajasthan'],
    description:'Sunrise yoga on the ramparts of the 16th-century Amber Fort. An incomparable setting as the golden light fills the valley. 60-min hatha yoga session followed by chai and Rajasthani breakfast. Fort entry fee separate.',
    targetAudience:'Yoga lovers, Tourists', location:'Amber Fort, Jaipur',
    lat:offset(26.9855), lng:offset(75.8513), datetime:d(2,5),
    price:'₹500', img:'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=600&auto=format&fit=crop&q=60',
    foodAvailable:true, maxAttendees:30
  },
  {
    name:'Rajasthani Tie-Dye (Bandhani) Workshop',
    org:'Craft Traditions Foundation', category:'Workshop',
    tags:['craft','art','textile','bandhani','rajasthan','heritage','workshop'],
    description:'Learn the ancient Rajasthani bandhani tie-and-dye technique from a third-generation artisan family. Create your own dupattas or cushion covers using natural dyes. All materials provided. Certificate and take-home kit included.',
    targetAudience:'Art lovers, Tourists, Designers', location:'Johari Bazaar, Jaipur',
    lat:offset(26.9239), lng:offset(75.8267), datetime:d(6,10),
    price:'₹1,200', img:'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&auto=format&fit=crop&q=60',
    foodAvailable:false, maxAttendees:15
  },
  {
    name:'Pink City Cycling Heritage Tour',
    org:'Jaipur Velo Club', category:'Sports',
    tags:['cycling','heritage','jaipur','pink city','tourism','outdoor'],
    description:'3-hour cycling tour of the Pink City\'s walled city — Hawa Mahal, City Palace, Jantar Mantar, and the old bazaars at dawn before the city wakes up. Hybrid bicycles provided. Guide included. No traffic — the best way to see Jaipur.',
    targetAudience:'Tourists, Cycling lovers', location:'Hawa Mahal, Jaipur',
    lat:offset(26.9239), lng:offset(75.8267), datetime:d(3,6),
    price:'₹800', img:'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600&auto=format&fit=crop&q=60',
    foodAvailable:true, maxAttendees:20
  },

  // ═══ LUCKNOW ══════════════════════════════════════════════
  {
    name:'Lucknow Mahotsav — Cultural Evening',
    org:'UP Tourism & Lucknow Municipal Corporation', category:'Festival',
    tags:['culture','festival','lucknow','classical','music','dance','heritage'],
    description:'The grand Lucknow Mahotsav returns with 10 evenings of Thumri, Ghazal, Kathak, and Awadhi folk. Artists include Shubha Mudgal, Vidya Shah, and the Kathak Kendra ensemble. The Residency lawns as a stunning backdrop.',
    targetAudience:'Culture lovers, Tourists, Everyone', location:'Lucknow Residency Grounds',
    lat:offset(26.8690), lng:offset(80.9122), datetime:d(7,18),
    price:'₹100', img:'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=600&auto=format&fit=crop&q=60',
    foodAvailable:true, maxAttendees:0
  },
  {
    name:'Awadhi Cuisine Masterclass — The Real Dum',
    org:'Tunday Kababi Heritage Kitchen', category:'Workshop',
    tags:['food','awadhi','biryani','cooking','heritage','culinary'],
    description:'Learn authentic Awadhi dum cooking from a master chef of the 150-year-old Tunday Kababi legacy. Dishes: galouti kabab, dum biryani, nihari, and shahi tukda. Small batches of 8. Unlimited tasting included.',
    targetAudience:'Food lovers, Tourists, Home cooks', location:'Tunday Kababi, Aminabad, Lucknow',
    lat:offset(26.8528), lng:offset(80.9262), datetime:d(5,11),
    price:'₹2,200', img:'https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=600&auto=format&fit=crop&q=60',
    foodAvailable:true, maxAttendees:8
  },
  {
    name:'Janeshwar Park 10K Community Run',
    org:'Lucknow Runners Group', category:'Sports',
    tags:['running','fitness','community','sports','morning','park'],
    description:'Peaceful Sunday 10K run through Asia\'s largest urban park. Timing chips for competitive runners, fun walkers welcome. Post-run breakfast, medal ceremony, and prize distribution. Organized monthly.',
    targetAudience:'Runners, Fitness lovers, All ages', location:'Janeshwar Mishra Park, Lucknow',
    lat:offset(26.8571), lng:offset(80.9420), datetime:d(1,6),
    price:'₹150', img:'https://images.unsplash.com/photo-1513593771513-7b58b6c4af38?w=600&auto=format&fit=crop&q=60',
    foodAvailable:true, maxAttendees:500
  },
  {
    name:'Tech Lucknow — AI for Startups',
    org:'UP Startup Policy & T-Hub Collaboration', category:'Business',
    tags:['tech','AI','startup','lucknow','networking','entrepreneurship'],
    description:'Full-day conference on leveraging AI tools for early-stage startups. Sessions on GPT APIs, image generation for marketing, AI-based customer support, and using AI to cut costs. 10 speakers from IIT-Bombay, IIM-Lucknow, and top Delhi startups.',
    targetAudience:'Entrepreneurs, Students, Professionals', location:'Sahara Ganj Mall Convention Hall, Lucknow',
    lat:offset(26.8560), lng:offset(80.9478), datetime:d(16,9),
    price:'₹299', img:'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=600&auto=format&fit=crop&q=60',
    foodAvailable:true, maxAttendees:300
  },
  {
    name:'Imambara Night Photography Tour',
    org:'Lucknow Photo Collective', category:'Art',
    tags:['photography','heritage','imambara','night','architecture','lucknow'],
    description:'Guided night photography tour of Bara Imambara and Rumi Darwaza during the magical golden hour and into blue hour. Professional photographer assists with settings for architectural photography. Maximum 15 participants.',
    targetAudience:'Photographers, Tourists', location:'Bara Imambara, Lucknow',
    lat:offset(26.8727), lng:offset(80.9122), datetime:d(4,17),
    price:'₹500', img:'https://images.unsplash.com/photo-1452587925148-ce544e77e70d?w=600&auto=format&fit=crop&q=60',
    foodAvailable:false, maxAttendees:15
  },

  // ═══ AHMEDABAD ════════════════════════════════════════════
  {
    name:'Ahmedabad International Kite Festival',
    org:'Gujarat Tourism', category:'Festival',
    tags:['kite','festival','makar sankranti','culture','gujarat','family'],
    description:'The world\'s biggest kite festival turns the Ahmedabad sky into a canvas of colour. Professional kite-makers from China, Japan, Indonesia, and Brazil compete alongside Gujarati artisans. Rooftop viewing packages available.',
    targetAudience:'Families, Tourists, Everyone', location:'Sabarmati Riverfront, Ahmedabad',
    lat:offset(23.0617), lng:offset(72.5724), datetime:d(25,8),
    price:'Free', img:'https://images.unsplash.com/photo-1529408686214-b48b8532f72c?w=600&auto=format&fit=crop&q=60',
    foodAvailable:true, maxAttendees:0
  },
  {
    name:'Pols of Ahmedabad Heritage Walk',
    org:'CRUTA Foundation', category:'Festival',
    tags:['heritage','architecture','history','walk','community','culture'],
    description:'Walk through the UNESCO World Heritage lanes (pols) of Old Ahmedabad with a conservation architect. Discover intricate wooden havelis, community water stepwells, and 600-year-old urban planning wisdom still intact.',
    targetAudience:'Architecture lovers, Tourists', location:'Bhadra Fort, Old City, Ahmedabad',
    lat:offset(23.0225), lng:offset(72.5805), datetime:d(3,8),
    price:'₹200', img:'https://images.unsplash.com/photo-1558642452-9d2a7deb7f62?w=600&auto=format&fit=crop&q=60',
    foodAvailable:false, maxAttendees:25
  },
  {
    name:'Navratri Garba Workshop',
    org:'Ahmedabad Garba Academy', category:'Workshop',
    tags:['garba','navratri','dance','gujarati','workshop','festival'],
    description:'Learn the authentic Gujarati garba and dandiya dance steps before Navratri season. Two levels: beginners and intermediate. 3-hour session with live dhol accompaniment. Traditional chaniya choli recommended.',
    targetAudience:'Dance lovers, All ages', location:'Town Hall, Ellis Bridge, Ahmedabad',
    lat:offset(23.0269), lng:offset(72.5637), datetime:d(10,18),
    price:'₹400', img:'https://images.unsplash.com/photo-1547153760-18fc86324498?w=600&auto=format&fit=crop&q=60',
    foodAvailable:false, maxAttendees:80
  },
  {
    name:'IIMA Case Study Competition — Open Day',
    org:'IIM Ahmedabad', category:'Education',
    tags:['management','case study','competition','IIM','education','career'],
    description:'Annual open case study competition for MBA students and working professionals. Real business cases from FMCG, tech, and infrastructure sectors. Top 3 teams win cash prizes and direct interview slots with Fortune 500 companies.',
    targetAudience:'MBA students, Business professionals', location:'IIM Ahmedabad Campus',
    lat:offset(23.0369), lng:offset(72.5265), datetime:d(14,9),
    price:'₹500', img:'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=600&auto=format&fit=crop&q=60',
    foodAvailable:true, maxAttendees:200
  },
];

// ── Attach fake creatorEmail for seeded events ──────────────
const FINAL_EVENTS = EVENTS.map((e, i) => ({
  ...e,
  creatorEmail: 'seed@socialize.app',
  creatorName:  'Socialize Team',
  isActive: true,
  lat: e.lat, lng: e.lng
}));

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅  MongoDB connected');

    const force = process.argv.includes('--force');

    if (force) {
      await Event.deleteMany({ creatorEmail: 'seed@socialize.app' });
      console.log('🗑️   Cleared existing seeded events');
    }

    const existing = await Event.countDocuments({ creatorEmail: 'seed@socialize.app' });
    if (existing > 6 && !force) {
      console.log(`ℹ️   ${existing} seeded events already exist. Use --force to re-seed.`);
      process.exit(0);
    }

    await Event.insertMany(FINAL_EVENTS);
    console.log(`🌱  Seeded ${FINAL_EVENTS.length} events across 10 cities!`);

    const total = await Event.countDocuments();
    console.log(`📊  Total events in DB: ${total}`);

    process.exit(0);
  } catch (err) {
    console.error('❌  Seed error:', err.message);
    process.exit(1);
  }
}

seed();
