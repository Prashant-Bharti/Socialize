const QRCode = require('qrcode');

/**
 * Generate a QR code as a Base64 PNG data URL.
 * The QR encodes a JSON string with ticket and event info.
 */
async function generateTicketQR({ ticketToken, eventId, userId, eventName }) {
  const payload = JSON.stringify({
    token: ticketToken,
    event: eventId,
    user:  userId,
    name:  eventName,
    platform: 'SOCIALIZE'
  });

  try {
    const dataUrl = await QRCode.toDataURL(payload, {
      errorCorrectionLevel: 'H',
      width: 300,
      margin: 2,
      color: { dark: '#312e81', light: '#ffffff' }  // Indigo on white
    });
    return dataUrl;
  } catch (err) {
    console.error('QR generation failed:', err);
    return null;
  }
}

/**
 * Generate a unique ticket token
 * Format: SOC-{eventId_last6}-{userId_last6}-{timestamp_base36}
 */
function generateTicketToken(eventId, userId) {
  const ts = Date.now().toString(36).toUpperCase();
  const e  = String(eventId).slice(-6).toUpperCase();
  const u  = String(userId).slice(-6).toUpperCase();
  return `SOC-${e}-${u}-${ts}`;
}

module.exports = { generateTicketQR, generateTicketToken };
