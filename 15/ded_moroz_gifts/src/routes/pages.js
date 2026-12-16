const express = require('express');
const { Gift, User, Order } = require('../models');
const { optionalAuth } = require('../middlewares/auth');

const router = express.Router();

router.get('/', optionalAuth, async (req, res) => {
  res.render('index', { userId: req.userId || null });
});

router.get('/login', (req, res) => res.render('login'));
router.get('/register', (req, res) => res.render('register'));

router.get('/gifts', optionalAuth, async (req, res) => {
  const gifts = await Gift.findAll();
  let userPoints = 0;
  if (req.userId) {
    const user = await User.findByPk(req.userId);
    userPoints = user ? user.points : 0;
  }
  res.render('gifts', { gifts, userPoints, loggedIn: !!req.userId });
});

router.get('/profile', optionalAuth, async (req, res) => {
  if (!req.userId) return res.redirect('/login');
  const user = await User.findByPk(req.userId);
  if (!user) return res.redirect('/login');
  res.render('profile', { user });
});

router.get('/orders', optionalAuth, async (req, res) => {
  if (!req.userId) return res.redirect('/login');
  const orders = await Order.findAll({
    where: { userId: req.userId },
    include: [Gift],
    order: [['createdAt', 'DESC']],
  });
  res.render('orders', { orders });
});

module.exports = router;