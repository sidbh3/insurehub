// Cloudinary config stub: graceful fallback to local path when no creds.
const config = require('../config');
let cloudinary = null;
if (config.cloudinary.cloudName && config.cloudinary.apiKey) {
  try { cloudinary = require('cloudinary').v2; cloudinary.config({ cloud_name: config.cloudinary.cloudName, api_key: config.cloudinary.apiKey, api_secret: config.cloudinary.apiSecret }); }
  catch (e) { console.warn('[cloudinary] init failed, using local fallback:', e.message); }
}
async function uploadFile(filePath, folder = 'insurehub') {
  if (!cloudinary) { console.log('[cloudinary stub] no credentials — returning local path', filePath); return { url: filePath, local: true }; }
  const res = await cloudinary.uploader.upload(filePath, { folder });
  return { url: res.secure_url, publicId: res.public_id };
}
module.exports = { uploadFile, cloudinary };
