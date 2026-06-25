const express = require('express')
const Booking = require('../models/booking')
const Room = require('../models/room')
const { protect, requireRole } = require('../middleware/auth')
const router = express.Router()

// Guest: create booking
router.post('/', protect, requireRole('guest'), async (req, res) => {
  const { room_id, check_in, check_out } = req.body
  try {
    const room = await Room.findById(room_id)
    if (!room || room.status !== 'available') {
      return res.status(400).json({ error: 'Room not available' })
    }

    // Check for overlapping bookings
    const overlap = await Booking.findOne({
      'room.roomId': room._id,
      status: { $in: ['confirmed', 'pending'] },
      check_in: { $lt: new Date(check_out) },
      check_out: { $gt: new Date(check_in) }
    })

    if (overlap) {
      return res.status(400).json({ error: 'Room already booked for these dates' })
    }

    const nights = Math.ceil(
      (new Date(check_out) - new Date(check_in)) / (1000 * 60 * 60 * 24)
    )

    const booking = await Booking.create({
      guest: {
        userId: req.user.id,
        name: req.user.name,
        email: req.user.email
      },
      room: {
        roomId: room._id,
        room_number: room.room_number,
        type: room.type,
        price_per_night: room.price_per_night
      },
      check_in: new Date(check_in),
      check_out: new Date(check_out),
      nights,
      total_amount: nights * room.price_per_night,
      audit_logs: [{ action: 'booking_created', performed_by: req.user.id }]
    })

    res.json(booking)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// Guest: view own bookings
router.get('/my', protect, requireRole('guest'), async (req, res) => {
  try {
    const bookings = await Booking.find({ 'guest.userId': req.user.id })
      .sort({ created_at: -1 })
    res.json(bookings)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// Staff/Admin: view all bookings
router.get('/', protect, requireRole('staff', 'admin'), async (req, res) => {
  try {
    const bookings = await Booking.find().sort({ created_at: -1 })
    res.json(bookings)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// Guest: cancel booking
router.put('/:id/cancel', protect, requireRole('guest'), async (req, res) => {
  try {
    const booking = await Booking.findOneAndUpdate(
      { _id: req.params.id, 'guest.userId': req.user.id },
      {
        status: 'cancelled',
        $push: {
          audit_logs: { action: 'booking_cancelled', performed_by: req.user.id }
        }
      },
      { new: true }
    )
    if (!booking) return res.status(404).json({ error: 'Booking not found' })
    res.json(booking)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

module.exports = router