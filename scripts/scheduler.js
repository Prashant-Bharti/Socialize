/**
 * SOCIALIZE — Auto Sync Scheduler
 * Runs automatically on a schedule to keep events fresh.
 * Add to your server.js OR run as a separate process.
 *
 * SETUP:  npm install node-cron
 *
 * SCHEDULES:
 *   - Every 6 hours:  fetch new Eventbrite events
 *   - Every Sunday:   clean up past events older than 30 days
 *   - Every midnight: deactivate events that have passed
 *
 * TO ADD TO server.js:
 *   require('./src/utils/scheduler');  // Add this line near the top
 */
require('./scripts/scheduler');

const cron  = require('node-cron');
const Event = require('../src/models/Event');

// Run a child process for sync scripts
const { spawn } = require('child_process');
const path = require('path');

function runScript(scriptName) {
  return new Promise((resolve, reject) => {
    const child = spawn('node', [path.join(__dirname, scriptName)], {
      stdio: 'inherit', env: process.env
    });
    child.on('close', code => code === 0 ? resolve() : reject(new Error(`Script exited with code ${code}`)));
  });
}

// ── Every 6 hours: sync Eventbrite ─────────────────────────
cron.schedule('0 */6 * * *', async () => {
  console.log('⏰  [Scheduler] Running Eventbrite sync…');
  try { await runScript('eventbriteSync.js'); }
  catch (err) { console.error('[Scheduler] Eventbrite sync error:', err.message); }
});

// ── Every midnight: deactivate past events ──────────────────
cron.schedule('0 0 * * *', async () => {
  console.log('⏰  [Scheduler] Deactivating past events…');
  try {
    const result = await Event.updateMany(
      { datetime: { $lt: new Date() }, isActive: true },
      { $set: { isActive: false } }
    );
    console.log(`✅  Deactivated ${result.modifiedCount} past events`);
  } catch (err) { console.error('[Scheduler] Deactivation error:', err.message); }
});

// ── Every Sunday 3am: hard-delete events older than 60 days ─
cron.schedule('0 3 * * 0', async () => {
  console.log('⏰  [Scheduler] Cleaning old events…');
  try {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - 60);
    const result = await Event.deleteMany({
      datetime: { $lt: cutoff },
      creatorEmail: { $in: ['seed@socialize.app','eventbrite@socialize.app','scraper@socialize.app'] }
    });
    console.log(`✅  Deleted ${result.deletedCount} old auto-imported events`);
  } catch (err) { console.error('[Scheduler] Cleanup error:', err.message); }
});

console.log('⏰  Scheduler running (Eventbrite sync every 6h, cleanup daily)');

module.exports = {};
