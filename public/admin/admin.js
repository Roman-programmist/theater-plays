// ===== Проверка авторизации =====
const isLoginPage = window.location.pathname.includes('login.html') || window.location.pathname === '/admin/login';
const isDashboardPage = window.location.pathname.includes('dashboard.html') || window.location.pathname === '/admin' || window.location.pathname === '/admin/';

console.log('[ADMIN] Path:', window.location.pathname);
console.log('[ADMIN] isDashboardPage:', isDashboardPage);
console.log('[ADMIN] isLoginPage:', isLoginPage);

// Проверка сессии при загрузке
async function checkAuth() {
  try {
    const response = await fetch('/api/auth/check');
    const data = await response.json();
    
    if (isDashboardPage && !data.authenticated) {
      window.location.href = '/admin/login.html';
      return;
    }
    
    if (isLoginPage && data.authenticated) {
      window.location.href = '/admin';
      return;
    }
  } catch (error) {
    console.error('Ошибка проверки авторизации:', error);
  }
}

checkAuth();

// ===== Логин =====
if (isLoginPage) {
  console.log('[LOGIN] Страница логина обнаружена');
  
  document.addEventListener('DOMContentLoaded', () => {
    console.log('[LOGIN] DOMContentLoaded сработал');
    
    const loginForm = document.getElementById('loginForm');
    const formMessage = document.getElementById('formMessage');
    
    console.log('[LOGIN] loginForm:', loginForm);

    if (!loginForm) {
      console.error('[LOGIN] Форма не найдена!');
      return;
    }

    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      console.log('[LOGIN] Форма отправлена');

      const login = document.getElementById('login').value;
      const password = document.getElementById('password').value;
      
      console.log('[LOGIN] Данные:', { login, password });

      try {
        console.log('[LOGIN] Отправка запроса на /api/auth/login');
        
        const response = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ login, password })
        });

        console.log('[LOGIN] Ответ сервера:', response.status);
        
        const data = await response.json();
        console.log('[LOGIN] Данные ответа:', data);

        if (data.success) {
          formMessage.textContent = 'Вход выполнен...';
          formMessage.className = 'form-message success';
          setTimeout(() => {
            window.location.href = '/admin';
          }, 1000);
        } else {
          formMessage.textContent = data.message;
          formMessage.className = 'form-message error';
        }
      } catch (error) {
        console.error('[LOGIN] Ошибка:', error);
        formMessage.textContent = 'Ошибка подключения';
        formMessage.className = 'form-message error';
      }
    });
  });
}

