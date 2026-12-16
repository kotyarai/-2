const { test, expect } = require('@playwright/test');
const { registerThroughApi } = require('./helpers');

test('профиль отображает имя и email пользователя', async ({ page }) => {
  const user = await registerThroughApi(page);
  await page.goto('/profile');
  await expect(page.locator('#name')).toHaveText(user.name);
  await expect(page.locator('body')).toContainText(user.email);
});

test('профиль отображает текущий баланс в #points', async ({ page }) => {
  await registerThroughApi(page);
  await page.goto('/profile');
  await expect(page.locator('#points')).toHaveText('100');
});

test('после оформления подарка баланс профиля уменьшается', async ({ page }) => {
  await registerThroughApi(page);
  await page.goto('/gifts');

  await page.locator('.gift-item')
    .filter({ hasText: 'Сладости' })
    .locator('.order-btn')
    .click();
  await expect(page.locator('#msg')).toHaveText('Заказ оформлен!');

  await page.goto('/profile');
  await expect(page.locator('#points')).toHaveText('50');
});

test('после отмены заказа баланс профиля возвращается к исходному', async ({ page }) => {
  await registerThroughApi(page);
  await page.goto('/gifts');

  await page.locator('.gift-item')
    .filter({ hasText: 'Сладости' })
    .locator('.order-btn')
    .click();

  await expect(page.locator('#msg')).toHaveText('Заказ оформлен!');

  await page.goto('/orders');

  await expect(page.locator('.cancel-btn')).toBeVisible();
  await page.locator('.cancel-btn').click();

  await expect(page.locator('.status')).toHaveText('cancelled');

  await page.goto('/profile');
  await expect(page.locator('#points')).toHaveText('100');
});
