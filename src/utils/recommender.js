/**
 * SOCIALIZE AI Recommendation Engine
 * Uses TF-IDF cosine similarity to match user interests with event content.
 * No external NLP libraries — pure JavaScript.
 */

const STOPWORDS = new Set([
  'the','a','an','is','it','in','on','at','to','for','of','and','or','but',
  'not','with','this','that','are','was','be','have','has','will','do','did',
  'from','by','as','we','you','i','he','she','they','our','your','his','her',
  'its','been','being','had','would','could','should','may','might','shall',
  'can','get','got','let','use','used','also','more','most','some','any','all',
  'one','two','new','old','big','good','great','best','just','now','even',
  'want','like','make','come','go','see','know','take','give','find','think',
  'about','there','their','them','these','those','than','then','here','when',
  'where','who','how','what','which','into','over','after','before','out','up'
]);

// ── Tokenise a string into clean, filtered terms ─────────────
function tokenize(text) {
  if (!text) return [];
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(t => t.length > 2 && !STOPWORDS.has(t));
}

// ── Term Frequency map for a token array ─────────────────────
function buildTF(tokens) {
  const tf = {};
  tokens.forEach(t => { tf[t] = (tf[t] || 0) + 1; });
  const total = tokens.length || 1;
  Object.keys(tf).forEach(k => { tf[k] /= total; });
  return tf;
}

// ── Inverse Document Frequency over a corpus of token arrays ─
function buildIDF(corpus) {
  const N  = corpus.length;
  const df = {};
  corpus.forEach(tokens => {
    new Set(tokens).forEach(t => { df[t] = (df[t] || 0) + 1; });
  });
  const idf = {};
  Object.keys(df).forEach(t => {
    idf[t] = Math.log((N + 1) / (df[t] + 1)) + 1;   // Smooth IDF
  });
  return idf;
}

// ── TF-IDF vector ────────────────────────────────────────────
function buildTFIDF(tf, idf) {
  const vec = {};
  Object.keys(tf).forEach(t => {
    vec[t] = tf[t] * (idf[t] || 1);
  });
  return vec;
}

// ── Cosine similarity between two TF-IDF vectors ─────────────
function cosine(v1, v2) {
  const terms = new Set([...Object.keys(v1), ...Object.keys(v2)]);
  let dot = 0, mag1 = 0, mag2 = 0;
  terms.forEach(t => {
    const a = v1[t] || 0;
    const b = v2[t] || 0;
    dot  += a * b;
    mag1 += a * a;
    mag2 += b * b;
  });
  const mag = Math.sqrt(mag1) * Math.sqrt(mag2);
  return mag > 0 ? dot / mag : 0;
}

// ── Haversine distance (km) between two lat/lng pairs ────────
function haversine(lat1, lon1, lat2, lon2) {
  if (lat1 == null || lat2 == null) return 9999;
  const R  = 6371;
  const dL = (lat2 - lat1) * Math.PI / 180;
  const dO = (lon2 - lon1) * Math.PI / 180;
  const a  = Math.sin(dL/2)**2 +
             Math.cos(lat1*Math.PI/180) * Math.cos(lat2*Math.PI/180) * Math.sin(dO/2)**2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
}

// ── Main recommendation function ─────────────────────────────
/**
 * @param {Object} user  - User document from MongoDB
 * @param {Array}  events - Array of Event documents from MongoDB
 * @returns {Array} Events sorted by combined AI score, with score metadata
 */
function getRecommendations(user, events) {
  if (!events || events.length === 0) return [];

  // Build user profile text from interests, work, city, bio
  const userText = [
    ...(Array.isArray(user.interest) ? user.interest : []),
    user.work  || '',
    user.city  || '',
    user.bio   || ''
  ].join(' ');

  const userTokens = tokenize(userText);

  // Build corpus: [userTokens, ...eventTokens]
  const eventTokenArrays = events.map(ev => tokenize([
    ev.name, ev.description, ev.category,
    ...(Array.isArray(ev.tags) ? ev.tags : []),
    ev.targetAudience || ''
  ].join(' ')));

  const corpus = [userTokens, ...eventTokenArrays];
  const idf    = buildIDF(corpus);

  const userVec  = buildTFIDF(buildTF(userTokens), idf);
  const now      = Date.now();
  const maxMs    = 60 * 24 * 60 * 60 * 1000;  // 60 days window for recency score

  const scored = events.map((ev, i) => {
    // 1. Content similarity (TF-IDF cosine) — 50%
    const eventVec     = buildTFIDF(buildTF(eventTokenArrays[i]), idf);
    const contentScore = cosine(userVec, eventVec);

    // 2. Location proximity — 30%
    const distKm       = haversine(user.lat, user.lng, ev.lat, ev.lng);
    const locationScore = Math.max(0, 1 - distKm / 200);   // Within 200km = full score

    // 3. Recency (upcoming events get higher score) — 20%
    const msUntilEvent  = new Date(ev.datetime) - now;
    const recencyScore  = msUntilEvent > 0
      ? Math.max(0, 1 - msUntilEvent / maxMs)
      : 0;  // Past events score 0

    const finalScore = (
      0.50 * contentScore +
      0.30 * locationScore +
      0.20 * recencyScore
    );

    return {
      ...ev.toObject(),
      _score:          +finalScore.toFixed(4),
      _contentScore:   +contentScore.toFixed(4),
      _locationScore:  +locationScore.toFixed(4),
      _distanceKm:     +distKm.toFixed(1),
      isRecommended:   contentScore > 0.08,  // Flag for "✨ For You" ribbon
    };
  });

  // Sort: recommended first, then by score, exclude past events
  return scored
    .filter(e => new Date(e.datetime) > new Date())
    .sort((a, b) => b._score - a._score);
}

module.exports = { getRecommendations };
