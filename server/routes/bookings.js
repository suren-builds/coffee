const express = require('express');
const Booking = require('../models/Booking');
const TimeSlot = require('../models/TimeSlot');
const Restaurant = require('../models/Restaurant');
const { authJWT } = require('../middleware/auth');

const router = express.Router();

router.get('/', authJWT, async (req, res) => {
  try {
    const bookings = await Booking.findAll({
      where: { userId: req.user.id },
      include: [
        { model: Restaurant, attributes: ['name', 'cuisine', 'address', 'imageUrl'] },
        { model: TimeSlot, attributes: ['date', 'time'] }
      ],
      order: [['createdAt', 'DESC']]
    });
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', authJWT, async (req, res) => {
  try {
    const { slotId, partySize } = req.body;
    if (!slotId || !partySize) {
      return res.status(400).json({ error: 'slotId and partySize required' });
    }

    const slot = await TimeSlot.findByPk(slotId, { include: Restaurant });
    if (!slot) return res.status(404).json({ error: 'Slot not found' });
    if (!slot.available) return res.status(400).json({ error: 'Slot is no longer available' });
    if (slot.Restaurant.capacity < partySize) {
      return res.status(400).json({ error: 'Party size exceeds restaurant capacity' });
    }

    const booking = await Booking.create({
      userId: req.user.id,
      restaurantId: slot.Restaurant.id,
      timeSlotId: slotId,
      partySize,
      status: 'confirmed'
    });

    await slot.update({ available: false });

    const fullBooking = await Booking.findByPk(booking.id, {
      include: [
        { model: Restaurant, attributes: ['name', 'cuisine', 'address', 'imageUrl'] },
        { model: TimeSlot, attributes: ['date', 'time'] }
      ]
    });

    res.status(201).json(fullBooking);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', authJWT, async (req, res) => {
  try {
    const booking = await Booking.findOne({ where: { id: req.params.id, userId: req.user.id } });
    if (!booking) return res.status(404).json({ error: 'Booking not found' });

    await booking.update({ status: 'cancelled' });
    await TimeSlot.update({ available: true }, { where: { id: booking.timeSlotId } });

    res.json({ message: 'Booking cancelled' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
