const express = require('express');
const authService = require('../services/authService');
const giftService = require('../services/giftService');
const orderService = require('../services/orderService');
const { requireAuth } = require('../middlewares/auth');
const { User } = require('../models');

const router = express.Router();

// --- AUTH ---
router.post('/auth/register', async (req, res) => {
  try {
    const { user, token } = await authService.register(req.body);
    res.cookie('token', token, { httpOnly: true });
    res.status(201).json({ id: user.id, email: user.email, name: user.name, token });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

router.post('/auth/login', async (req, res) => {
  try {
    const { user, token } = await authService.login(req.body);
    res.cookie('token', token, { httpOnly: true });
    res.json({ id: user.id, email: user.email, name: user.name, token });
  } catch (e) {
    res.status(401).json({ error: e.message });
  }
});

router.post('/auth/logout', (req, res) => {
  res.clearCookie('token');
  res.json({ ok: true });
});

// --- GIFTS ---
router.get('/gifts', async (req, res) => {
  res.json(await giftService.getAllGifts());
});

router.get('/gifts/:id', async (req, res) => {
  const gift = await giftService.getGiftById(req.params.id);
  if (!gift) return res.status(404).json({ error: 'Not found' });
  res.json(gift);
});

// --- ORDERS ---
router.post('/orders', requireAuth, async (req, res) => {
  try {
    const order = await orderService.createOrder(req.userId, req.body.giftId);
    res.status(201).json(order);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

router.get('/orders/my', requireAuth, async (req, res) => {
  res.json(await orderService.getUserOrders(req.userId));
});

router.delete('/orders/:id', requireAuth, async (req, res) => {
  try {
    const order = await orderService.cancelOrder(req.params.id, req.userId);
    res.json(order);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

// --- PROFILE ---
router.get('/me', requireAuth, async (req, res) => {
  const user = await User.findByPk(req.userId, {
    attributes: ['id', 'email', 'name', 'points'],
  });
  if (!user) return res.status(404).json({ error: 'Not found' });
  res.json(user);
});

module.exports = router;