const express = require('express');
const cors = require('cors');
const path = require('path');
const sequelize = require('./db');

const User = require('./models/User');
const Restaurant = require('./models/Restaurant');
const TimeSlot = require('./models/TimeSlot');
const Booking = require('./models/Booking');

const authRoutes = require('./routes/auth');
const restaurantRoutes = require('./routes/restaurants');
const slotRoutes = require('./routes/slots');
const bookingRoutes = require('./routes/bookings');
const adminRoutes = require('./routes/admin');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/restaurants', restaurantRoutes);
app.use('/api/slots', slotRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/admin', adminRoutes);

Restaurant.hasMany(TimeSlot, { foreignKey: 'restaurantId' });
TimeSlot.belongsTo(Restaurant, { foreignKey: 'restaurantId' });

Booking.belongsTo(User, { foreignKey: 'userId' });
Booking.belongsTo(Restaurant, { foreignKey: 'restaurantId' });
Booking.belongsTo(TimeSlot, { foreignKey: 'timeSlotId' });

User.hasMany(Booking, { foreignKey: 'userId' });
Restaurant.hasMany(Booking, { foreignKey: 'restaurantId' });
TimeSlot.hasMany(Booking, { foreignKey: 'timeSlotId' });

async function seed() {
  const adminExists = await User.findOne({ where: { email: 'admin@mysterytable.com' } });
  if (!adminExists) {
    const bcrypt = require('bcryptjs');
    const admin = await User.create({
      name: 'Admin',
      email: 'admin@mysterytable.com',
      passwordHash: await bcrypt.hash('admin123', 10),
      role: 'admin'
    });

    const restaurants = [
      { name: 'The Velvet Fork', cuisine: 'French', address: '42 Rue de Paris, Paris', description: 'Elegant French fine dining with a romantic ambiance', imageUrl: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800', capacity: 30 },
      { name: 'Sakura Garden', cuisine: 'Japanese', address: '15 Cherry Blossom Lane, Tokyo', description: 'Authentic Japanese kaiseki experience', imageUrl: 'https://images.unsplash.com/photo-1579027989536-b7b1f875659b?w=800', capacity: 25 },
      { name: 'Taco Fiesta', cuisine: 'Mexican', address: '88 Margarita St, Mexico City', description: 'Vibrant Mexican street food in a festive setting', imageUrl: 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=800', capacity: 40 },
      { name: 'Spice Route', cuisine: 'Indian', address: '23 Curry Way, Mumbai', description: 'Aromatic Indian cuisine with live tandoor', imageUrl: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=800', capacity: 35 },
      { name: 'The Gilded Palm', cuisine: 'Caribbean', address: '7 Sunset Blvd, Jamaica', description: 'Caribbean fusion with oceanfront views', imageUrl: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800', capacity: 45 },
      { name: 'Bella Notte', cuisine: 'Italian', address: '101 Via Roma, Florence', description: 'Rustic Italian trattoria with handmade pasta', imageUrl: 'https://images.unsplash.com/photo-1551183053-bf91a1d81141?w=800', capacity: 30 },
      { name: 'Seoul Kitchen', cuisine: 'Korean', address: '33 Kimchi Road, Seoul', description: 'Sizzling Korean BBQ with banchan tradition', imageUrl: 'https://images.unsplash.com/photo-1590301157890-4810ed352733?w=800', capacity: 28 },
      { name: 'Mediterranean Breeze', cuisine: 'Greek', address: '56 Olive Grove, Santorini', description: 'Fresh Greek seafood with caldera views', imageUrl: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800', capacity: 35 }
    ];

    for (const r of restaurants) {
      const restaurant = await Restaurant.create({ ...r, adminId: admin.id });

      const today = new Date();
      for (let d = 0; d < 14; d++) {
        const date = new Date(today);
        date.setDate(today.getDate() + d);
        const dateStr = date.toISOString().split('T')[0];

        const times = ['18:00', '18:30', '19:00', '19:30', '20:00', '20:30', '21:00'];
        for (const t of times) {
          await TimeSlot.create({ restaurantId: restaurant.id, date: dateStr, time: t, available: true });
        }
      }
    }

    console.log('Seed complete: admin@.com / admin123 + 8 restaurants with 14 days of slots');
  }
}

async function start() {
  await sequelize.sync({ force: false });
  await seed();
  app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
}

start();
