const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Путь к базе данных
const dbPath = path.join(__dirname, '..', 'db.sqlite');

// Подключение к базе данных
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Ошибка подключения к базе данных:', err.message);
  } else {
    console.log('Подключено к базе данных SQLite');
    initDatabase();
  }
});

// Инициализация таблиц
function initDatabase() {
  // Таблица спектаклей
  db.run(`
    CREATE TABLE IF NOT EXISTS plays (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      cover_image TEXT,
      annotation TEXT,
      description TEXT,
      director TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Таблица актёров
  db.run(`
    CREATE TABLE IF NOT EXISTS actors (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      play_id INTEGER NOT NULL,
      full_name TEXT NOT NULL,
      role TEXT NOT NULL,
      photo TEXT,
      FOREIGN KEY (play_id) REFERENCES plays(id) ON DELETE CASCADE
    )
  `);

  // Таблица персонажей
  db.run(`
    CREATE TABLE IF NOT EXISTS characters (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      play_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      description TEXT,
      photo TEXT,
      video TEXT,
      FOREIGN KEY (play_id) REFERENCES plays(id) ON DELETE CASCADE
    )
  `);

  // Таблица дополнительных фото персонажей
  db.run(`
    CREATE TABLE IF NOT EXISTS character_photos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      character_id INTEGER NOT NULL,
      photo TEXT NOT NULL,
      sort_order INTEGER DEFAULT 0,
      FOREIGN KEY (character_id) REFERENCES characters(id) ON DELETE CASCADE
    )
  `);

  console.log('Таблицы созданы/проверены');
}

module.exports = db;
