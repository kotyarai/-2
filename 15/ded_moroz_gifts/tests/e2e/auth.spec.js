const { test, expect } = require('@playwright/test');
const { uniqueEmail, registerThroughApi } = require('./helpers');

test('главная страница открывается и содержит заголовок Дед Мороз', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('h1')).toContainText('Деда Мороза');
});

test('гостю доступны Войти и Регистрация', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('link', { name: 'Войти' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Регистрация' })).toBeVisible();
});

test('авторизованному пользователю доступны Профиль, Мои заказы и Выйти', async ({ page }) => {
  await registerThroughApi(page);
  await page.goto('/');
  await expect(page.getByRole('link', { name: 'Профиль' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Мои заказы' })).toBeVisible();
  await expect(page.locator('#logout')).toBeVisible();
});

test('страница регистрации показывает поля name, email, password', async ({ page }) => {
  await page.goto('/register');
  await expect(page.locator('[name="name"]')).toBeVisible();
  await expect(page.locator('[name="email"]')).toBeVisible();
  await expect(page.locator('[name="password"]')).toBeVisible();
});

test('регистрация создаёт пользователя и открывает профиль с 100 баллами', async ({ page }) => {
  await page.goto('/register');
  await page.locator('[name="name"]').fill('Новый пользователь');
  await page.locator('[name="email"]').fill(uniqueEmail());
  await page.locator('[name="password"]').fill('secret1');
  await page.getByRole('button', { name: 'Создать аккаунт' }).click();
  await expect(page).toHaveURL(/\/profile$/);
  await expect(page.locator('#points')).toHaveText('100');
});

test('регистрация с занятым email показывает ошибку', async ({ page }) => {
  const email = uniqueEmail();
  await page.request.post('/api/auth/register', {
    data: { name: 'Первый', email, password: 'secret1' }
  });
  await page.goto('/register');
  await page.locator('[name="name"]').fill('Второй');
  await page.locator('[name="email"]').fill(email);
  await page.locator('[name="password"]').fill('secret1');
  await page.getByRole('button', { name: 'Создать аккаунт' }).click();
  await expect(page.locator('#error')).toHaveText('Email already used');
});

test('логин с корректными данными перенаправляет в профиль', async ({ page }) => {
  const { email } = await registerThroughApi(page);
  await page.context().clearCookies();
  await page.goto('/login');
  await page.locator('[name="email"]').fill(email);
  await page.locator('[name="password"]').fill('secret1');
  await page.getByRole('button', { name: 'Войти' }).click();
  await expect(page).toHaveURL(/\/profile$/);
});

test('логин с неверным паролем показывает ошибку', async ({ page }) => {
  const { email } = await registerThroughApi(page);
  await page.context().clearCookies();
  await page.goto('/login');
  await page.locator('[name="email"]').fill(email);
  await page.locator('[name="password"]').fill('wrong-password');
  await page.getByRole('button', { name: 'Войти' }).click();
  await expect(page.locator('#error')).toHaveText('Invalid password');
});

test('кнопка Выйти возвращает на главную страницу гостя', async ({ page }) => {
  await registerThroughApi(page);
  await page.goto('/');
  await page.locator('#logout').click();
  await expect(page).toHaveURL('/');
  await expect(page.getByRole('link', { name: 'Войти' })).toBeVisible();
});

test('гость при открытии профиля перенаправляется на /login', async ({ page }) => {
  await page.goto('/profile');
  await expect(page).toHaveURL(/\/login$/);
});
