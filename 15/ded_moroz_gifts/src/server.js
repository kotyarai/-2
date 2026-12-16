require('dotenv').config();
const app = require('./app');
const { sequelize, Gift } = require('./models');

const PORT = process.env.PORT || 3000;

async function seedGifts() {
  const count = await Gift.count();
  if (count > 0) return;
  await Gift.bulkCreate([
    {
      title: 'Сладости',
      description: 'Коробка конфет',
      imageUrl: 'https://avatars.mds.yandex.net/i?id=c8b7c5b028c09577cecd0ca164b5a7431c730cc7-9266026-images-thumbs&n=13',
      priceInPoints: 50,
      stock: 10,
    },
    {
      title: 'Книга сказок',
      description: 'Сборник зимних сказок',
      imageUrl: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400',
      priceInPoints: 80,
      stock: 5,
    },
    {
      title: 'Плюшевый мишка',
      description: 'Мягкая игрушка',
      imageUrl: 'https://images.unsplash.com/photo-1559454403-b8fb88521f11?w=400',
      priceInPoints: 150,
      stock: 3,
    },
    {
      title: 'Настольная игра',
      description: 'Семейная игра',
      imageUrl: 'https://images.unsplash.com/photo-1606503153255-59d8b8b82176?w=400',
      priceInPoints: 200,
      stock: 4,
    },
    {
      title: 'Гирлянда',
      description: 'Новогодняя гирлянда',
      imageUrl: 'https://images.unsplash.com/photo-1512389142860-9c449e58a543?w=400',
      priceInPoints: 100,
      stock: 7,
    },
  ]);
}

async function start() {
  await sequelize.sync({ force: process.env.NODE_ENV === 'test' });
  await seedGifts();
  app.listen(PORT, () => console.log(`Server started on http://localhost:${PORT}`));
}

start();