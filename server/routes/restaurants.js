const express = require('express');
const Restaurant = require('../models/Restaurant');
const TimeSlot = require('../models/TimeSlot');
const { authJWT, adminOnly } = require('../middleware/auth');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const restaurants = await Restaurant.findAll({ include: TimeSlot });
    res.json(restaurants);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', authJWT, adminOnly, async (req, res) => {
  try {
    const { name, cuisine, address, description, imageUrl, capacity } = req.body;
    if (!name || !cuisine || !address) {
      return res.status(400).json({ error: 'Name, cuisine, and address required' });
    }
    const restaurant = await Restaurant.create({ name, cuisine, address, description, imageUrl, capacity });
    res.status(201).json(restaurant);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/:id', authJWT, adminOnly, async (req, res) => {
  try {
    const restaurant = await Restaurant.findByPk(req.params.id);
    if (!restaurant) return res.status(404).json({ error: 'Restaurant not found' });
    await restaurant.update(req.body);
    res.json(restaurant);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', authJWT, adminOnly, async (req, res) => {
  try {
    const restaurant = await Restaurant.findByPk(req.params.id);
    if (!restaurant) return res.status(404).json({ error: 'Restaurant not found' });
    await restaurant.destroy();
    res.json({ message: 'Restaurant deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
