require('dotenv').config();
module.exports = {
  port: parseInt(process.env.PORT || '5000', 10),
  mongoUri: process.env.MONGO_URI || '',
  jwtAccessSecret: process.env.JWT_ACCESS_SECRET || 'dev-access-secret-change-me',
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET || 'dev-refresh-secret-change-me',
  jwtAccessExpires: '15m',
  jwtRefreshExpires: '7d',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:3000',
  // Comma-separated allowlist, e.g. https://insurehub-gules.vercel.app,https://insurehub-xyz.vercel.app
  // Vercel preview/production domains (*.vercel.app) are also allowed in server.js.
  clientUrls: (process.env.CLIENT_URLS || process.env.CLIENT_URL || 'http://localhost:3000')
    .split(',').map((s) => s.trim()).filter(Boolean),
  razorpayKeyId: process.env.RAZORPAY_KEY_ID || 'rzp_test_PLACEHOLDER',
  razorpayKeySecret: process.env.RAZORPAY_KEY_SECRET || 'PLACEHOLDER',
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
    apiKey: process.env.CLOUDINARY_API_KEY || '',
    apiSecret: process.env.CLOUDINARY_API_SECRET || '',
  },
  smtp: {
    host: process.env.SMTP_HOST || '',
    port: parseInt(process.env.SMTP_PORT || '587', 10),
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
    from: process.env.SMTP_FROM || 'noreply@insurehub.in',
  },
};
