const { Sequelize } = require('sequelize');

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
    throw new Error('DATABASE_URL is not set');
}

const sequelize = new Sequelize(connectionString, {
    logging: false
});

module.exports = sequelize;