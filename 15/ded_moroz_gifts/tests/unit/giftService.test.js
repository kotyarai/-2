const { Gift } = require('../../src/models');
const giftService = require('../../src/services/giftService');

describe('giftService', () => {
  const data = { title: 'Санки', description: 'Красные санки', priceInPoints: 45 };

  test('getAllGifts возвращает пустой массив, если подарков нет', async () => {
    expect(await giftService.getAllGifts()).toEqual([]);
  });

  test('getAllGifts возвращает все подарки по возрастанию id', async () => {
    const a = await Gift.create({ ...data, title: 'Первый' });
    const b = await Gift.create({ ...data, title: 'Второй' });
    const c = await Gift.create({ ...data, title: 'Третий' });
    const result = await giftService.getAllGifts();
    expect(result.map(x => x.id)).toEqual([a.id, b.id, c.id]);
  });

  test('getGiftById возвращает существующий подарок', async () => {
    const gift = await Gift.create(data);
    expect((await giftService.getGiftById(gift.id)).title).toBe(data.title);
  });

  test('getGiftById возвращает null для неизвестного id', async () => {
    expect(await giftService.getGiftById(99999)).toBeNull();
  });

  test('createGift создаёт подарок с stock=10 по умолчанию', async () => {
    const gift = await giftService.createGift(data);
    expect(gift.stock).toBe(10);
    expect(gift.title).toBe(data.title);
  });

  test("createGift задаёт imageUrl по умолчанию", async () => {
    const gift = await giftService.createGift(data);
    expect(gift.imageUrl).toBe('/images/default-gift.png');
  });

  test("createGift выбрасывает 'Missing fields' без title или priceInPoints", async () => {
    await expect(giftService.createGift({ description: 'Нет названия', priceInPoints: 10 }))
      .rejects.toThrow('Missing fields');
    await expect(giftService.createGift({ title: 'Нет цены' }))
      .rejects.toThrow('Missing fields');
  });

  test("createGift выбрасывает 'Price cannot be negative' при отрицательной цене", async () => {
    await expect(giftService.createGift({ ...data, priceInPoints: -1 }))
      .rejects.toThrow('Price cannot be negative');
  });

  test('updateGift обновляет title, description и priceInPoints', async () => {
    const gift = await Gift.create(data);
    const updated = await giftService.updateGift(gift.id, {
      title: 'Новые санки', description: 'Большие', priceInPoints: 70
    });
    expect(updated).toMatchObject({ title: 'Новые санки', description: 'Большие', priceInPoints: 70 });
  });

  test("updateGift выбрасывает 'Gift not found' для неизвестного id", async () => {
    await expect(giftService.updateGift(99999, { title: 'x' })).rejects.toThrow('Gift not found');
  });

  test('deleteGift удаляет подарок из БД', async () => {
    const gift = await Gift.create(data);
    await giftService.deleteGift(gift.id);
    expect(await Gift.findByPk(gift.id)).toBeNull();
  });

  test("deleteGift выбрасывает 'Gift not found' для неизвестного id", async () => {
    await expect(giftService.deleteGift(99999)).rejects.toThrow('Gift not found');
  });
});
