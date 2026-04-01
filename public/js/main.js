// ===== Загрузка и анимация штор =====
console.log('[ШТОРЫ] DOMContentLoaded - старт');

document.addEventListener('DOMContentLoaded', () => {
  console.log('[ШТОРЫ] DOMContentLoaded сработал');
  
  // Ждём полной загрузки страницы (все изображения, стили)
  window.addEventListener('load', () => {
    console.log('[ШТОРЫ] window.load сработал - открываем шторы за 2.5 секунды');
    // Шторы раздвигаются за 2.5 секунды (transition: 2.5s в CSS)
    document.body.classList.add('loaded');
    console.log('[ШТОРЫ] Класс loaded добавлен - шторы раздвигаются 2.5 секунды');
  });

  // Загрузка спектаклей
  loadPlays();
});

// ===== Загрузка спектаклей =====
async function loadPlays() {
  try {
    const response = await fetch('/api/plays');
    const plays = await response.json();
    
    const container = document.getElementById('playsContainer');
    
    if (plays.length === 0) {
      container.innerHTML = `
        <div class="no-plays">
          <p>Спектакли пока не добавлены</p>
        </div>
      `;
      return;
    }
    
    container.innerHTML = plays.map(play => `
      <a href="/play.html?id=${play.id}" class="play-card">
        <div class="play-card-image-wrapper">
          <img 
            src="${play.cover_image || '/uploads/placeholder.jpg'}" 
            alt="${play.title}" 
            class="play-card-image"
          >
        </div>
        <div class="play-card-info">
          <h3 class="play-card-title">${play.title}</h3>
          <p class="play-card-annotation">${play.annotation || play.description || ''}</p>
          <div class="play-card-meta">
            <span><strong>Режиссёр:</strong> ${play.director || '—'}</span>
          </div>
        </div>
      </a>
    `).join('');
    
  } catch (error) {
    console.error('Ошибка загрузки спектаклей:', error);
  }
}
