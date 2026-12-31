const path = require('path');
const express = require('express');
const cookieParser = require('cookie-parser');
const routes = require('./routes');
const { tampilkan } = require('./controllers/foto.controller');
const { tanganiError } = require('./middleware/error');

const PUBLIC = path.join(__dirname, '../public');
const app = express();
app.disable('x-powered-by');

app.use((req, res, next) => {
  res.set({
    'Content-Security-Policy': "default-src 'self'; img-src 'self' blob:; frame-ancestors 'none'",
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'same-origin',
  });
  next();
});

app.use('/api', express.json({ limit: '100kb' }), cookieParser(), routes);
app.get('/foto/:nama', tampilkan);
app.use(express.static(PUBLIC));
app.use((req, res) => res.status(404).sendFile(path.join(PUBLIC, '404.html')));
app.use(tanganiError);

module.exports = app;
