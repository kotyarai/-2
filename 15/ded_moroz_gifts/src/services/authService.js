const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User } = require('../models');

const SECRET = process.env.JWT_SECRET || 'santa_secret_key';

async function register({ email, password, name }) {
  if (!email || !password || !name) throw new Error('Missing fields');
  if (password.length < 6) throw new Error('Password too short');
  const exists = await User.findOne({ where: { email } });
  if (exists) throw new Error('Email already used');
  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({ email, passwordHash, name });
  return { user, token: jwt.sign({ id: user.id }, SECRET) };
}

async function login({ email, password }) {
  const user = await User.findOne({ where: { email } });
  if (!user) throw new Error('User not found');
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) throw new Error('Invalid password');
  return { user, token: jwt.sign({ id: user.id }, SECRET) };
}

function verifyToken(token) {
  try {
    return jwt.verify(token, SECRET);
  } catch {
    return null;
  }
}

module.exports = { register, login, verifyToken };