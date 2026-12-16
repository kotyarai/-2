const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User } = require('../../src/models');
const authService = require('../../src/services/authService');

describe('authService', () => {
  const valid = { name: 'Тестовый пользователь', email: 'unit@example.com', password: 'secret1' };

  test('register создаёт пользователя и возвращает user и token', async () => {
    const result = await authService.register(valid);
    expect(result.user.email).toBe(valid.email);
    expect(result.user.name).toBe(valid.name);
    expect(result.token).toEqual(expect.any(String));
    expect(jwt.verify(result.token, 'test_secret').id).toBe(result.user.id);
  });

  test("register выбрасывает 'Email already used' при дублирующемся email", async () => {
    await authService.register(valid);
    await expect(authService.register(valid)).rejects.toThrow('Email already used');
  });

  test("register выбрасывает 'Password too short' для пароля короче 6 символов", async () => {
    await expect(authService.register({ ...valid, password: '12345' }))
      .rejects.toThrow('Password too short');
  });

  test('новому пользователю начисляется 100 стартовых баллов', async () => {
    const { user } = await authService.register(valid);
    expect(user.points).toBe(100);
  });

  test('login возвращает JWT при корректных email и пароле', async () => {
    await authService.register(valid);
    const result = await authService.login({ email: valid.email, password: valid.password });
    expect(result.token).toEqual(expect.any(String));
    expect(jwt.verify(result.token, 'test_secret').id).toBe(result.user.id);
  });

  test("login выбрасывает 'User not found' при неизвестном email", async () => {
    await expect(authService.login({ email: 'missing@example.com', password: 'secret1' }))
      .rejects.toThrow('User not found');
  });

  test("login выбрасывает 'Invalid password' при неверном пароле", async () => {
    await authService.register(valid);
    await expect(authService.login({ email: valid.email, password: 'wrong-password' }))
      .rejects.toThrow('Invalid password');
  });

  test('verifyToken возвращает payload с id для валидного токена', async () => {
    const { user, token } = await authService.register(valid);
    expect(authService.verifyToken(token)).toEqual(expect.objectContaining({ id: user.id }));
  });
});
