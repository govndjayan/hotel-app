const express = require('express')
const Razorpay = require('razorpay')
const crypto = require('crypto')
const nodemailer = require('nodemailer')
const Booking = require('../models/booking')
const { protect, requireRole } = require('../middleware/auth')
const router = express.Router()

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET
})

// Email transporter
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
})

async function sendConfirmationEmail(booking) {
  await transporter.sendMail({
    from: process.env.EMAIL_USER,
    to: booking.guest.email,
    subject: 'Booking Confirmed — Hotel App',
    html: `
      <h2>Booking Confirmed!</h2>
      <p>Dear ${booking.guest.name},</p>
      <p>Your booking has been confirmed.</p>
      <table>
        <tr><td><b>Room</b></td><td>${booking.room.room_number} (${booking.room.type})</td></tr>
        <tr><td><b>Check-in</b></td><td>${new Date(booking.check_in).toDateString()}</td></tr>
        <tr><td><b>Check-out</b></td><td>${new Date(booking.check_out).toDateString()}</td></tr>
        <tr><td><b>Nights</b></td><td>${booking.nights}</td></tr>
        <tr><td><b>Total Paid</b></td><td>₹${booking.total_amount}</td></tr>
      </table>
      <p>Thank you for choosing us!</p>
    `
  })
}

// Step 1: Create Razorpay order
router.post('/create-order', protect, requireRole('guest'), async (req, res) => {
  const { booking_id } = req.body
  try {
    const booking = await Booking.findById(booking_id)
    if (!booking) return res.status(404).json({ error: 'Booking not found' })
    if (booking.guest.userId.toString() !== req.user.id) {
      return res.status(403).json({ error: 'Not your booking' })
    }

    const order = await razorpay.orders.create({
      amount: booking.total_amount * 100, // Razorpay takes paise
      currency: 'INR',
      receipt: `receipt_${booking._id}`
    })

    // Save order ID to booking
    await Booking.findByIdAndUpdate(booking_id, {
      'payment.razorpay_order_id': order.id,
      $push: { audit_logs: { action: 'payment_initiated', performed_by: req.user.id } }
    })

    res.json({
      order_id: order.id,
      amount: order.amount,
      currency: order.currency,
      key_id: process.env.RAZORPAY_KEY_ID
    })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// Step 2: Verify payment after user pays
router.post('/verify', protect, requireRole('guest'), async (req, res) => {
  const { booking_id, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body
  console.log('Verify received:', { razorpay_order_id, razorpay_payment_id, razorpay_signature })
  try {
    // Verify signature — this is how you confirm Razorpay actually processed it
    const body = razorpay_order_id + '|' + razorpay_payment_id
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(body)
      .digest('hex')
    console.log('Expected:', expectedSignature) // add this
    console.log('Received:', razorpay_signature) // add this
    if (expectedSignature !== razorpay_signature) {
      return res.status(400).json({ error: 'Invalid payment signature' })
    }

    // Payment is genuine — update booking
    const booking = await Booking.findByIdAndUpdate(
      booking_id,
      {
        status: 'confirmed',
        'payment.razorpay_payment_id': razorpay_payment_id,
        'payment.status': 'paid',
        'payment.paid_at': new Date(),
        $push: { audit_logs: { action: 'payment_confirmed', performed_by: req.user.id } }
      },
      { returnDocument: 'after' }
    )

    // Send confirmation email
    try {
        await sendConfirmationEmail(booking)
        } catch (emailErr) {
          console.log('Email failed (non-critical):', emailErr.message)
          }

        res.json({ message: 'Payment verified and booking confirmed', booking })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

module.exports = router