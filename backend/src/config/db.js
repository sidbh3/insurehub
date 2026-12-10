const mongoose = require('mongoose');
const config = require('./index');
let connected = false;
async function connectDB() {
  if (!config.mongoUri) {
    console.warn('[DB] MONGO_URI not set — running in in-memory/sample mode (no MongoDB).');
    return false;
  }
  try {
    await mongoose.connect(config.mongoUri, { serverSelectionTimeoutMS: 5000 });
    connected = true;
    console.log('[DB] Connected to MongoDB');
    return true;
  } catch (err) {
    console.warn('[DB] MongoDB unreachable — running in in-memory/sample mode:', err.message);
    connected = false;
    return false;
  }
}
function isConnected() { return connected && mongoose.connection.readyState === 1; }
module.exports = { connectDB, isConnected, mongoose };
