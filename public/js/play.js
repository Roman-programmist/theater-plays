// Получаем ID спектакля из URL
const urlParams = new URLSearchParams(window.location.search);
const playId = urlParams.get('id');

console.log('[ШТОРЫ play.js] Страница спектакля, ID:', playId);

// Загрузка спектакля
async function loadPlay() {
  if (!playId) {
    window.location.href = '/';
    return;
  }

  try {
    const response = await fetch(`/api/plays/${playId}`);

    if (!response.ok) {
      throw new Error('Спектакль не найден');
    }

    const play = await response.json();

    // Обновляем заголовок страницы
    document.title = `${play.title} — Театральные Спектакли`;

    // Заполняем герой-секцию
    document.getElementById('heroCover').src = play.cover_image || '/uploads/placeholder.jpg';
    document.getElementById('heroCover').alt = play.title;
    document.getElementById('playTitle').textContent = play.title;
    document.getElementById('playDirector').textContent = play.director || 'Не указано';

    // О спектакле
    const descriptionText = play.annotation || play.description || '';
    document.getElementById('playDescription').textContent = descriptionText;

    // Актёры
    const actorsContainer = document.getElementById('playActors');
    if (play.actors && play.actors.length > 0) {
      actorsContainer.innerHTML = play.actors.map(actor => `
        <div class="actor-card">
          ${actor.photo ? `<img src="${actor.photo}" alt="${actor.full_name}" class="actor-avatar">` : ''}
          <h3 class="actor-name">${actor.full_name}</h3>
          <p class="actor-role">${actor.role || 'Роль не указана'}</p>
        </div>
      `).join('');
    } else {
      actorsContainer.innerHTML = '<p style="color: var(--color-gray); text-align: center;">Актёры не указаны</p>';
    }

    // Персонажи
    const charactersContainer = document.getElementById('playCharacters');
    if (play.characters && play.characters.length > 0) {
      charactersContainer.innerHTML = play.characters.map(character => {
        const videoClass = character.video ? 'video-vertical' : '';
        return `
        <div class="character-full-card">
          <img
            src="${character.photo || '/uploads/placeholder.jpg'}"
            alt="${character.name}"
            class="character-full-photo ${videoClass}"
          >
          <div class="character-full-info">
            <h3 class="character-full-name">${character.name}</h3>
            <p class="character-full-description">${character.description || ''}</p>
            ${character.video ? `
              <div class="character-full-video ${videoClass}">
                <video controls>
                  <source src="/uploads/${character.video.replace('/uploads/', '')}" type="video/mp4">
                </video>
              </div>
            ` : ''}
          </div>
        </div>
      `}).join('');
    } else {
      charactersContainer.innerHTML = '<p style="color: var(--color-gray); text-align: center;">Персонажи не указаны</p>';
    }

    // Показываем контент, скрываем загрузку
    document.getElementById('loading').style.display = 'none';
    document.getElementById('playContent').style.display = 'block';
    console.log('[ШТОРЫ play.js] Контент показан - открываем шторы за 2.5 секунды');

    // Шторы раздвигаются за 2.5 секунды
    document.body.classList.add('loaded');
    console.log('[ШТОРЫ play.js] Класс loaded добавлен');

  } catch (error) {
    console.error('Ошибка загрузки спектакля:', error);
    document.getElementById('loading').innerHTML = `
      <h2 style="color: var(--color-gray);">Спектакль не найден</h2>
      <a href="/" style="color: var(--color-red); margin-top: 20px; display: inline-block;">← На главную</a>
    `;
  }
}

// Загружаем при готовности документа
document.addEventListener('DOMContentLoaded', loadPlay);
