const express = require('express')
const Room = require('../models/room')
const Booking = require('../models/booking')
const { protect, requireRole } = require('../middleware/auth')
const router = express.Router()

// Guest: search available rooms by date
router.get('/search', async (req, res) => {
  const { check_in, check_out } = req.query
  if (!check_in || !check_out) {
    return res.status(400).json({ error: 'check_in and check_out required' })
  }
  try {
    

    // Find room IDs that are already booked for these dates
    const bookedRooms = await Booking.distinct('room.roomId', {
      status: { $in: ['confirmed', 'pending'] },
      check_in: { $lt: new Date(check_out) },
      check_out: { $gt: new Date(check_in) }
    })

    // Return rooms not in that list
    const rooms = await Room.find({
      status: 'available',
      _id: { $nin: bookedRooms }
    })
    res.json(rooms)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// Staff/Admin: get all rooms
router.get('/', protect, requireRole('staff', 'admin'), async (req, res) => {
  try {
    const rooms = await Room.find().sort({ room_number: 1 })
    res.json(rooms)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// Admin: add a room
router.post('/', protect, requireRole('admin'), async (req, res) => {
  try {
    const room = await Room.create(req.body)
    res.json(room)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// Staff/Admin: update room status
router.put('/:id/status', protect, requireRole('staff', 'admin'), async (req, res) => {
  try {
    const room = await Room.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true }
    )
    res.json(room)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

module.exports = router