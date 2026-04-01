// ===== Глобальные переменные =====
let currentPlayId = null;
let actors = [];
let characters = [];
let additionalPhotos = [];
let cropper = null;
let currentCropType = ''; // 'actor', 'character', 'cover'
let sourceModal = null; // Какое модальное окно было открыто до кропа

// ===== Проверка авторизации =====
async function checkAuth() {
  try {
    const response = await fetch('/api/auth/check');
    const data = await response.json();
    if (!data.authenticated) {
      window.location.href = '/admin/login.html';
    }
  } catch (error) {
    window.location.href = '/admin/login.html';
  }
}

checkAuth();

// ===== Загрузка данных спектакля =====
async function loadPlayData(playId) {
  try {
    const response = await fetch(`/api/plays/${playId}`);
    const play = await response.json();

    // Заполняем поля
    document.getElementById('mockupTitleInput').value = play.title || '';
    document.getElementById('mockupTitle').textContent = play.title || 'Название спектакля';
    document.getElementById('mockupDirectorInput').value = play.director || '';
    document.getElementById('mockupDirectorDisplay').textContent = play.director || 'Нажмите чтобы добавить';
    document.querySelector('.mockup-annotation').textContent = play.annotation || 'Краткая аннотация — нажмите чтобы редактировать';
    document.querySelector('.mockup-description').textContent = play.description || 'Полное описание спектакля — нажмите чтобы редактировать';

    if (play.cover_image) {
      document.getElementById('mockupCover').src = play.cover_image;
    }

    // Загружаем актёров
    actors = play.actors || [];
    renderActors();

    // Загружаем персонажей
    characters = play.characters || [];
    renderCharacters();

    currentPlayId = playId;
  } catch (error) {
    console.error('Ошибка загрузки спектакля:', error);
  }
}

// ===== Инициализация =====
document.addEventListener('DOMContentLoaded', () => {
  // Проверяем есть ли id в URL (редактирование)
  const urlParams = new URLSearchParams(window.location.search);
  const playId = urlParams.get('id');
  
  if (playId) {
    loadPlayData(playId);
  }
  
  initTitleField();
  initCoverDropzone();
  initDirectorField();
  initAnnotationField();
  initDescriptionField();
  initActorsGrid();
  initCharactersGrid();
  initSaveButton();
  initLogout();
  initModals();
  initCropModal();
});

// ===== Обложка =====
function initCoverDropzone() {
  const hero = document.querySelector('.mockup-hero');
  const coverInput = document.getElementById('coverInput');
  const coverPreview = document.getElementById('mockupCover');
  
  hero.addEventListener('click', () => coverInput.click());
  
  coverInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        coverPreview.src = e.target.result;
      };
      reader.readAsDataURL(file);
    }
  });
  
  // Drag and drop
  hero.addEventListener('dragover', (e) => {
    e.preventDefault();
    hero.classList.add('dragover');
  });
  
  hero.addEventListener('dragleave', () => {
    hero.classList.remove('dragover');
  });
  
  hero.addEventListener('drop', (e) => {
    e.preventDefault();
    hero.classList.remove('dragover');
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        coverPreview.src = e.target.result;
      };
      reader.readAsDataURL(file);
    }
  });
}

// ===== Название спектакля =====
function initTitleField() {
  const titleInput = document.getElementById('mockupTitleInput');
  const titleDisplay = document.getElementById('mockupTitle');
  const saveTitleBtn = document.getElementById('saveTitleBtn');
  
  if (!titleInput || !titleDisplay) return;
  
  // Сохранение по клику на кнопку
  if (saveTitleBtn) {
    saveTitleBtn.addEventListener('click', () => {
      const value = titleInput.value.trim();
      titleDisplay.textContent = value || 'Название спектакля';
    });
  }
  
  // Сохранение по Enter
  titleInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      const value = titleInput.value.trim();
      titleDisplay.textContent = value || 'Название спектакля';
      titleInput.blur();
    }
  });
  
  // Клик на отображение - фокус на input
  if (titleDisplay) {
    titleDisplay.addEventListener('click', () => {
      titleInput.focus();
      titleInput.select();
    });
  }
}

