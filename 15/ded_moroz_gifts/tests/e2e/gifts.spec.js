const { test, expect } = require('@playwright/test');
const { registerThroughApi } = require('./helpers');

test('страница каталога открывается и показывает список подарков', async ({ page }) => {
  await page.goto('/gifts');
  await expect(page.getByRole('heading', { name: 'Каталог подарков' })).toBeVisible();
  await expect(page.locator('#giftList .gift-item').first()).toBeVisible();
});

test('в каталоге отображается не менее пяти сидированных подарков', async ({ page }) => {
  await page.goto('/gifts');
  await expect(page.locator('#giftList .gift-item')).toHaveCount(5);
});

test('у каждой картинки подарка заполнен src', async ({ page }) => {
  await page.goto('/gifts');
  const images = page.locator('#giftList img');
  await expect(images).toHaveCount(5);
  for (let i = 0; i < await images.count(); i += 1) {
    expect(await images.nth(i).getAttribute('src')).toBeTruthy();
  }
});

test('при ошибке загрузки картинки подставляется изображение по умолчанию', async ({ page }) => {
  await page.goto('/gifts');
  const image = page.locator('#giftList img').first();
  await image.evaluate(img => { img.src = '/broken-image-for-test.png'; });
  await expect.poll(() => image.getAttribute('src')).toBe('/images/default-gift.png');
});

test('гостю не показываются кнопки Оформить', async ({ page }) => {
  await page.goto('/gifts');
  await expect(page.locator('.order-btn')).toHaveCount(0);
});

test('авторизованному пользователю доступны кнопки Оформить у подарков в наличии', async ({ page }) => {
  await registerThroughApi(page);
  await page.goto('/gifts');
  const available = page.locator('.gift-item').filter({ hasText: 'В наличии:' }).filter({
    has: page.locator('button.order-btn:not([disabled])')
  });
  await expect(available.first().locator('.order-btn')).toBeVisible();
});
