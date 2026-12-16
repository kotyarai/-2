const { test, expect } = require('@playwright/test');
const { registerThroughApi } = require('./helpers');

async function orderFirstGift(page) {
  await registerThroughApi(page);
  await page.goto('/gifts');
  const item = page.locator('.gift-item').filter({ hasText: 'Сладости' });
  await item.locator('.order-btn').click();
  await expect(page.locator('#msg')).toHaveText('Заказ оформлен!');
}

test('успешное оформление показывает сообщение Заказ оформлен!', async ({ page }) => {
  await orderFirstGift(page);
});

test('после отмены заказа баланс в профиле восстанавливается', async ({ page }) => {
  await orderFirstGift(page);
  await page.goto('/orders');

  await page.locator('.cancel-btn').click();

  await expect(page.locator('.status')).toHaveText('cancelled');

  await page.goto('/profile');

  await expect(page.locator('#points')).toHaveText('100');
});

test('заказ подарка дороже баланса показывает ошибку', async ({ page }) => {
  await registerThroughApi(page);
  await page.goto('/gifts');
  const item = page.locator('.gift-item').filter({ hasText: 'Плюшевый мишка' });
  await item.locator('.order-btn').click();
  await expect(page.locator('#msg')).toHaveText('Not enough points');
});

test('оформленный заказ появляется на странице Мои заказы', async ({ page }) => {
  await orderFirstGift(page);
  await page.goto('/orders');
  await expect(page.locator('#orderList li')).toHaveCount(1);
});

test('в строке заказа отображаются название подарка и цена в баллах', async ({ page }) => {
  await orderFirstGift(page);
  await page.goto('/orders');
  await expect(page.locator('#orderList li').first()).toContainText('Сладости');
  await expect(page.locator('#orderList li').first()).toContainText('50 баллов');
});

test('новый заказ имеет статус pending', async ({ page }) => {
  await orderFirstGift(page);
  await page.goto('/orders');
  await expect(page.locator('.status')).toHaveText('pending');
});

test('у заказа со статусом pending есть кнопка Отменить', async ({ page }) => {
  await orderFirstGift(page);
  await page.goto('/orders');
  await expect(page.locator('.cancel-btn')).toBeVisible();
});

test('после отмены статус меняется на cancelled', async ({ page }) => {
  await orderFirstGift(page);
  await page.goto('/orders');
  await page.locator('.cancel-btn').click();
  await expect(page.locator('.status')).toHaveText('cancelled');
});

test('после отмены заказа кнопка Отменить исчезает', async ({ page }) => {
  await orderFirstGift(page);
  await page.goto('/orders');
  await page.locator('.cancel-btn').click();
  await expect(page.locator('.cancel-btn')).toHaveCount(0);
});
