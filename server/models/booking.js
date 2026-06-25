const mongoose = require('mongoose')

const bookingSchema = new mongoose.Schema({
  guest: {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'user', required: true },
    name: { type: String, required: true },
    email: { type: String, required: true }
  },
  room: {
    roomId: { type: mongoose.Schema.Types.ObjectId, ref: 'room', required: true },
    room_number: { type: String, required: true },
    type: { type: String, required: true },
    price_per_night: { type: Number, required: true }
  },
  check_in: { type: Date, required: true },
  check_out: { type: Date, required: true },
  nights: { type: Number, required: true },
  total_amount: { type: Number, required: true },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'cancelled', 'completed'],
    default: 'pending'
  },
  payment: {
    razorpay_order_id: String,
    razorpay_payment_id: String,
    status: { type: String, enum: ['pending', 'paid', 'refunded'], default: 'pending' },
    paid_at: Date
  },
  audit_logs: [{
    action: String,
    performed_by: { type: mongoose.Schema.Types.ObjectId, ref: 'user' },
    at: { type: Date, default: Date.now }
  }],
  created_at: { type: Date, default: Date.now }
})

// The availability check index — speeds up the overlap query dramatically
bookingSchema.index({ 'room.roomId': 1, check_in: 1, check_out: 1 })

module.exports = mongoose.models.Booking || mongoose.model('Booking', bookingSchema)