// ===== Режиссёр =====
function initDirectorField() {
  const directorInput = document.getElementById('mockupDirectorInput');
  const directorDisplay = document.getElementById('mockupDirectorDisplay');
  const saveDirectorBtn = document.getElementById('saveDirectorBtn');
  
  if (!directorInput || !directorDisplay) return;
  
  // Сохранение по клику на кнопку
  if (saveDirectorBtn) {
    saveDirectorBtn.addEventListener('click', () => {
      const value = directorInput.value.trim();
      directorDisplay.textContent = value || 'Нажмите чтобы добавить';
    });
  }
  
  // Сохранение по Enter
  directorInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      const value = directorInput.value.trim();
      directorDisplay.textContent = value || 'Нажмите чтобы добавить';
      directorInput.blur();
    }
  });
  
  // Клик на отображение - фокус на input
  if (directorDisplay) {
    directorDisplay.addEventListener('click', () => {
      directorInput.focus();
      directorInput.select();
    });
  }
}

// ===== Аннотация =====
function initAnnotationField() {
  const annotation = document.querySelector('.mockup-annotation');
  
  annotation.addEventListener('blur', () => {
    if (!annotation.textContent.trim()) {
      annotation.textContent = 'Краткая аннотация — нажмите чтобы редактировать';
    }
  });
}

// ===== Описание =====
function initDescriptionField() {
  const description = document.querySelector('.mockup-description');
  
  description.addEventListener('blur', () => {
    if (!description.textContent.trim()) {
      description.textContent = 'Полное описание спектакля — нажмите чтобы редактировать';
    }
  });
}

// ===== Актёры =====
function initActorsGrid() {
  const actorsGrid = document.getElementById('mockupActors');

  actorsGrid.addEventListener('click', (e) => {
    const addCard = e.target.closest('.mockup-add-card');
    const deleteBtn = e.target.closest('.mockup-actor-delete');
    const editBtn = e.target.closest('.mockup-actor-edit');
    const actorName = e.target.closest('.mockup-actor-name');

    if (addCard) {
      openActorModal();
    }

    if (deleteBtn) {
      const actorId = parseInt(deleteBtn.dataset.id);
      actors = actors.filter(a => a.id !== actorId);
      renderActors();
    }

    if (editBtn) {
      const actorId = parseInt(editBtn.dataset.id);
      const actor = actors.find(a => a.id === actorId);
      if (actor) {
        // Спрашиваем роль перед открытием модального окна
        const newRole = prompt('Введите роль:', actor.role || '');
        if (newRole !== null) {
          actor.role = newRole.trim() || 'Роль не указана';
          openActorModal(actor);
        }
      }
    }
    
    // Редактирование роли по клику на имя
    if (actorName) {
      const card = actorName.closest('.mockup-actor-card');
      const editBtn = card.querySelector('.mockup-actor-edit');
      const actorId = parseInt(editBtn.dataset.id);
      const actor = actors.find(a => a.id === actorId);
      if (actor) {
        const newRole = prompt('Введите роль:', actor.role || '');
        if (newRole !== null) {
          actor.role = newRole.trim() || 'Роль не указана';
          renderActors();
        }
      }
    }
  });
}

