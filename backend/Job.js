const { DataTypes } = require('sequelize');
const sequelize = require('./db');

const Job = sequelize.define('Job', {
  title: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  location: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  resume: {
    type: DataTypes.STRING, //thsi is to give the file path for resume
  },
}, {
  tableName: 'jobs',
});

module.exports = Job;
