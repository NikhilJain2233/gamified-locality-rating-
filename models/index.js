const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const User = sequelize.define('User', {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    name: { type: DataTypes.STRING(60), allowNull: false },
    email: { type: DataTypes.STRING, allowNull: false, unique: true },
    password: { type: DataTypes.STRING(400), allowNull: false },
    address: { type: DataTypes.STRING(400), allowNull: false },
    resetPasswordTokenHash: { type: DataTypes.STRING(64), allowNull: true },
    resetPasswordExpiresAt: { type: DataTypes.DATE, allowNull: true },
    role: {
        type: DataTypes.ENUM('ADMIN', 'NORMAL', 'OWNER'),
        defaultValue: 'NORMAL',
        allowNull: false
    }
}, {
    indexes: [
        { fields: ['name'] },
        { fields: ['role'] },
        { fields: ['resetPasswordTokenHash'] }
    ]
});

const Store = sequelize.define('Store', {
    id: { type: DataTypes.INTEGER, autoIncrement: true, allowNull: false, primaryKey: true },
    name: { type: DataTypes.STRING, allowNull: false },
    email: { type: DataTypes.STRING, allowNull: false },
    address: { type: DataTypes.STRING(400), allowNull: false },
    owner_id: { type: DataTypes.INTEGER, allowNull: false, unique: true }
}, {
    indexes: [
        { fields: ['name'] },
        { fields: ['address'] }
    ]
});

const Rating = sequelize.define('Rating', {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    store_id: { type: DataTypes.INTEGER, allowNull: false },
    user_id: { type: DataTypes.INTEGER, allowNull: false },
    score: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: { min: 1, max: 5 }
    }
}, {
    indexes: [
        { unique: true, fields: ['user_id', 'store_id'] },
        { fields: ['store_id'] }
    ]
});

User.hasOne(Store, { foreignKey: 'owner_id', as: 'ownedStore' });
Store.belongsTo(User, { foreignKey: 'owner_id', as: 'owner' });

User.hasMany(Rating, { foreignKey: 'user_id' });
Rating.belongsTo(User, { foreignKey: 'user_id' });

Store.hasMany(Rating, { foreignKey: 'store_id' });
Rating.belongsTo(Store, { foreignKey: 'store_id' });

module.exports = { sequelize, User, Store, Rating };
