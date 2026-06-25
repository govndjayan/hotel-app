const mongoose = require('mongoose')
const Room = require('../models/room')
require('dotenv').config()

const rooms = [
  { room_number: '101', type: 'single', price_per_night: 1500, capacity: 1 },
  { room_number: '102', type: 'single', price_per_night: 1500, capacity: 1 },
  { room_number: '201', type: 'double', price_per_night: 2500, capacity: 2 },
  { room_number: '202', type: 'double', price_per_night: 2500, capacity: 2 },
  { room_number: '301', type: 'suite',  price_per_night: 5000, capacity: 4 },
  { room_number: '302', type: 'suite',  price_per_night: 5000, capacity: 4 },
]

mongoose.connect(process.env.MONGODB_URI).then(async () => {
  await Room.deleteMany({})
  await Room.insertMany(rooms)
  console.log('Rooms seeded')
  process.exit()
})