function openActorModal(actor = null) {
  const actorModal = document.getElementById('actorModal');
  const actorForm = document.getElementById('actorForm');
  const actorPhotoPreview = document.getElementById('actorPhotoPreview');
  const actorModalTitle = document.getElementById('actorModalTitle');
  const actorIdField = document.getElementById('actorId');
  const actorFullNameField = document.getElementById('actorFullName');

  if (!actorModal) return;

  actorModal.classList.add('active');
  if (actorForm) actorForm.reset();
  if (actorIdField) actorIdField.value = '';
  if (actorPhotoPreview) actorPhotoPreview.innerHTML = '';

  if (actor) {
    if (actorModalTitle) actorModalTitle.textContent = 'Редактировать актёра';
    if (actorIdField) actorIdField.value = actor.id;
    if (actorFullNameField) actorFullNameField.value = actor.full_name || '';

    if (actor.photo && !actor.photo.startsWith('data:')) {
      if (actorPhotoPreview) {
        actorPhotoPreview.innerHTML = `<img src="${actor.photo}" alt="Preview" style="border-radius: 50%; width: 100px; height: 100px; object-fit: cover;">`;
        actorPhotoPreview.dataset.croppedImage = actor.photo;
      }
    }
    // Сохраняем существующую роль в data-атрибут формы
    if (actorForm) {
      actorForm.dataset.currentRole = actor.role || 'Роль не указана';
    }
  } else {
    if (actorModalTitle) actorModalTitle.textContent = 'Добавить актёра';
    if (actorForm) {
      actorForm.dataset.currentRole = 'Роль не указана';
    }
  }
  
  // Добавляем prompt для ввода роли после открытия модального окна (только для новых актёров)
  if (!actor && actorForm) {
    setTimeout(() => {
      const newRole = prompt('Введите роль актёра:', 'Главная роль');
      if (newRole !== null && newRole.trim() !== '') {
        actorForm.dataset.currentRole = newRole.trim();
      } else {
        // Если отменили ввод роли или ввели пустую строку, устанавливаем значение по умолчанию
        actorForm.dataset.currentRole = 'Роль не указана';
      }
    }, 100);
  }
}

function renderActors() {
  const grid = document.getElementById('mockupActors');
  const addCard = grid.querySelector('.mockup-add-card');

  const html = actors.map(actor => `
    <div class="mockup-actor-card">
      <button class="mockup-actor-delete" data-id="${actor.id}">×</button>
      <button class="mockup-actor-edit" data-id="${actor.id}">✏️</button>
      ${actor.photo ? `<img src="${actor.photo}" alt="${actor.full_name}" class="mockup-actor-photo" style="border-radius: 50%;">` : ''}
      <h3 class="mockup-actor-name" data-id="${actor.id}" style="cursor: pointer;" title="Нажмите чтобы изменить роль">${actor.full_name}</h3>
      <p class="mockup-actor-role">${actor.role || 'Роль не указана'}</p>
    </div>
  `).join('');

  grid.innerHTML = html + addCard.outerHTML;
}

// ===== Персонажи =====
function initCharactersGrid() {
  const charactersGrid = document.getElementById('mockupCharacters');

  charactersGrid.addEventListener('click', (e) => {
    const addCard = e.target.closest('.mockup-add-card');
    const deleteBtn = e.target.closest('.mockup-character-delete');
    const editBtn = e.target.closest('.mockup-character-edit');

    if (addCard) {
      openCharacterModal();
    }

    if (deleteBtn) {
      const characterId = parseInt(deleteBtn.dataset.id);
      characters = characters.filter(c => c.id !== characterId);
      renderCharacters();
    }
    
    if (editBtn) {
      const characterId = parseInt(editBtn.dataset.id);
      const character = characters.find(c => c.id === characterId);
      if (character) {
        openCharacterModal(character);
      }
    }
  });
}

function openCharacterModal(character = null) {
  const modal = document.getElementById('characterModal');
  const form = document.getElementById('characterForm');
  const idField = document.getElementById('characterId');
  const photoPreview = document.getElementById('characterPhotoPreview');
  const videoPreview = document.getElementById('characterVideoPreview');
  const titleField = document.getElementById('characterModalTitle');
  const nameField = document.getElementById('characterName');
  const descField = document.getElementById('characterDescription');
  
  if (!modal || !form || !idField || !photoPreview || !videoPreview) {
    console.error('[CHARACTER] Элементы модального окна не найдены');
    return;
  }
  
  modal.classList.add('active');
  form.reset();
  idField.value = '';
  photoPreview.innerHTML = '';
  videoPreview.innerHTML = '';
  
  if (character) {
    if (titleField) titleField.textContent = 'Редактировать персонажа';
    idField.value = character.id;
    if (nameField) nameField.value = character.name;
    if (descField) descField.value = character.description || '';

    if (character.photo && !character.photo.startsWith('data:')) {
      if (photoPreview) {
        photoPreview.innerHTML = `<img src="${character.photo}" alt="Preview">`;
        photoPreview.dataset.croppedImage = character.photo;
      }
    }
    if (character.video && !character.video.startsWith('data:')) {
      if (videoPreview) {
        const videoFilename = character.video.replace('/uploads/', '');
        videoPreview.innerHTML = `
          <video controls>
            <source src="/uploads/${videoFilename}" type="video/mp4">
          </video>
        `;
        videoPreview.dataset.videoSrc = character.video;
      }
    }
  } else {
    if (titleField) titleField.textContent = 'Добавить персонажа';
  }
}

