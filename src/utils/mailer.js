/**
 * SOCIALIZE — Email Mailer Utility (Optional)
 *
 * To enable emails:
 *   1. Add to .env:  EMAIL_USER=you@gmail.com   EMAIL_PASS=your_app_password
 *   2. In Gmail: Settings → Security → App Passwords → generate one
 *   3. In your routes, import and call sendTicketConfirmation(...)
 *
 * If env vars are missing, emails are silently skipped — nothing breaks.
 */

const nodemailer = require('nodemailer');

// Build transporter (returns null if not configured)
function getTransporter() {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) return null;
  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
}

/**
 * Send ticket confirmation email after booking
 * @param {Object} ticket  - Ticket document from MongoDB
 * @param {Object} event   - Event document from MongoDB
 */
async function sendTicketConfirmation(ticket, event) {
  const transporter = getTransporter();
  if (!transporter) return;  // Email not configured — skip silently

  const eventDate = new Date(ticket.eventDate).toLocaleString('en-IN', {
    day: 'numeric', month: 'long', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  });

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <style>
        body { font-family: 'Helvetica Neue', sans-serif; background: #f8fafc; margin:0; padding:20px; }
        .card { background:white; border-radius:16px; max-width:500px; margin:0 auto; overflow:hidden; box-shadow:0 4px 20px rgba(0,0,0,0.08); }
        .header { background:linear-gradient(135deg,#312e81,#4f46e5); padding:32px 24px; text-align:center; color:white; }
        .header h1 { margin:0; font-size:24px; font-weight:800; }
        .header p  { margin:8px 0 0; color:#c7d2fe; font-size:14px; }
        .body { padding:28px 24px; }
        .event-name { font-size:20px; font-weight:700; color:#1e1b4b; margin-bottom:16px; }
        .info-row { display:flex; gap:10px; align-items:flex-start; margin-bottom:10px; font-size:14px; color:#4b5563; }
        .divider { border:none; border-top:2px dashed #e5e7eb; margin:20px 0; }
        .qr-section { text-align:center; padding:16px 0; }
        .qr-section img { width:180px; height:180px; border:4px solid #e0e7ff; border-radius:12px; }
        .token { font-family:monospace; font-size:12px; color:#4f46e5; background:#eef2ff; padding:6px 12px; border-radius:6px; display:inline-block; margin-top:8px; }
        .footer { background:#f8fafc; padding:16px 24px; text-align:center; font-size:12px; color:#9ca3af; border-top:1px solid #f1f5f9; }
        .btn { display:inline-block; background:#4f46e5; color:white; font-weight:700; padding:12px 28px; border-radius:10px; text-decoration:none; margin-top:16px; font-size:14px; }
      </style>
    </head>
    <body>
      <div class="card">
        <div class="header">
          <h1>🎉 You're Confirmed!</h1>
          <p>Your ticket for <strong>${ticket.eventName}</strong> is booked.</p>
        </div>
        <div class="body">
          <div class="event-name">${ticket.eventName}</div>
          <div class="info-row"><span>📅</span><span>${eventDate}</span></div>
          <div class="info-row"><span>📍</span><span>${ticket.eventLocation || 'See event details'}</span></div>
          <div class="info-row"><span>👤</span><span>${ticket.userName}</span></div>
          <hr class="divider">
          <div class="qr-section">
            <p style="color:#6b7280;font-size:13px;margin-bottom:12px;">Show this QR code at the entrance</p>
            ${ticket.qrCode ? `<img src="${ticket.qrCode}" alt="QR Ticket">` : '<p style="color:#9ca3af">QR code — view in app</p>'}
            <br><span class="token">${ticket.ticketToken}</span>
          </div>
          <div style="text-align:center;margin-top:20px;">
            <a href="${process.env.APP_URL || 'http://localhost:3000'}/ticket.html?id=${ticket._id}" class="btn">View Full Ticket →</a>
          </div>
        </div>
        <div class="footer">
          Issued by Socialize · This ticket is non-transferable.
        </div>
      </div>
    </body>
    </html>`;

  try {
    await transporter.sendMail({
      from:    `"Socialize 🎫" <${process.env.EMAIL_USER}>`,
      to:      ticket.userEmail,
      subject: `Your ticket for ${ticket.eventName} ✅`,
      html,
    });
    console.log(`📧  Confirmation email sent to ${ticket.userEmail}`);
  } catch (err) {
    console.error('Email send failed (non-critical):', err.message);
  }
}

/**
 * Send a welcome email on registration
 */
async function sendWelcomeEmail(user) {
  const transporter = getTransporter();
  if (!transporter) return;

  try {
    await transporter.sendMail({
      from:    `"Socialize 🎉" <${process.env.EMAIL_USER}>`,
      to:      user.email,
      subject: `Welcome to Socialize, ${user.name.split(' ')[0]}! 🚀`,
      html: `
        <div style="font-family:sans-serif;max-width:500px;margin:0 auto;padding:20px">
          <h2 style="color:#312e81">Hey ${user.name.split(' ')[0]}, welcome aboard! 🎊</h2>
          <p style="color:#4b5563">You've just joined <strong>Socialize</strong> — the AI-powered platform for discovering and hosting local events.</p>
          <p style="color:#4b5563">Your interests have been saved: <strong>${(user.interest||[]).join(', ') || 'None set yet'}</strong>. Our AI will use these to find events you'll love.</p>
          <a href="${process.env.APP_URL || 'http://localhost:3000'}/main.html"
            style="display:inline-block;background:#4f46e5;color:white;padding:12px 24px;border-radius:10px;text-decoration:none;font-weight:700;margin-top:16px">
            Discover Events →
          </a>
          <p style="color:#9ca3af;font-size:12px;margin-top:24px">© 2025 Socialize</p>
        </div>`,
    });
    console.log(`📧  Welcome email sent to ${user.email}`);
  } catch (err) {
    console.error('Welcome email failed (non-critical):', err.message);
  }
}

module.exports = { sendTicketConfirmation, sendWelcomeEmail };
