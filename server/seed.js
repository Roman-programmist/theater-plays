const db = require('./database');

// Добавляем тестовый спектакль
db.run(`
  INSERT INTO plays (title, cover_image, annotation, description, director)
  VALUES (?, ?, ?, ?, ?)
`, [
  'Гамлет',
  '/uploads/placeholder.jpg',
  'Трагедия о мести, любви и безумии в датском королевстве.',
  'Принц Гамлет узнаёт, что его дядя убил отца и женился на матери. В поисках мести он притворяется безумным, но это приводит к трагическим последствиям для всех вокруг.',
  'Константин Богомолов'
], function(err) {
  if (err) {
    console.error('Ошибка:', err.message);
  } else {
    const playId = this.lastID;
    console.log(`Спектакль создан с ID: ${playId}`);
    
    // Добавляем актёров
    const actors = [
      [playId, 'Иван Иванов', 'Гамлет'],
      [playId, 'Петр Петров', 'Клавдий'],
      [playId, 'Анна Сидорова', 'Гертруда'],
      [playId, 'Мария Иванова', 'Офелия']
    ];
    
    actors.forEach(([pid, name, role]) => {
      db.run(`
        INSERT INTO actors (play_id, full_name, role)
        VALUES (?, ?, ?)
      `, [pid, name, role], (err) => {
        if (!err) {
          console.log(`Актёр добавлен: ${name} — ${role}`);
        }
      });
    });
    
    // Добавляем персонажей
    const characters = [
      [playId, 'Гамлет', 'Принц Датский, сын убитого короля.', null, null],
      [playId, 'Офелия', 'Дочь Полония, возлюбленная Гамлета.', null, null]
    ];
    
    characters.forEach(([pid, name, desc, photo, video]) => {
      db.run(`
        INSERT INTO characters (play_id, name, description, photo, video)
        VALUES (?, ?, ?, ?, ?)
      `, [pid, name, desc, photo, video], (err) => {
        if (!err) {
          console.log(`Персонаж добавлен: ${name}`);
        }
      });
    });
    
    console.log('Тестовые данные добавлены!');
    console.log('Откройте: http://localhost:3000/play.html?id=' + playId);
    db.close();
  }
});