function renderCharacters() {
  const grid = document.getElementById('mockupCharacters');
  const addCard = grid.querySelector('.mockup-add-card');

  const html = characters.map(character => {
    const videoClass = character.video ? 'video-vertical' : '';
    const photoClass = character.video ? `video-${videoClass}` : '';
    const videoSrc = character.video ? character.video.replace('/uploads/', '') : '';

    return `
      <div class="mockup-character-card">
        <button class="mockup-character-delete" data-id="${character.id}">×</button>
        <button class="mockup-character-edit" data-id="${character.id}">✏️</button>
        <img src="${character.photo || '/uploads/placeholder.jpg'}" alt="${character.name}" class="mockup-character-photo ${photoClass}">
        <div class="mockup-character-info">
          <h3 class="mockup-character-name">${character.name}</h3>
          <p class="mockup-character-description">${character.description || ''}</p>
          ${character.video && videoSrc ? `
            <div class="mockup-character-video video-${videoClass}">
              <video controls>
                <source src="/uploads/${videoSrc}" type="video/mp4">
                Ваш браузер не поддерживает видео
              </video>
            </div>
          ` : ''}
        </div>
      </div>
    `;
  }).join('');

  grid.innerHTML = html + addCard.outerHTML;
}

// ===== Модальные окна =====
function initModals() {
  // Актёр
  const actorModal = document.getElementById('actorModal');
  const actorModalClose = document.getElementById('actorModalClose');
  const actorFormCancel = document.getElementById('actorFormCancel');
  const actorForm = document.getElementById('actorForm');
  const actorPhotoDropzone = document.getElementById('actorPhotoDropzone');
  const actorPhotoFile = document.getElementById('actorPhotoFile');
  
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
  
  if (actorPhotoDropzone) {
    actorPhotoDropzone.addEventListener('click', () => actorPhotoFile.click());
    
    actorPhotoDropzone.addEventListener('dragover', (e) => {
      e.preventDefault();
      actorPhotoDropzone.classList.add('dragover');
    });
    
    actorPhotoDropzone.addEventListener('dragleave', () => {
      actorPhotoDropzone.classList.remove('dragover');
    });
    
    actorPhotoDropzone.addEventListener('drop', (e) => {
      e.preventDefault();
      actorPhotoDropzone.classList.remove('dragover');
      const file = e.dataTransfer.files[0];
      if (file && file.type.startsWith('image/')) {
        handleActorPhoto(file);
      }
    });
  }
  
  if (actorPhotoFile) {
    actorPhotoFile.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (file) handleActorPhoto(file);
    });
  }
  
  if (actorForm) {
    actorForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const actorId = document.getElementById('actorId').value;
      const fullName = document.getElementById('actorFullName').value;
      const photoPreview = document.getElementById('actorPhotoPreview');
      const photo = photoPreview.dataset.croppedImage || (photoPreview.querySelector('img')?.src || null);
      const role = actorForm.dataset.currentRole || 'Роль не указана';

      const actor = {
        id: actorId ? parseInt(actorId) : Date.now(),
        full_name: fullName,
        role: role,
        photo: photo
      };

      if (actorId) {
        // Редактирование
        const index = actors.findIndex(a => a.id == actorId);
        if (index !== -1) {
          actors[index] = actor;
        }
      } else {
        // Добавление
        actors.push(actor);
      }

      renderActors();
      if (actorModal) actorModal.classList.remove('active');
    });
  }
  
  // Персонаж
  const characterModal = document.getElementById('characterModal');
  const characterModalClose = document.getElementById('characterModalClose');
  const characterFormCancel = document.getElementById('characterFormCancel');
  const characterForm = document.getElementById('characterForm');
  const characterPhotoDropzone = document.getElementById('characterPhotoDropzone');
  const characterPhotoFile = document.getElementById('characterPhotoFile');
  const characterVideoDropzone = document.getElementById('characterVideoDropzone');
  const characterVideoFile = document.getElementById('characterVideoFile');
  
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
  
  if (characterPhotoDropzone) {
    characterPhotoDropzone.addEventListener('click', () => characterPhotoFile.click());
    
    characterPhotoDropzone.addEventListener('dragover', (e) => {
      e.preventDefault();
      characterPhotoDropzone.classList.add('dragover');
    });
    
    characterPhotoDropzone.addEventListener('dragleave', () => {
      characterPhotoDropzone.classList.remove('dragover');
    });
    
    characterPhotoDropzone.addEventListener('drop', (e) => {
      e.preventDefault();
      characterPhotoDropzone.classList.remove('dragover');
      const file = e.dataTransfer.files[0];
      if (file && file.type.startsWith('image/')) {
        handleCharacterPhoto(file);
      }
    });
  }
  
  if (characterPhotoFile) {
    characterPhotoFile.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (file) handleCharacterPhoto(file);
    });
  }
  
  if (characterVideoDropzone) {
    characterVideoDropzone.addEventListener('click', () => characterVideoFile.click());
    
    characterVideoDropzone.addEventListener('dragover', (e) => {
      e.preventDefault();
      characterVideoDropzone.classList.add('dragover');
    });
    
    characterVideoDropzone.addEventListener('dragleave', () => {
      characterVideoDropzone.classList.remove('dragover');
    });
    
    characterVideoDropzone.addEventListener('drop', (e) => {
      e.preventDefault();
      characterVideoDropzone.classList.remove('dragover');
      const file = e.dataTransfer.files[0];
      if (file && file.type.startsWith('video/')) {
        handleCharacterVideo(file);
      }
    });
  }
  
  if (characterVideoFile) {
    characterVideoFile.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (file) handleCharacterVideo(file);
    });
  }
  
  if (characterForm) {
    characterForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const characterId = document.getElementById('characterId').value;
      const name = document.getElementById('characterName').value;
      const description = document.getElementById('characterDescription').value;
      const photoPreview = document.getElementById('characterPhotoPreview');
      const videoPreview = document.getElementById('characterVideoPreview');
      
      const photo = photoPreview.dataset.croppedImage || (photoPreview.querySelector('img')?.src || null);
      const video = videoPreview.dataset.videoSrc || (videoPreview.querySelector('video') ? videoPreview.querySelector('video').querySelector('source').src : null);

      const character = {
        id: characterId ? parseInt(characterId) : Date.now(),
        name: name,
        description: description,
        photo: photo,
        video: video
      };

      // Если редактируем - обновляем существующего
      if (characterId) {
        const index = characters.findIndex(c => c.id == characterId);
        if (index !== -1) {
          characters[index] = character;
        }
      } else {
        // Если добавляем - добавляем нового
        characters.push(character);
      }

      renderCharacters();
      if (characterModal) characterModal.classList.remove('active');
    });
  }
}

