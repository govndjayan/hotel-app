# Hotel Management System

Full stack MERN application with Razorpay payment gateway.

## Tech Stack
- React.js (Frontend)
- Node.js + Express (Backend)
- MongoDB (Database)
- JWT Authentication
- Razorpay Payment Gateway
- Docker

## Run with Docker

```bash
# Clone the repo
git clone https://github.com/govndjayan/hotel-app.git
cd hotel-app

# Add your environment variables
cp .env.example .env
# Edit .env with your Razorpay and Gmail credentials

# Start everything
docker-compose up --build

# Seed the database
docker exec hotel_server node db/seed.js
```

Visit http://localhost:3000

## Test Accounts
- Guest: register at /register
- Staff: staff@hotel.com / password  
- Admin: admin@hotel.com / password

## Features
- Room availability search with double-booking prevention
- Razorpay payment integration
- JWT authentication with role-based access (guest/staff/admin)
- Automated booking confirmation emails
- Audit logging for all booking actions