const { expect } = require('@playwright/test');

let counter = 0;
function uniqueEmail() {
  counter += 1;
  return `e2e-${Date.now()}-${counter}@example.com`;
}

async function registerThroughApi(page, points = 100) {
  const email = uniqueEmail();
  const response = await page.request.post('/api/auth/register', {
    data: { name: 'Тестовый пользователь', email, password: 'secret1' }
  });
  expect(response.status()).toBe(201);
  return { email, name: 'Тестовый пользователь', points };
}

module.exports = { uniqueEmail, registerThroughApi };
