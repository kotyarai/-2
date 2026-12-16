process.env.JWT_SECRET = 'test_secret';
process.env.DB_FILE = ':memory:';
process.env.NODE_ENV = 'test';

const { sequelize } = require('../../src/models');

beforeAll(async () => {
  await sequelize.sync({ force: true });
});

afterEach(async () => {
  await sequelize.truncate({ cascade: true });
});

afterAll(async () => {
  await sequelize.close();
});