function handleActorPhoto(file) {
  const actorModal = document.getElementById('actorModal');
  const reader = new FileReader();
  reader.onload = (e) => {
    // Открываем кроп модальное окно, сохраняя источник
    openCropModal(e.target.result, 'actor', actorModal);
  };
  reader.readAsDataURL(file);
}

function handleCharacterPhoto(file) {
  const characterModal = document.getElementById('characterModal');
  const reader = new FileReader();
  reader.onload = (e) => {
    // Открываем кроп модальное окно с квадратной областью
    openCropModal(e.target.result, 'character', characterModal, true);
  };
  reader.readAsDataURL(file);
}

function handleCharacterVideo(file) {
  const videoPreview = document.getElementById('characterVideoPreview');
  const reader = new FileReader();
  reader.onload = (e) => {
    if (videoPreview) {
      videoPreview.innerHTML = `
        <video controls>
          <source src="${e.target.result}" type="video/mp4">
        </video>
      `;
      videoPreview.dataset.videoSrc = e.target.result;
    }
  };
  reader.readAsDataURL(file);
}

// ===== Сохранение =====
function initSaveButton() {
  const saveBtn = document.getElementById('savePlayBtn');
  
  saveBtn.addEventListener('click', async () => {
    const title = document.getElementById('mockupTitleInput').value.trim();
    const director = document.getElementById('mockupDirectorInput').value.trim();
    const annotation = document.querySelector('.mockup-annotation').textContent;
    const description = document.querySelector('.mockup-description').textContent;
    const coverImg = document.getElementById('mockupCover');

    // Конвертируем base64 в File
    const coverFile = await base64ToFile(coverImg.src, 'cover.jpg');

    const formData = new FormData();
    formData.append('title', title || 'Без названия');
    formData.append('director', director);
    formData.append('annotation', annotation === 'Краткая аннотация — нажмите чтобы редактировать' ? '' : annotation);
    formData.append('description', description === 'Полное описание спектакля — нажмите чтобы редактировать' ? '' : description);
    formData.append('cover_image', coverFile);
    
    try {
      const url = currentPlayId ? `/api/plays/${currentPlayId}` : '/api/plays';
      const method = currentPlayId ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method,
        body: formData
      });
      
      if (response.ok) {
        const data = await response.json();
        currentPlayId = data.id;
        
        // Сохраняем актёров
        for (const actor of actors) {
          const actorFormData = new FormData();
          actorFormData.append('play_id', currentPlayId);
          actorFormData.append('full_name', actor.full_name);
          actorFormData.append('role', actor.role);
          if (actor.photo && actor.photo.startsWith('data:')) {
            const photoFile = await base64ToFile(actor.photo, 'actor.jpg');
            actorFormData.append('photo', photoFile);
          }

          if (actor.id > 1000000000) { // Новый актёр
            await fetch('/api/actors', { method: 'POST', body: actorFormData });
          } else { // Существующий актёр - обновляем
            await fetch(`/api/actors/${actor.id}`, { 
              method: 'PUT', 
              body: actorFormData 
            });
          }
        }
        
        // Сохраняем персонажей
        for (const character of characters) {
          const charFormData = new FormData();
          charFormData.append('play_id', currentPlayId);
          charFormData.append('name', character.name);
          charFormData.append('description', character.description);
          if (character.photo && character.photo.startsWith('data:')) {
            const photoFile = await base64ToFile(character.photo, 'character.jpg');
            charFormData.append('photo', photoFile);
          }
          if (character.video && character.video.startsWith('data:')) {
            const videoFile = await base64ToFile(character.video, 'character.mp4');
            charFormData.append('video', videoFile);
          }

          if (character.id > 1000000000) { // Новый персонаж
            await fetch('/api/characters', { method: 'POST', body: charFormData });
          } else { // Существующий персонаж - обновляем
            await fetch(`/api/characters/${character.id}`, { 
              method: 'PUT', 
              body: charFormData 
            });
          }
        }
        
        alert('Спектакль сохранён!');
        window.location.href = '/admin';
      } else {
        alert('Ошибка сохранения');
      }
    } catch (error) {
      console.error('Ошибка:', error);
      alert('Ошибка сохранения');
    }
  });
}

