const { Sequelize, DataTypes } = require('sequelize');
const path = require('path');

const dbFile = process.env.DB_FILE || path.join(__dirname, '../../data/database.sqlite');

const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: dbFile,
  logging: false,
});

const User = require('./User')(sequelize, DataTypes);
const Gift = require('./Gift')(sequelize, DataTypes);
const Order = require('./Order')(sequelize, DataTypes);

User.hasMany(Order, { foreignKey: 'userId' });
Order.belongsTo(User, { foreignKey: 'userId' });

Gift.hasMany(Order, { foreignKey: 'giftId' });
Order.belongsTo(Gift, { foreignKey: 'giftId' });

module.exports = { sequelize, User, Gift, Order };