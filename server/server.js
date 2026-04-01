require('dotenv').config();

console.log('[SERVER] .env загружен:');
console.log('[SERVER] PORT:', process.env.PORT);
console.log('[SERVER] ADMIN_LOGIN:', process.env.ADMIN_LOGIN);
console.log('[SERVER] ADMIN_PASSWORD:', process.env.ADMIN_PASSWORD ? '***' : 'НЕ ЗАГРУЖЕН!');
console.log('[SERVER] SESSION_SECRET:', process.env.SESSION_SECRET ? '***' : 'НЕ ЗАГРУЖЕН!');
console.log('[SERVER] NODE_ENV:', process.env.NODE_ENV);

const express = require('express');
const session = require('express-session');
const path = require('path');
const apiRouter = require('./routes/api').router;
const authRouter = require('./routes/auth');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Логирование запросов
app.use((req, res, next) => {
  console.log(`[HTTP] ${req.method} ${req.path}`);
  if (req.method === 'POST' && req.body) {
    console.log('[HTTP] Body:', JSON.stringify(req.body).substring(0, 100));
  }
  next();
});

// Статические файлы
app.use(express.static(path.join(__dirname, '..', 'public')));
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

// Сессии
app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: { 
    secure: process.env.NODE_ENV === 'production',
    maxAge: 24 * 60 * 60 * 1000 // 24 часа
  }
}));

// Маршруты API
app.use('/api/auth', authRouter);
app.use('/api', apiRouter);

// Маршрут для админ-панели
app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'admin', 'dashboard.html'));
});

// Страница входа админа
app.get('/admin/login', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'admin', 'login.html'));
});

// Редактор спектакля
app.get('/admin/play/new', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'admin', 'play-editor.html'));
});

// Страница спектакля
app.get('/play/:id', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'play.html'));
});

// Страница всех спектаклей
app.get('/plays', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'plays.html'));
});

// Главная страница для всех остальных запросов
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'index.html'));
});

// Запуск сервера
app.listen(PORT, () => {
  console.log(`Сервер запущен на порту ${PORT}`);
  console.log(`Откройте в браузере: http://localhost:${PORT}`);
});
