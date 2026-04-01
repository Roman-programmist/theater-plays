# Театральные Спектакли

Сайт театральных спектаклей с админ-панелью. Светлый дизайн с объёмными красными шторами и анимацией при загрузке.

## 🚀 Быстрый старт

### 1. Установка зависимостей

```bash
npm install
```

### 2. Настройка

Скопируйте `.env.example` в `.env` и настройте переменные:

```env
PORT=3000
ADMIN_LOGIN=admin
ADMIN_PASSWORD=adminteatra2026
SESSION_SECRET=my_super_secret_key_change_in_production
NODE_ENV=development
```

### 3. Запуск

```bash
npm start
```

Откройте в браузере: **http://localhost:3000**

### 4. Админ-панель

**URL:** http://localhost:3000/admin

**По умолчанию:**
- Логин: `admin`
- Пароль: `adminteatra2026`

---

## 📁 Структура проекта

```
CK/
├── public/                         # Статические файлы
│   ├── index.html                  # Главная страница
│   ├── plays.html                  # Список всех спектаклей
│   ├── play.html                   # Страница одного спектакля
│   ├── css/
│   │   ├── style.css               # Стили главной страницы
│   │   ├── plays-list.css          # Стили списка спектаклей
│   │   ├── play.css                # Стили страницы спектакля
│   │   └── admin.css               # Стили админ-панели
│   ├── js/
│   │   ├── main.js                 # Логика главной страницы
│   │   ├── plays-list.js           # Логика списка спектаклей
│   │   └── play.js                 # Логика страницы спектакля
│   ├── admin/
│   │   ├── login.html              # Вход для админа
│   │   ├── dashboard.html          # Панель управления
│   │   └── admin.js                # Логика админки
│   └── images/
│       └── placeholder.html        # Заглушка для изображений
├── server/
│   ├── server.js                   # Express сервер
│   ├── database.js                 # SQLite подключение
│   └── routes/
│       ├── api.js                  # API маршруты (спектакли, актёры, персонажи)
│       └── auth.js                 # Авторизация
├── uploads/                        # Загруженные файлы (фото, видео)
├── package.json
├── .env                            # Переменные окружения
└── README.md
```

---

## 🎨 Функционал

### Главная страница
- **Анимация красных штор** при загрузке (объёмные, с складками и кистями)
- **Светлый дизайн** (кремовый фон, чёрный текст, красные акценты)
- **Герой-секция** с приветствием
- **Список спектаклей** с обложками и краткой информацией
- **Секция "О театре"**

### Страница спектакля (`/play.html?id=1`)
- **Полноэкранная обложка** с названием
- **Краткая аннотация** (выделенный блок)
- **Полное описание** спектакля
- **Режиссёр и сценарий**
- **Актёры и роли** (карточки)
- **Персонажи** с фото и видео

### Список всех спектаклей (`/plays`)
- **Сетка спектаклей** с обложками
- **Фильтры и сортировка** (можно добавить)
- **Навигация** на главную и страницы спектаклей

### Админ-панель (`/admin`)
- **Авторизация** по логину/паролю
- **CRUD спектаклей**:
  - Создание/редактирование/удаление
  - **Краткая аннотация** (обязательное поле)
  - Полное описание
  - Загрузка обложки
- **Управление актёрами**:
  - Добавление/удаление
  - ФИО и роль
- **Управление персонажами**:
  - Фото (загрузка файлов)
  - Описание
  - Ссылки на видео (YouTube/Vimeo)

---

## 🌐 Деплой на Render

### 1. Подготовка репозитория

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin <ваш-repo>
git push -u origin main
```

### 2. Создание сервиса на Render

1. Войдите на [render.com](https://render.com) через GitHub
2. Нажмите **New +** → **Web Service**
3. Выберите ваш репозиторий
4. Настройте:
   - **Name:** theater-plays
   - **Region:** Frankfurt (или ближайший)
   - **Branch:** main
   - **Root Directory:** (оставьте пустым)
   - **Runtime:** Node
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`

### 3. Переменные окружения

В разделе **Environment** добавьте:

```
PORT=3000
ADMIN_LOGIN=admin
ADMIN_PASSWORD=your_secure_password
SESSION_SECRET=your_random_secret_key_12345
NODE_ENV=production
```

### 4. Деплой

Нажмите **Create Web Service**

После деплоя сайт будет доступен по адресу: `https://theater-plays.onrender.com`

---

## ⚠️ Важно

### Для Render (production)

SQLite на Render **не сохраняет данные** между перезапусками! Для production рекомендуется:

1. **PostgreSQL** (бесплатно на Render):
   - Создайте базу: New + → PostgreSQL
   - Подключите к сервису
   - Установите пакет: `npm install pg`
   - Обновите `database.js`

2. **Или используйте внешнее хранилище** для файлов (S3, Cloudinary)

---

## 🛠️ Технологии

- **Frontend:** HTML5, CSS3, JavaScript (ES6+)
- **Backend:** Node.js, Express
- **База данных:** SQLite
- **Загрузка файлов:** Multer
- **Сессии:** express-session
- **Шрифты:** Playfair Display, Roboto (Google Fonts)

---

## 📝 Структура базы данных

### plays (Спектакли)
| Поле | Тип | Описание |
|------|-----|----------|
| id | INTEGER | ID спектакля |
| title | TEXT | Название |
| cover_image | TEXT | Путь к обложке |
| annotation | TEXT | Краткая аннотация |
| description | TEXT | Полное описание |
| director | TEXT | Режиссёр |
| screenplay | TEXT | Сценарий |
| created_at | DATETIME | Дата создания |

### actors (Актёры)
| Поле | Тип | Описание |
|------|-----|----------|
| id | INTEGER | ID актёра |
| play_id | INTEGER | ID спектакля |
| full_name | TEXT | ФИО актёра |
| role | TEXT | Роль |

### characters (Персонажи)
| Поле | Тип | Описание |
|------|-----|----------|
| id | INTEGER | ID персонажа |
| play_id | INTEGER | ID спектакля |
| name | TEXT | Имя персонажа |
| description | TEXT | Описание |
| photo | TEXT | Путь к фото |
| video_url | TEXT | Ссылка на видео |

---

## 🔗 Маршруты

### Публичные
- `GET /` — Главная страница
- `GET /plays` — Список всех спектаклей
- `GET /play.html?id=1` — Страница спектакля
- `GET /admin` — Админ-панель (требует авторизации)
- `GET /admin/login` — Вход для админа

### API
- `GET /api/plays` — Список спектаклей
- `GET /api/plays/:id` — Один спектакль с актёрами и персонажами
- `POST /api/plays` — Создать спектакль
- `PUT /api/plays/:id` — Обновить спектакль
- `DELETE /api/plays/:id` — Удалить спектакль
- `POST /api/actors` — Добавить актёра
- `DELETE /api/actors/:id` — Удалить актёра
- `POST /api/characters` — Добавить персонажа
- `PUT /api/characters/:id` — Обновить персонажа
- `DELETE /api/characters/:id` — Удалить персонажа
- `POST /api/auth/login` — Вход админа
- `POST /api/auth/logout` — Выход админа
- `GET /api/auth/check` — Проверка сессии

---

## 📝 Лицензия

MIT
