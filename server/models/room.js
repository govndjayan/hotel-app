const mongoose = require('mongoose')

const roomSchema = new mongoose.Schema({
  room_number: { type: String, required: true, unique: true },
  type: { type: String, enum: ['single', 'double', 'suite'], required: true },
  price_per_night: { type: Number, required: true },
  status: { type: String, enum: ['available', 'occupied', 'maintenance'], default: 'available' },
  capacity: { type: Number, required: true }
})

module.exports = mongoose.models.Room || mongoose.model('Room', roomSchema)