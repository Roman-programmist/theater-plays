const express = require('express');
const router = express.Router();

// ===== Авторизация администратора =====

// Вход
router.post('/login', (req, res) => {
  try {
    const { login, password } = req.body;
    
    console.log('[AUTH] === Попытка входа ===');
    console.log('[AUTH] Получено:', { login, password });
    console.log('[AUTH] process.env.ADMIN_LOGIN:', process.env.ADMIN_LOGIN);
    console.log('[AUTH] process.env.ADMIN_PASSWORD:', process.env.ADMIN_PASSWORD ? '***' : 'ПУСТО!');
    console.log('[AUTH] Тип ADMIN_LOGIN:', typeof process.env.ADMIN_LOGIN);
    console.log('[AUTH] Тип ADMIN_PASSWORD:', typeof process.env.ADMIN_PASSWORD);

    const adminLogin = process.env.ADMIN_LOGIN;
    const adminPassword = process.env.ADMIN_PASSWORD;

    console.log('[AUTH] Сравнение login:', login === adminLogin, `( "${login}" === "${adminLogin}" )`);
    console.log('[AUTH] Сравнение password:', password === adminPassword, `( "${password}" === "${adminPassword}" )`);

    if (login === adminLogin && password === adminPassword) {
      req.session.isAdmin = true;
      console.log('[AUTH] ✓ Вход успешен');
      res.json({ success: true, message: 'Вход выполнен' });
    } else {
      console.log('[AUTH] ✗ Вход отклонён - неверные данные');
      res.status(401).json({ success: false, message: 'Неверный логин или пароль' });
    }
  } catch (error) {
    console.error('[AUTH] ОШИБКА:', error);
    res.status(500).json({ success: false, message: 'Ошибка сервера: ' + error.message });
  }
});

// Выход
router.post('/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      res.status(500).json({ error: 'Ошибка выхода' });
      return;
    }
    res.json({ success: true, message: 'Выход выполнен' });
  });
});

// Проверка сессии
router.get('/check', (req, res) => {
  if (req.session.isAdmin) {
    res.json({ authenticated: true });
  } else {
    res.status(401).json({ authenticated: false });
  }
});

module.exports = router;
