const request = require('supertest');
const app = require('../../src/app');
const { User, Gift } = require('../../src/models');
const bcrypt = require('bcryptjs');

async function createUser(email = 'api@example.com', points = 100) {
  const passwordHash = await bcrypt.hash('secret1', 4);
  return User.create({ email, passwordHash, name: 'API User', points });
}
async function tokenFor(user) {
  const response = await request(app).post('/api/auth/login')
    .send({ email: user.email, password: 'secret1' });
  return response.body.token;
}
async function createGift(priceInPoints = 40, stock = 5) {
  return Gift.create({ title: 'Тестовый подарок', description: 'Описание', priceInPoints, stock });
}

describe('API: auth', () => {
  test('POST /api/auth/register возвращает 201 и публичные данные с token', async () => {
    const res = await request(app).post('/api/auth/register')
      .send({ name: 'Иван', email: 'new@example.com', password: 'secret1' });
    expect(res.status).toBe(201);
    expect(res.body).toEqual(expect.objectContaining({
      id: expect.any(Number), email: 'new@example.com', name: 'Иван', token: expect.any(String)
    }));
    expect(res.headers['set-cookie'][0]).toMatch(/token=/);
  });

  test('POST /api/auth/register возвращает 400 при дублирующемся email', async () => {
    await request(app).post('/api/auth/register')
      .send({ name: 'Иван', email: 'dup@example.com', password: 'secret1' });
    const res = await request(app).post('/api/auth/register')
      .send({ name: 'Пётр', email: 'dup@example.com', password: 'secret1' });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Email already used');
  });

  test('POST /api/auth/register возвращает 400 при коротком пароле', async () => {
    const res = await request(app).post('/api/auth/register')
      .send({ name: 'Иван', email: 'short@example.com', password: '123' });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Password too short');
  });

  test('POST /api/auth/login возвращает 200 и JWT при корректных данных', async () => {
    const user = await createUser();
    const res = await request(app).post('/api/auth/login')
      .send({ email: user.email, password: 'secret1' });
    expect(res.status).toBe(200);
    expect(res.body.token).toEqual(expect.any(String));
    expect(res.headers['set-cookie'][0]).toMatch(/token=/);
  });

  test('POST /api/auth/login возвращает 401 при неверном пароле', async () => {
    const user = await createUser();
    const res = await request(app).post('/api/auth/login')
      .send({ email: user.email, password: 'wrong' });
    expect(res.status).toBe(401);
    expect(res.body.error).toBe('Invalid password');
  });

  test('POST /api/auth/logout очищает cookie token и возвращает 200', async () => {
    const res = await request(app).post('/api/auth/logout');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ ok: true });
    expect(res.headers['set-cookie'][0]).toMatch(/token=;/);
  });
});

describe('API: gifts', () => {
  test('GET /api/gifts возвращает 200 и массив подарков', async () => {
    await createGift();
    const res = await request(app).get('/api/gifts');
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0].title).toBe('Тестовый подарок');
  });

  test('GET /api/gifts/:id возвращает 200 и подарок', async () => {
    const gift = await createGift();
    const res = await request(app).get(`/api/gifts/${gift.id}`);
    expect(res.status).toBe(200);
    expect(res.body).toEqual(expect.objectContaining({ id: gift.id, title: gift.title }));
  });

  test('GET /api/gifts/:id возвращает 404 для неизвестного id', async () => {
    const res = await request(app).get('/api/gifts/99999');
    expect(res.status).toBe(404);
  });
});

describe('API: orders', () => {
  test('POST /api/orders возвращает 201 при достаточном балансе', async () => {
    const user = await createUser();
    const gift = await createGift(40);
    const token = await tokenFor(user);
    const res = await request(app).post('/api/orders').set('Authorization', `Bearer ${token}`)
      .send({ giftId: gift.id });
    expect(res.status).toBe(201);
    expect(res.body.status).toBe('pending');
  });

  test('POST /api/orders возвращает 401 без авторизации', async () => {
    const gift = await createGift();
    const res = await request(app).post('/api/orders').send({ giftId: gift.id });
    expect(res.status).toBe(401);
  });

  test('POST /api/orders возвращает 400 при недостатке баллов', async () => {
    const user = await createUser('poor@example.com', 5);
    const gift = await createGift(40);
    const token = await tokenFor(user);
    const res = await request(app).post('/api/orders').set('Authorization', `Bearer ${token}`)
      .send({ giftId: gift.id });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Not enough points');
  });

  test('GET /api/orders/my возвращает заказы текущего пользователя', async () => {
    const user = await createUser();
    const gift = await createGift();
    const token = await tokenFor(user);
    await request(app).post('/api/orders').set('Authorization', `Bearer ${token}`).send({ giftId: gift.id });
    const res = await request(app).get('/api/orders/my').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0].userId).toBe(user.id);
  });

  test('GET /api/orders/my возвращает 401 без авторизации', async () => {
    expect((await request(app).get('/api/orders/my')).status).toBe(401);
  });

  test('DELETE /api/orders/:id отменяет заказ и возвращает 200', async () => {
    const user = await createUser();
    const gift = await createGift();
    const token = await tokenFor(user);
    const created = await request(app).post('/api/orders').set('Authorization', `Bearer ${token}`)
      .send({ giftId: gift.id });
    const res = await request(app).delete(`/api/orders/${created.body.id}`)
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('cancelled');
  });

  test('DELETE /api/orders/:id возвращает 400 при попытке отменить чужой заказ', async () => {
    const owner = await createUser('owner@example.com');
    const stranger = await createUser('stranger@example.com');
    const gift = await createGift();
    const ownerToken = await tokenFor(owner);
    const strangerToken = await tokenFor(stranger);
    const created = await request(app).post('/api/orders').set('Authorization', `Bearer ${ownerToken}`)
      .send({ giftId: gift.id });
    const res = await request(app).delete(`/api/orders/${created.body.id}`)
      .set('Authorization', `Bearer ${strangerToken}`);
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Access denied');
  });
});

describe('API: profile', () => {
  test('GET /api/me возвращает публичные данные пользователя', async () => {
    const user = await createUser();
    const token = await tokenFor(user);
    const res = await request(app).get('/api/me').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body).toEqual(expect.objectContaining({
      id: user.id, email: user.email, name: user.name, points: 100
    }));
  });

  test('GET /api/me не раскрывает passwordHash', async () => {
    const user = await createUser();
    const token = await tokenFor(user);
    const res = await request(app).get('/api/me').set('Authorization', `Bearer ${token}`);
    expect(res.body).not.toHaveProperty('passwordHash');
  });

  test('GET /api/me возвращает 401 без авторизации', async () => {
    expect((await request(app).get('/api/me')).status).toBe(401);
  });
});