function base64ToFile(base64, filename) {
  return fetch(base64)
    .then(res => res.blob())
    .then(blob => new File([blob], filename, { type: 'image/jpeg' }));
}

// ===== Выход =====
function initLogout() {
  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', async (e) => {
      e.preventDefault();
      await fetch('/api/auth/logout', { method: 'POST' });
      window.location.href = '/admin/login.html';
    });
  }
}

// ===== Кроп модальное окно =====
function initCropModal() {
  const cropModal = document.getElementById('cropModal');
  const cropModalClose = document.getElementById('cropModalClose');
  const cropCancel = document.getElementById('cropCancel');
  const cropConfirm = document.getElementById('cropConfirm');
  const cropImage = document.getElementById('cropImage');
  
  if (!cropModal || !cropImage) return;
  
  if (cropModalClose) {
    cropModalClose.addEventListener('click', () => {
      closeCropModal();
    });
  }
  
  if (cropCancel) {
    cropCancel.addEventListener('click', () => {
      closeCropModal();
    });
  }
  
  if (cropConfirm) {
    cropConfirm.addEventListener('click', () => {
      console.log('[CROP] Кнопка сохранения нажата');
      if (!cropper) {
        console.error('[CROP] Cropper не инициализирован');
        return;
      }
      
      const canvas = cropper.getCroppedCanvas({
        width: 300,
        height: 300,
      });
      
      if (!canvas) {
        console.error('[CROP] Не удалось создать canvas');
        return;
      }
      
      canvas.toBlob((blob) => {
        if (!blob) {
          console.error('[CROP] Не удалось создать blob');
          return;
        }
        
        const reader = new FileReader();
        reader.onload = (e) => {
          console.log('[CROP] Изображение обрезано, тип:', currentCropType);
          
          if (currentCropType === 'actor') {
            const preview = document.getElementById('actorPhotoPreview');
            if (preview) {
              preview.innerHTML = `<img src="${e.target.result}" alt="Preview" style="border-radius: 50%; width: 100px; height: 100px; object-fit: cover;">`;
              preview.dataset.croppedImage = e.target.result;
            }
          } else if (currentCropType === 'character') {
            const preview = document.getElementById('characterPhotoPreview');
            if (preview) {
              preview.innerHTML = `<img src="${e.target.result}" alt="Preview">`;
              preview.dataset.croppedImage = e.target.result;
            }
          } else if (currentCropType === 'cover') {
            const cover = document.getElementById('mockupCover');
            if (cover) {
              cover.src = e.target.result;
            }
          }
          
          closeCropModal();
        };
        reader.readAsDataURL(blob);
      }, 'image/jpeg');
    });
  }
}

