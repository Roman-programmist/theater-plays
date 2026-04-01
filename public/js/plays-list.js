// Загрузка спектаклей
async function loadPlays() {
  try {
    const response = await fetch('/api/plays');
    const plays = await response.json();
    
    const container = document.getElementById('playsContainer');
    
    if (plays.length === 0) {
      container.innerHTML = `
        <div class="no-plays">
          <p>Спектакли пока не добавлены</p>
          <a href="/" style="color: var(--color-red); margin-top: 20px; display: inline-block;">← На главную</a>
        </div>
      `;
      // Шторы раздвигаются за 2.5 секунды
      console.log('[ШТОРЫ plays-list] Добавляем класс loaded');
      document.body.classList.add('loaded');
      return;
    }
    
    container.innerHTML = plays.map(play => `
      <a href="/play.html?id=${play.id}" class="play-list-card">
        <div class="play-list-card-image-wrapper">
          <img 
            src="${play.cover_image || '/uploads/placeholder.jpg'}" 
            alt="${play.title}" 
            class="play-list-card-image"
          >
        </div>
        <div class="play-list-card-info">
          <h3 class="play-list-card-title">${play.title}</h3>
          <p class="play-list-card-annotation">${play.annotation || play.description || ''}</p>
          <div class="play-list-card-meta">
            <span><strong>Режиссёр:</strong> ${play.director || '—'}</span>
          </div>
        </div>
      </a>
    `).join('');
    
    // Шторы раздвигаются за 2.5 секунды
    console.log('[ШТОРЫ plays-list] Добавляем класс loaded');
    document.body.classList.add('loaded');
    
  } catch (error) {
    console.error('Ошибка загрузки спектаклей:', error);
    document.getElementById('playsContainer').innerHTML = `
      <div class="no-plays">
        <p>Ошибка загрузки спектаклей</p>
      </div>
    `;
  }
}

// Загружаем при готовности документа
document.addEventListener('DOMContentLoaded', loadPlays);
