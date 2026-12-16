module.exports = (sequelize, DataTypes) => {
  return sequelize.define('Order', {
    status: { type: DataTypes.STRING, defaultValue: 'pending' },
  });
};