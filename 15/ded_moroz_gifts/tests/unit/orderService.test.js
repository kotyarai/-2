const { User, Gift, Order } = require('../../src/models');
const orderService = require('../../src/services/orderService');

describe('orderService', () => {
  let user, gift;
  beforeEach(async () => {
    user = await User.create({
      email: 'buyer@example.com', passwordHash: 'hash', name: 'Покупатель', points: 200
    });
    gift = await Gift.create({
      title: 'Подарок', description: 'Тест', priceInPoints: 80, stock: 3
    });
  });

  test("createOrder создаёт pending-заказ, списывает баллы и уменьшает stock", async () => {
    const order = await orderService.createOrder(user.id, gift.id);
    await user.reload(); await gift.reload();
    expect(order.status).toBe('pending');
    expect(user.points).toBe(120);
    expect(gift.stock).toBe(2);
  });

  test("createOrder выбрасывает 'Not enough points' при недостатке баллов", async () => {
    await user.update({ points: 10 });
    await expect(orderService.createOrder(user.id, gift.id)).rejects.toThrow('Not enough points');
  });

  test("createOrder выбрасывает 'Out of stock' при stock=0", async () => {
    await gift.update({ stock: 0 });
    await expect(orderService.createOrder(user.id, gift.id)).rejects.toThrow('Out of stock');
  });

  test("createOrder выбрасывает 'Gift not found' для неизвестного подарка", async () => {
    await expect(orderService.createOrder(user.id, 99999)).rejects.toThrow('Gift not found');
  });

  test('при ошибке createOrder не меняет баланс и остаток', async () => {
    await user.update({ points: 1 });
    await expect(orderService.createOrder(user.id, gift.id)).rejects.toThrow('Not enough points');
    await user.reload(); await gift.reload();
    expect(user.points).toBe(1);
    expect(gift.stock).toBe(3);
    expect(await Order.count()).toBe(0);
  });

  test('getUserOrders возвращает только заказы указанного пользователя', async () => {
    const other = await User.create({
      email: 'other@example.com', passwordHash: 'hash', name: 'Другой', points: 100
    });
    await orderService.createOrder(user.id, gift.id);
    const otherGift = await Gift.create({ title: 'Другой подарок', priceInPoints: 20, stock: 2 });
    await orderService.createOrder(other.id, otherGift.id);
    const result = await orderService.getUserOrders(user.id);
    expect(result).toHaveLength(1);
    expect(result[0].userId).toBe(user.id);
  });

  test('getUserOrders возвращает пустой массив без заказов', async () => {
    expect(await orderService.getUserOrders(user.id)).toEqual([]);
  });

  test("cancelOrder меняет статус, возвращает баллы и товар на склад", async () => {
    const order = await orderService.createOrder(user.id, gift.id);
    const cancelled = await orderService.cancelOrder(order.id, user.id);
    await user.reload(); await gift.reload();
    expect(cancelled.status).toBe('cancelled');
    expect(user.points).toBe(200);
    expect(gift.stock).toBe(3);
  });

  test("cancelOrder выбрасывает 'Cannot cancel delivered' для delivered", async () => {
    const order = await orderService.createOrder(user.id, gift.id);
    await order.update({ status: 'delivered' });
    await expect(orderService.cancelOrder(order.id, user.id)).rejects.toThrow('Cannot cancel delivered');
  });

  test("cancelOrder выбрасывает 'Already cancelled' при повторной отмене", async () => {
    const order = await orderService.createOrder(user.id, gift.id);
    await orderService.cancelOrder(order.id, user.id);
    await expect(orderService.cancelOrder(order.id, user.id)).rejects.toThrow('Already cancelled');
  });

  test("cancelOrder выбрасывает 'Access denied' для чужого заказа", async () => {
    const order = await orderService.createOrder(user.id, gift.id);
    const other = await User.create({
      email: 'other@example.com', passwordHash: 'hash', name: 'Другой', points: 100
    });
    await expect(orderService.cancelOrder(order.id, other.id)).rejects.toThrow('Access denied');
  });

  test("cancelOrder выбрасывает 'Order not found' для неизвестного id", async () => {
    await expect(orderService.cancelOrder(99999, user.id)).rejects.toThrow('Order not found');
  });
});
