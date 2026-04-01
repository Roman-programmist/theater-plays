const express = require('express');
const router = express.Router();
const db = require('../database');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Настройка multer для загрузки файлов
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '..', '..', 'uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ storage: storage });

// ===== API для спектаклей =====

// Получить все спектакли
router.get('/plays', (req, res) => {
  db.all('SELECT * FROM plays ORDER BY created_at DESC', [], (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(rows);
  });
});

// Получить один спектакль с актёрами и персонажами
router.get('/plays/:id', (req, res) => {
  const playId = req.params.id;

  db.get('SELECT * FROM plays WHERE id = ?', [playId], (err, play) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    if (!play) {
      res.status(404).json({ error: 'Спектакль не найден' });
      return;
    }

    // Получаем актёров
    db.all('SELECT * FROM actors WHERE play_id = ?', [playId], (err, actors) => {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }

      // Получаем персонажей
      db.all('SELECT * FROM characters WHERE play_id = ?', [playId], (err, characters) => {
        if (err) {
          res.status(500).json({ error: err.message });
          return;
        }

        // Для каждого персонажа получаем дополнительные фото
        const charactersWithPhotos = characters.map(character => ({
          ...character,
          photos: []
        }));

        const promises = charactersWithPhotos.map((character, index) => {
          return new Promise((resolve) => {
            db.all('SELECT * FROM character_photos WHERE character_id = ? ORDER BY sort_order', [character.id], (err, photos) => {
              charactersWithPhotos[index].photos = photos || [];
              resolve();
            });
          });
        });

        Promise.all(promises).then(() => {
          res.json({
            ...play,
            actors,
            characters: charactersWithPhotos
          });
        });
      });
    });
  });
});

// Создать спектакль
router.post('/plays', upload.single('cover_image'), (req, res) => {
  const { title, annotation, description, director } = req.body;
  const coverImage = req.file ? '/uploads/' + req.file.filename : null;

  db.run(
    'INSERT INTO plays (title, cover_image, annotation, description, director) VALUES (?, ?, ?, ?, ?)',
    [title, coverImage, annotation, description, director],
    function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      res.json({ id: this.lastID, message: 'Спектакль создан' });
    }
  );
});

// Обновить спектакль
router.put('/plays/:id', upload.single('cover_image'), (req, res) => {
  const { id } = req.params;
  const { title, annotation, description, director } = req.body;
  
  db.get('SELECT cover_image FROM plays WHERE id = ?', [id], (err, row) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }

    let coverImage = row?.cover_image;
    if (req.file) {
      coverImage = '/uploads/' + req.file.filename;
      // Удаляем старое изображение
      if (row?.cover_image) {
        const oldPath = path.join(__dirname, '..', '..', row.cover_image);
        if (fs.existsSync(oldPath)) {
          fs.unlinkSync(oldPath);
        }
      }
    }

    db.run(
      'UPDATE plays SET title = ?, cover_image = ?, annotation = ?, description = ?, director = ? WHERE id = ?',
      [title, coverImage, annotation, description, director, id],
      function(err) {
        if (err) {
          res.status(500).json({ error: err.message });
          return;
        }
        res.json({ message: 'Спектакль обновлён' });
      }
    );
  });
});

// Удалить спектакль
router.delete('/plays/:id', (req, res) => {
  const { id } = req.params;

  db.get('SELECT cover_image FROM plays WHERE id = ?', [id], (err, row) => {
    if (row?.cover_image) {
      const oldPath = path.join(__dirname, '..', '..', row.cover_image);
      if (fs.existsSync(oldPath)) {
        fs.unlinkSync(oldPath);
      }
    }

    db.run('DELETE FROM plays WHERE id = ?', [id], function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      res.json({ message: 'Спектакль удалён' });
    });
  });
});

// ===== API для актёров =====

// Добавить актёра
router.post('/actors', upload.single('photo'), (req, res) => {
  const { play_id, full_name, role } = req.body;
  const photo = req.file ? '/uploads/' + req.file.filename : null;

  db.run(
    'INSERT INTO actors (play_id, full_name, role, photo) VALUES (?, ?, ?, ?)',
    [play_id, full_name, role, photo],
    function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      res.json({ id: this.lastID, message: 'Актёр добавлен' });
    }
  );
});

// Удалить актёра
router.delete('/actors/:id', (req, res) => {
  const { id } = req.params;

  db.get('SELECT photo FROM actors WHERE id = ?', [id], (err, row) => {
    if (row?.photo) {
      const oldPath = path.join(__dirname, '..', '..', row.photo);
      if (fs.existsSync(oldPath)) {
        fs.unlinkSync(oldPath);
      }
    }

    db.run('DELETE FROM actors WHERE id = ?', [id], function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      res.json({ message: 'Актёр удалён' });
    });
  });
});

