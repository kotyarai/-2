const express = require('express');
const path = require('path');
const cookieParser = require('cookie-parser');

const apiRoutes = require('./routes/api');
const pageRoutes = require('./routes/pages');

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

app.use('/api', apiRoutes);
app.use('/', pageRoutes);

app.use((req, res) => res.status(404).render('index', { userId: null }));

module.exports = app;