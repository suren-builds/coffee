const express = require('express');
const Booking = require('../models/Booking');
const { authJWT, adminOnly } = require('../middleware/auth');

const router = express.Router();

router.get('/bookings', authJWT, adminOnly, async (req, res) => {
  try {
    const bookings = await Booking.findAll({
      include: [
        { model: require('../models/User'), attributes: ['name', 'email'] },
        { model: require('../models/Restaurant'), attributes: ['name', 'cuisine', 'address'] },
        { model: require('../models/TimeSlot'), attributes: ['date', 'time'] }
      ],
      order: [['createdAt', 'DESC']]
    });
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
