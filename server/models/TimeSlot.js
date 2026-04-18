const { DataTypes } = require('sequelize');
const sequelize = require('../db');

const TimeSlot = sequelize.define('TimeSlot', {
  date: { type: DataTypes.DATEONLY, allowNull: false },
  time: { type: DataTypes.STRING, allowNull: false },
  available: { type: DataTypes.BOOLEAN, defaultValue: true }
});

module.exports = TimeSlot;
