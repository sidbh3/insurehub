const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const userSchema = new mongoose.Schema({
  name: { type: String, required: [true,'Name is required'], trim: true },
  email: { type: String, required: [true,'Email is required'], unique: true, lowercase: true, trim: true, match: [/^\S+@\S+\.\S+$/, 'Invalid email'] },
  password: { type: String, required: true, minlength: 6, select: false },
  phone: { type: String, trim: true },
  role: { type: String, enum: ['customer','admin','agent'], default: 'customer' },
  address: { type: String, trim: true },
  familyMembers: [{ name: String, relation: String, age: Number }],
}, { timestamps: true });
userSchema.pre('save', async function(next){ if(!this.isModified('password')) return next(); this.password = await bcrypt.hash(this.password, 10); next(); });
userSchema.methods.comparePassword = function(pw){ return bcrypt.compare(pw, this.password); };
userSchema.methods.toJSON = function(){ const o=this.toObject(); delete o.password; return o; };
module.exports = mongoose.model('User', userSchema);
