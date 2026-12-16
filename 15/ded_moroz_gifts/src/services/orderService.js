const { Order, User, Gift, sequelize } = require('../models');

async function createOrder(userId, giftId) {
  return sequelize.transaction(async (t) => {
    const user = await User.findByPk(userId, { transaction: t });
    const gift = await Gift.findByPk(giftId, { transaction: t });
    if (!gift) throw new Error('Gift not found');
    if (gift.stock <= 0) throw new Error('Out of stock');
    if (user.points < gift.priceInPoints) throw new Error('Not enough points');

    await user.update({ points: user.points - gift.priceInPoints }, { transaction: t });
    await gift.update({ stock: gift.stock - 1 }, { transaction: t });
    return Order.create({ userId, giftId, status: 'pending' }, { transaction: t });
  });
}

async function getUserOrders(userId) {
  return Order.findAll({
    where: { userId },
    include: [Gift],
    order: [['createdAt', 'DESC']],
  });
}

async function cancelOrder(orderId, userId) {
  return sequelize.transaction(async (t) => {
    const order = await Order.findByPk(orderId, {
      include: [Gift, User],
      transaction: t,
    });
    if (!order) throw new Error('Order not found');
    if (order.userId !== userId) throw new Error('Access denied');
    if (order.status === 'delivered') throw new Error('Cannot cancel delivered');
    if (order.status === 'cancelled') throw new Error('Already cancelled');

    await order.User.increment('points', {
      by: order.Gift.priceInPoints,
      transaction: t,
    });
    await order.Gift.increment('stock', { by: 1, transaction: t });
    await order.update({ status: 'cancelled' }, { transaction: t });
    return order;
  });
}

module.exports = { createOrder, getUserOrders, cancelOrder };