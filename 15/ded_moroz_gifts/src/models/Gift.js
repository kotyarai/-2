module.exports = (sequelize, DataTypes) => {
  return sequelize.define('Gift', {
    title: { type: DataTypes.STRING, allowNull: false },
    description: DataTypes.STRING,
    imageUrl: {
      type: DataTypes.STRING,
      allowNull: true,
      defaultValue: '/images/default-gift.png',
    },
    priceInPoints: { type: DataTypes.INTEGER, allowNull: false },
    stock: { type: DataTypes.INTEGER, defaultValue: 10 },
  });
};