// Обновить актёра
router.put('/actors/:id', upload.single('photo'), (req, res) => {
  const { id } = req.params;
  const { play_id, full_name, role } = req.body;
  const photo = req.file ? '/uploads/' + req.file.filename : null;

  db.get('SELECT photo FROM actors WHERE id = ?', [id], (err, row) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }

    let currentPhoto = row?.photo;
    if (req.file) {
      currentPhoto = '/uploads/' + req.file.filename;
      if (row?.photo) {
        const oldPath = path.join(__dirname, '..', '..', row.photo);
        if (fs.existsSync(oldPath)) {
          fs.unlinkSync(oldPath);
        }
      }
    }

    db.run(
      'UPDATE actors SET play_id = ?, full_name = ?, role = ?, photo = ? WHERE id = ?',
      [play_id, full_name, role, currentPhoto, id],
      function(err) {
        if (err) {
          res.status(500).json({ error: err.message });
          return;
        }
        res.json({ message: 'Актёр обновлён' });
      }
    );
  });
});

// ===== API для персонажей =====

// Добавить персонажа
router.post('/characters', upload.fields([{ name: 'photo' }, { name: 'video' }]), (req, res) => {
  const { play_id, name, description } = req.body;
  const photo = req.files.photo ? '/uploads/' + req.files.photo[0].filename : null;
  const video = req.files.video ? '/uploads/' + req.files.video[0].filename : null;

  db.run(
    'INSERT INTO characters (play_id, name, description, photo, video) VALUES (?, ?, ?, ?, ?)',
    [play_id, name, description, photo, video],
    function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      res.json({ id: this.lastID, message: 'Персонаж добавлен' });
    }
  );
});

// Обновить персонажа
router.put('/characters/:id', upload.fields([{ name: 'photo' }, { name: 'video' }]), (req, res) => {
  const { id } = req.params;
  const { name, description } = req.body;

  db.get('SELECT photo, video FROM characters WHERE id = ?', [id], (err, row) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }

    let photo = row?.photo;
    let video = row?.video;
    
    if (req.files.photo) {
      photo = '/uploads/' + req.files.photo[0].filename;
      if (row?.photo) {
        const oldPath = path.join(__dirname, '..', '..', row.photo);
        if (fs.existsSync(oldPath)) {
          fs.unlinkSync(oldPath);
        }
      }
    }
    
    if (req.files.video) {
      video = '/uploads/' + req.files.video[0].filename;
      if (row?.video) {
        const oldPath = path.join(__dirname, '..', '..', row.video);
        if (fs.existsSync(oldPath)) {
          fs.unlinkSync(oldPath);
        }
      }
    }

    db.run(
      'UPDATE characters SET name = ?, description = ?, photo = ?, video = ? WHERE id = ?',
      [name, description, photo, video, id],
      function(err) {
        if (err) {
          res.status(500).json({ error: err.message });
          return;
        }
        res.json({ message: 'Персонаж обновлён' });
      }
    );
  });
});

// Удалить персонажа
router.delete('/characters/:id', (req, res) => {
  const { id } = req.params;

  db.get('SELECT photo, video FROM characters WHERE id = ?', [id], (err, row) => {
    if (row?.photo) {
      const oldPath = path.join(__dirname, '..', '..', row.photo);
      if (fs.existsSync(oldPath)) {
        fs.unlinkSync(oldPath);
      }
    }
    if (row?.video) {
      const oldPath = path.join(__dirname, '..', '..', row.video);
      if (fs.existsSync(oldPath)) {
        fs.unlinkSync(oldPath);
      }
    }

    // Удаляем дополнительные фото
    db.all('SELECT photo FROM character_photos WHERE character_id = ?', [id], (err, photos) => {
      if (photos) {
        photos.forEach(p => {
          const oldPath = path.join(__dirname, '..', '..', p.photo);
          if (fs.existsSync(oldPath)) {
            fs.unlinkSync(oldPath);
          }
        });
      }

      db.run('DELETE FROM character_photos WHERE character_id = ?', [id], () => {
        db.run('DELETE FROM characters WHERE id = ?', [id], function(err) {
          if (err) {
            res.status(500).json({ error: err.message });
            return;
          }
          res.json({ message: 'Персонаж удалён' });
        });
      });
    });
  });
});

// ===== API для дополнительных фото персонажей =====

// Добавить фото персонажа
router.post('/character-photos', upload.single('photo'), (req, res) => {
  const { character_id, sort_order } = req.body;
  const photo = req.file ? '/uploads/' + req.file.filename : null;

  db.run(
    'INSERT INTO character_photos (character_id, photo, sort_order) VALUES (?, ?, ?)',
    [character_id, photo, sort_order || 0],
    function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      res.json({ id: this.lastID, message: 'Фото добавлено' });
    }
  );
});

// Удалить фото персонажа
router.delete('/character-photos/:id', (req, res) => {
  const { id } = req.params;

  db.get('SELECT photo FROM character_photos WHERE id = ?', [id], (err, row) => {
    if (row?.photo) {
      const oldPath = path.join(__dirname, '..', '..', row.photo);
      if (fs.existsSync(oldPath)) {
        fs.unlinkSync(oldPath);
      }
    }

    db.run('DELETE FROM character_photos WHERE id = ?', [id], function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      res.json({ message: 'Фото удалено' });
    });
  });
});

module.exports = { router, upload };
