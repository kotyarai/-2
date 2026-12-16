const { Gift } = require('../models');

async function getAllGifts() {
  return Gift.findAll({ order: [['id', 'ASC']] });
}

async function getGiftById(id) {
  return Gift.findByPk(id);
}

async function createGift({ title, description, imageUrl, priceInPoints, stock }) {
  if (!title || !priceInPoints) throw new Error('Missing fields');
  if (priceInPoints < 0) throw new Error('Price cannot be negative');
  return Gift.create({
    title,
    description,
    imageUrl: imageUrl || '/images/default-gift.png',
    priceInPoints,
    stock: stock ?? 10,
  });
}

async function updateGift(id, data) {
  const gift = await Gift.findByPk(id);
  if (!gift) throw new Error('Gift not found');
  return gift.update(data);
}

async function deleteGift(id) {
  const gift = await Gift.findByPk(id);
  if (!gift) throw new Error('Gift not found');
  return gift.destroy();
}

module.exports = { getAllGifts, getGiftById, createGift, updateGift, deleteGift };