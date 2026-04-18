const express = require('express');
const { Op } = require('sequelize');
const TimeSlot = require('../models/TimeSlot');
const Restaurant = require('../models/Restaurant');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const { date, time, partySize } = req.query;
    if (!date || !time || !partySize) {
      return res.status(400).json({ error: 'date, time, and partySize are required' });
    }

    const slots = await TimeSlot.findAll({
      where: {
        date,
        time,
        available: true
      },
      include: [{
        model: Restaurant,
        attributes: ['capacity']
      }]
    });

    const available = slots.filter(slot => slot.Restaurant && slot.Restaurant.capacity >= parseInt(partySize));
    res.json({ count: available.length, slots: available.map(s => ({ id: s.id, date: s.date, time: s.time })) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
