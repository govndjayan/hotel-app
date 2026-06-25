const mongoose = require('mongoose')

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password_hash: { type: String, required: true },
  role: { type: String, enum: ['guest', 'staff', 'admin'], default: 'guest' },
  created_at: { type: Date, default: Date.now }
})

module.exports = mongoose.models.User || mongoose.model('User', userSchema)