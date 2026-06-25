const express = require('express')
const cors = require('cors')
const connectDB = require('./db')
require('dotenv').config()

const app = express()
app.use(cors())
app.use(express.json())

// Connect to MongoDB first, then start server
connectDB().then(() => {
  app.use('/auth', require('./routes/authroutes'))
  app.use('/rooms', require('./routes/roomroutes'))
  app.use('/bookings', require('./routes/bookingroutes'))
  app.use('/payments', require('./routes/paymentroutes'))

  app.listen(process.env.PORT, () => {
    console.log(`Server running on port ${process.env.PORT}`)
  })
})