// ===== Админ-панель (Dashboard) =====
if (isDashboardPage) {
  document.addEventListener('DOMContentLoaded', () => {
    console.log('[ADMIN] DOMContentLoaded сработал');
    
    const addPlayBtn = document.getElementById('addPlayBtn');
    const logoutBtn = document.getElementById('logoutBtn');
    
    console.log('[ADMIN] addPlayBtn:', addPlayBtn);
    console.log('[ADMIN] logoutBtn:', logoutBtn);

    if (!addPlayBtn || !logoutBtn) {
      console.error('Элементы админ-панели не найдены');
      console.error('addPlayBtn:', addPlayBtn);
      console.error('logoutBtn:', logoutBtn);
      return;
    }
    
    let currentPlayId = null;

    // Выход
    logoutBtn.addEventListener('click', async (e) => {
      e.preventDefault();
      await fetch('/api/auth/logout', { method: 'POST' });
      window.location.href = '/admin/login.html';
    });
    
    // Загрузка спектаклей
    async function loadPlays() {
      try {
        const response = await fetch('/api/plays');
        const plays = await response.json();
        
        const container = document.getElementById('playsList');
        
        if (plays.length === 0) {
          container.innerHTML = '<p style="color: var(--color-gray);">Спектакли не добавлены</p>';
          return;
        }
        
        container.innerHTML = plays.map(play => `
          <div class="play-item" data-id="${play.id}">
            <img src="${play.cover_image || '/uploads/placeholder.jpg'}" alt="${play.title}" class="play-item-image">
            <div class="play-item-info">
              <h3 class="play-item-title">${play.title}</h3>
              <p class="play-item-meta"><strong>Аннотация:</strong> ${play.annotation || 'Не указана'}</p>
              <p class="play-item-meta">Режиссёр: ${play.director || 'Не указан'}</p>
            </div>
            <div class="play-item-actions">
              <button class="btn-manage" onclick="window.location.href='/admin/play/new?id=${play.id}'">Редактировать</button>
              <button class="btn-delete" onclick="deletePlay(${play.id})">Удалить</button>
            </div>
          </div>
        `).join('');
      } catch (error) {
        console.error('Ошибка загрузки спектаклей:', error);
      }
    }
    
    loadPlays();
    
    // Модальное окно спектакля
    const playModal = document.getElementById('playModal');
    const playForm = document.getElementById('playForm');
    const playModalClose = document.getElementById('playModalClose');
    const playFormCancel = document.getElementById('playFormCancel');
    const playCoverInput = document.getElementById('playCover');
    const playCoverPreview = document.getElementById('playCoverPreview');
    
    // Открытие модального окна добавления
    addPlayBtn.addEventListener('click', () => {
      currentPlayId = null;
      document.getElementById('playModalTitle').textContent = 'Добавить спектакль';
      playForm.reset();
      if (playCoverPreview) playCoverPreview.innerHTML = '';
      playModal.classList.add('active');
    });
    
    // Закрытие модального окна
    if (playModalClose) {
      playModalClose.addEventListener('click', () => {
        playModal.classList.remove('active');
      });
    }
    
    if (playFormCancel) {
      playFormCancel.addEventListener('click', () => {
        playModal.classList.remove('active');
      });
    }
    
    // Предпросмотр обложки
    if (playCoverInput) {
      playCoverInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
          const reader = new FileReader();
          reader.onload = (e) => {
            if (playCoverPreview) {
              playCoverPreview.innerHTML = `<img src="${e.target.result}" alt="Preview">`;
            }
          };
          reader.readAsDataURL(file);
        }
      });
    }
    
    // Сохранение спектакля
    playForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      const formData = new FormData();
      formData.append('title', document.getElementById('playTitle').value);
      formData.append('annotation', document.getElementById('playAnnotation').value);
      formData.append('description', document.getElementById('playDescription').value);
      formData.append('director', document.getElementById('playDirector').value);

      const coverFile = document.getElementById('playCover').files[0];
      if (coverFile) {
        formData.append('cover_image', coverFile);
      }
      
      const playId = document.getElementById('playId').value;
      const url = playId ? `/api/plays/${playId}` : '/api/plays';
      const method = playId ? 'PUT' : 'POST';
      
      try {
        const response = await fetch(url, {
          method,
          body: formData
        });
        
        if (response.ok) {
          playModal.classList.remove('active');
          loadPlays();
        } else {
          alert('Ошибка сохранения');
        }
      } catch (error) {
        console.error('Ошибка:', error);
        alert('Ошибка сохранения');
      }
    });
    
    // Редактирование спектакля
    window.editPlay = async (playId) => {
      try {
        const response = await fetch(`/api/plays/${playId}`);
        const play = await response.json();

        currentPlayId = playId;
        document.getElementById('playModalTitle').textContent = 'Редактировать спектакль';
        document.getElementById('playId').value = play.id;
        document.getElementById('playTitle').value = play.title;
        document.getElementById('playAnnotation').value = play.annotation || '';
        document.getElementById('playDescription').value = play.description || '';
        document.getElementById('playDirector').value = play.director || '';
        if (playCoverPreview) {
          playCoverPreview.innerHTML = play.cover_image
            ? `<img src="${play.cover_image}" alt="Cover">`
            : '';
        }

        playModal.classList.add('active');
      } catch (error) {
        console.error('Ошибка загрузки спектакля:', error);
      }
    };
    
    // Удаление спектакля
    window.deletePlay = async (playId) => {
      if (!confirm('Вы уверены, что хотите удалить этот спектакль?')) return;
      
      try {
        const response = await fetch(`/api/plays/${playId}`, { method: 'DELETE' });
        if (response.ok) {
          loadPlays();
        } else {
          alert('Ошибка удаления');
        }
      } catch (error) {
        console.error('Ошибка:', error);
        alert('Ошибка удаления');
      }
    };
    
    // ===== Управление актёрами и персонажами =====
    const manageModal = document.getElementById('manageModal');
    const manageModalClose = document.getElementById('manageModalClose');
    const manageTabs = document.querySelectorAll('.manage-tab');
    
    window.openManageModal = async (playId) => {
      currentPlayId = playId;
      document.getElementById('manageModalTitle').textContent = `Управление спектаклем #${playId}`;
      
      await loadActors(playId);
      await loadCharacters(playId);
      
      manageModal.classList.add('active');
    };
    
    if (manageModalClose) {
      manageModalClose.addEventListener('click', () => {
        manageModal.classList.remove('active');
      });
    }
    
    // Переключение табов
    manageTabs.forEach(tab => {
      tab.addEventListener('click', () => {
        manageTabs.forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.manage-section').forEach(s => s.classList.remove('active'));
        
        tab.classList.add('active');
        document.getElementById(`${tab.dataset.tab}Section`).classList.add('active');
      });
    });
    
    // ===== Актёры =====
    async function loadActors(playId) {
      try {
        const response = await fetch(`/api/plays/${playId}`);
        const play = await response.json();
        
        const container = document.getElementById('actorsList');
        container.innerHTML = (play.actors || []).map(actor => `
          <div class="manage-item">
            <div class="manage-item-info">
              <div class="manage-item-title">${actor.full_name}</div>
              <div class="manage-item-description">${actor.role}</div>
            </div>
            <div class="manage-item-actions">
              <button class="btn-delete btn-small" onclick="deleteActor(${actor.id})">Удалить</button>
            </div>
          </div>
        `).join('') || '<p style="color: var(--color-gray); font-size: 13px;">Актёры не добавлены</p>';
      } catch (error) {
        console.error('Ошибка загрузки актёров:', error);
      }
    }
    
    const actorModal = document.getElementById('actorModal');
    const actorModalClose = document.getElementById('actorModalClose');
    const actorFormCancel = document.getElementById('actorFormCancel');
    const addActorBtn = document.getElementById('addActorBtn');
    const actorForm = document.getElementById('actorForm');
    
    if (addActorBtn) {
      addActorBtn.addEventListener('click', () => {
        document.getElementById('actorPlayId').value = currentPlayId;
        document.getElementById('actorId').value = '';
        document.getElementById('actorModalTitle').textContent = 'Добавить актёра';
        actorForm.reset();
        actorModal.classList.add('active');
      });
    }
    
    if (actorModalClose) {
      actorModalClose.addEventListener('click', () => {
        actorModal.classList.remove('active');
      });
    }
    
    if (actorFormCancel) {
      actorFormCancel.addEventListener('click', () => {
        actorModal.classList.remove('active');
      });
    }
    
    if (actorForm) {
      actorForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const actorId = document.getElementById('actorId').value;
        const playId = document.getElementById('actorPlayId').value;

        const formData = {
          play_id: playId,
          full_name: document.getElementById('actorFullName').value,
          role: 'Роль не указана'
        };

        const url = actorId ? `/api/actors/${actorId}` : '/api/actors';
        const method = actorId ? 'PUT' : 'POST';

        try {
          const response = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(formData)
          });
          
          if (response.ok) {
            actorModal.classList.remove('active');
            loadActors(playId);
          } else {
            alert('Ошибка сохранения');
          }
        } catch (error) {
          console.error('Ошибка:', error);
          alert('Ошибка сохранения');
        }
      });
    }
    
    window.deleteActor = async (actorId) => {
      if (!confirm('Удалить актёра?')) return;
      
      try {
        const response = await fetch(`/api/actors/${actorId}`, { method: 'DELETE' });
        if (response.ok) {
          loadActors(currentPlayId);
        }
      } catch (error) {
        console.error('Ошибка:', error);
      }
    };
    
    // ===== Персонажи =====
    async function loadCharacters(playId) {
      try {
        const response = await fetch(`/api/plays/${playId}`);
        const play = await response.json();
        
        const container = document.getElementById('charactersList');
        container.innerHTML = (play.characters || []).map(character => `
          <div class="manage-item">
            <img src="${character.photo || '/images/placeholder.jpg'}" alt="${character.name}" class="manage-item-photo">
            <div class="manage-item-info">
              <div class="manage-item-title">${character.name}</div>
              <div class="manage-item-description">${character.description || ''}</div>
            </div>
            <div class="manage-item-actions">
              <button class="btn-edit btn-small" onclick="editCharacter(${character.id})">Ред.</button>
              <button class="btn-delete btn-small" onclick="deleteCharacter(${character.id})">Удалить</button>
            </div>
          </div>
        `).join('') || '<p style="color: var(--color-gray); font-size: 13px;">Персонажи не добавлены</p>';
      } catch (error) {
        console.error('Ошибка загрузки персонажей:', error);
      }
    }
    
    const characterModal = document.getElementById('characterModal');
    const characterModalClose = document.getElementById('characterModalClose');
    const characterFormCancel = document.getElementById('characterFormCancel');
    const addCharacterBtn = document.getElementById('addCharacterBtn');
    const characterForm = document.getElementById('characterForm');
    const characterPhotoInput = document.getElementById('characterPhoto');
    const characterPhotoPreview = document.getElementById('characterPhotoPreview');
    
    if (addCharacterBtn) {
      addCharacterBtn.addEventListener('click', () => {
        document.getElementById('characterPlayId').value = currentPlayId;
        document.getElementById('characterId').value = '';
        document.getElementById('characterModalTitle').textContent = 'Добавить персонажа';
        characterForm.reset();
        if (characterPhotoPreview) characterPhotoPreview.innerHTML = '';
        characterModal.classList.add('active');
      });
    }
    
    if (characterModalClose) {
      characterModalClose.addEventListener('click', () => {
        characterModal.classList.remove('active');
      });
    }
    
    if (characterFormCancel) {
      characterFormCancel.addEventListener('click', () => {
        characterModal.classList.remove('active');
      });
    }
    
    if (characterPhotoInput) {
      characterPhotoInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
          const reader = new FileReader();
          reader.onload = (e) => {
            if (characterPhotoPreview) {
              characterPhotoPreview.innerHTML = `<img src="${e.target.result}" alt="Preview">`;
            }
          };
          reader.readAsDataURL(file);
        }
      });
    }
    
    if (characterForm) {
      characterForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const characterId = document.getElementById('characterId').value;
        const playId = document.getElementById('characterPlayId').value;

        const formData = new FormData();
        formData.append('play_id', playId);
        formData.append('name', document.getElementById('characterName').value);
        formData.append('description', document.getElementById('characterDescription').value);

        const photoFile = document.getElementById('characterPhoto').files[0];
        if (photoFile) {
          formData.append('photo', photoFile);
        }
        
        const url = characterId ? `/api/characters/${characterId}` : '/api/characters';
        const method = characterId ? 'PUT' : 'POST';
        
        try {
          const response = await fetch(url, { method, body: formData });
          
          if (response.ok) {
            characterModal.classList.remove('active');
            loadCharacters(playId);
          } else {
            alert('Ошибка сохранения');
          }
        } catch (error) {
          console.error('Ошибка:', error);
          alert('Ошибка сохранения');
        }
      });
    }
    
    window.editCharacter = async (characterId) => {
      alert('Функция редактирования в разработке. Используйте удаление и добавление.');
    };
    
    window.deleteCharacter = async (characterId) => {
      if (!confirm('Удалить персонажа?')) return;
      
      try {
        const response = await fetch(`/api/characters/${characterId}`, { method: 'DELETE' });
        if (response.ok) {
          loadCharacters(currentPlayId);
        }
      } catch (error) {
        console.error('Ошибка:', error);
      }
    };
  });
}
