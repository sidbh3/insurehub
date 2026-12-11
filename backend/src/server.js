const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const config = require('./config');
const { connectDB, isConnected } = require('./config/db');
const { errorHandler, notFound } = require('./middleware/errorHandler');

const app = express();
app.use(helmet());
// CORS fix: allow the configured frontend origin(s), localhost dev origins,
// and any *.vercel.app deployment (production + previews) so the Vercel
// frontend never gets blocked by a hard-coded single origin. Requests with
// no Origin (curl / server-to-server) are allowed; credentials stay on.
const allowedOrigins = new Set([
  ...config.clientUrls,
  'http://localhost:3000',
  'http://localhost:5173',
  'https://insurehub-gules.vercel.app',
]);
app.use(cors({
  origin: (origin, cb) => {
    if (!origin) return cb(null, true);
    if (allowedOrigins.has(origin)) return cb(null, true);
    try {
      const host = new URL(origin).hostname;
      if (host.endsWith('.vercel.app')) return cb(null, true);
    } catch { /* fall through to deny */ }
    return cb(null, false);
  },
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 300, standardHeaders: true, legacyHeaders: false }));
app.use('/api/auth', rateLimit({ windowMs: 15 * 60 * 1000, max: 100 }));

app.get('/api/health', (req, res) => res.json({ status: 'ok', mode: isConnected() ? 'mongodb' : 'in-memory', timestamp: new Date().toISOString() }));
app.get('/', (req, res) => res.json({ name: 'InsureHub API', status: 'ok', mode: isConnected() ? 'mongodb' : 'in-memory' }));

app.use('/api/auth', require('./routes/auth'));
app.use('/api/users', require('./routes/users'));
app.use('/api/providers', require('./routes/providers'));
app.use('/api/plans', require('./routes/plans'));
app.use('/api/quotations', require('./routes/quotations'));
app.use('/api/compare', require('./routes/compare'));
app.use('/api/policies', require('./routes/policies'));
app.use('/api/payments', require('./routes/payments'));
app.use('/api/claims', require('./routes/claims'));
app.use('/api/renewals', require('./routes/renewals'));
app.use('/api/agents', require('./routes/agents'));
app.use('/api/leads', require('./routes/leads'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/notifications', require('./routes/notifications'));
app.use('/api/chatbot', require('./routes/chatbot'));

app.use(notFound);
app.use(errorHandler);

async function start() {
  await connectDB();
  // Auto-seed the plan catalogue when MongoDB is connected but empty
  // (Render free plan has no shell, so there is no other way to seed).
  try { if (isConnected()) await require('./seed').ensureSeeded(); } catch (e) { console.warn('[seed] Auto-seed skipped:', e.message); }
  app.listen(config.port, () => console.log(`[server] InsureHub API on http://localhost:${config.port} (mode: ${isConnected() ? 'mongodb' : 'in-memory'})`));
}
if (require.main === module) start().catch(e => { console.error(e); process.exit(1); });
module.exports = app;
