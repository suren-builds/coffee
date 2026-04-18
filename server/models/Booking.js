const { DataTypes } = require('sequelize');
const sequelize = require('../db');

const Booking = sequelize.define('Booking', {
  partySize: { type: DataTypes.INTEGER, allowNull: false },
  status: { type: DataTypes.ENUM('confirmed', 'cancelled', 'completed'), defaultValue: 'confirmed' }
});

module.exports = Booking;
