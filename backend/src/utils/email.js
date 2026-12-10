// Nodemailer stub: logs to console when no SMTP creds are configured.
const nodemailer = require('nodemailer');
const config = require('../config');
let transporter = null;
if (config.smtp.host && config.smtp.user) {
  transporter = nodemailer.createTransport({ host: config.smtp.host, port: config.smtp.port, secure: config.smtp.port === 465, auth: { user: config.smtp.user, pass: config.smtp.pass } });
}
async function sendEmail({ to, subject, text, html }) {
  const msg = { from: config.smtp.from, to, subject, text: text || html, html };
  if (!transporter) { console.log('[email stub]', JSON.stringify(msg)); return { stub: true, ...msg }; }
  try { const info = await transporter.sendMail(msg); console.log('[email] sent', info.messageId); return info; }
  catch (e) { console.warn('[email] send failed, logged instead:', e.message, JSON.stringify(msg)); return { stub: true, error: e.message }; }
}
module.exports = { sendEmail };