function closeCropModal() {
  if (cropper) {
    cropper.destroy();
    cropper = null;
  }
  const cropModal = document.getElementById('cropModal');
  const cropWrapper = document.querySelector('.crop-wrapper');
  const cropImage = document.getElementById('cropImage');
  
  if (cropper) {
    cropper.clear();
  }
  
  if (cropModal) {
    cropModal.classList.remove('active');
  }
  
  // Очищаем класс квадратного кропа
  if (cropWrapper) {
    cropWrapper.classList.remove('square-crop');
  }
  
  // Очищаем src изображения
  if (cropImage) {
    cropImage.src = '';
  }
  
  // Возвращаем модальное окно источника
  if (sourceModal) {
    sourceModal.classList.add('active');
    sourceModal = null;
  }
}

function openCropModal(imageSrc, type, sourceModalElement, squareCrop = false) {
  const cropModal = document.getElementById('cropModal');
  const cropImage = document.getElementById('cropImage');
  const cropWrapper = document.querySelector('.crop-wrapper');
  
  if (!cropModal || !cropImage) {
    console.error('[CROP] Элементы не найдены');
    return;
  }
  
  currentCropType = type;
  cropImage.src = imageSrc;
  
  // Сохраняем источник
  sourceModal = sourceModalElement;
  
  // Закрываем источник
  if (sourceModal) {
    sourceModal.classList.remove('active');
  }
  
  if (cropper) {
    cropper.destroy();
  }
  
  // Добавляем класс для квадратного кропа
  if (squareCrop) {
    cropWrapper.classList.add('square-crop');
  } else {
    cropWrapper.classList.remove('square-crop');
  }
  
  // Очищаем кропнутые данные из превью перед открытием
  const actorPreview = document.getElementById('actorPhotoPreview');
  const characterPreview = document.getElementById('characterPhotoPreview');
  if (actorPreview) {
    delete actorPreview.dataset.croppedImage;
  }
  if (characterPreview) {
    delete characterPreview.dataset.croppedImage;
  }
  
  // Инициализируем Cropper
  cropper = new Cropper(cropImage, {
    aspectRatio: 1,
    viewMode: 1,
    dragMode: 'move',
    autoCropArea: 0.8,
    responsive: true,
    guides: true,
    center: true,
    highlight: false,
    cropBoxMovable: true,
    cropBoxResizable: true,
    toggleDragModeOnDblclick: false,
  });
  
  cropModal.classList.add('active');
}
