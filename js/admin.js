(function () {
  const DEFAULT_COVER = 'img/catan.jpg';
  let gamesList = [];
  let uploadedCoverBase64 = '';

  function tr(key, fallback) {
    if (typeof window.t === 'function') {
      const val = window.t(key);
      if (val && val !== key) return val;
    }
    return fallback || key;
  }

  function showToastSafe(msg, type = 'info') {
    if (window.Core && typeof window.Core.showToast === 'function') {
      window.Core.showToast(msg, type);
    }
  }

  function escapeHtmlSafe(str) {
    if (window.Core && typeof window.Core.escapeHtml === 'function') {
      return window.Core.escapeHtml(str);
    }
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatDateSafe(val) {
    if (window.Core && typeof window.Core.formatDate === 'function') {
      return window.Core.formatDate(val);
    }
    if (!val) return '—';
    const d = new Date(val);
    return Number.isNaN(d.getTime()) ? String(val) : d.toLocaleDateString();
  }

  function getStorageSafe(key, fallback) {
    try {
      if (window.Core && window.Core.Storage && typeof window.Core.Storage.get === 'function') {
        return window.Core.Storage.get(key, fallback);
      }
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function setStorageSafe(key, val) {
    try {
      if (window.Core && window.Core.Storage && typeof window.Core.Storage.set === 'function') {
        window.Core.Storage.set(key, val);
        return;
      }
      localStorage.setItem(key, JSON.stringify(val));
    } catch {
      // ignore storage quota errors
    }
  }

  function removeStorageSafe(key) {
    try {
      if (window.Core && window.Core.Storage && typeof window.Core.Storage.remove === 'function') {
        window.Core.Storage.remove(key);
        return;
      }
      localStorage.removeItem(key);
    } catch {
      // ignore
    }
  }

  function saveGamesSafe(list) {
    if (window.Core && typeof window.Core.saveGamesToStorage === 'function') {
      window.Core.saveGamesToStorage(list);
      return;
    }
    const key = (window.Core && window.Core.KEYS && window.Core.KEYS.GAMES_CUSTOM) || 'gr_games_custom';
    setStorageSafe(key, list);
  }

  function getUsersSafe() {
    if (window.Auth && typeof window.Auth.getUsers === 'function') {
      return window.Auth.getUsers() || [];
    }
    return [];
  }

  function registerAdminTranslations() {
    if (!window.I18n || !window.I18n.translations) return;
    window.I18n.translations.uk = window.I18n.translations.uk || {};
    window.I18n.translations.en = window.I18n.translations.en || {};

    const ukAdmin = {
      'admin.pageTitle': 'GameRoulette — Адмін-панель',
      'admin.badge': 'Адміністрування',
      'admin.pageSubtitle': 'Керування каталогом ігор, модерація коментарів та перегляд користувачів.',
      'admin.resetOverrides': 'Скинути зміни до data/games.json',
      'admin.tab.games': 'Ігри та форма',
      'admin.tab.comments': 'Модерація коментарів',
      'admin.tab.users': 'Користувачі',
      'admin.kpi.games': 'Усього ігор',
      'admin.kpi.comments': 'Коментарів',
      'admin.kpi.users': 'Користувачів',
      'admin.kpi.custom': 'Локальних змін',
      'admin.form.addTitle': 'Додати гру',
      'admin.form.editTitle': 'Редагувати гру',
      'admin.form.cancelEdit': 'Скасувати',
      'admin.form.saveBtn': 'Зберегти гру',
      'admin.form.updateBtn': 'Оновити гру',
      'admin.field.title': 'Назва *',
      'admin.field.category': 'Категорія *',
      'admin.field.year': 'Рік',
      'admin.field.playersMin': 'Гравців від',
      'admin.field.playersMax': 'Гравців до',
      'admin.field.duration': 'Тривалість (хв)',
      'admin.field.complexity': 'Складність (1–5)',
      'admin.field.genres': 'Жанри / теги (через кому)',
      'admin.field.platforms': 'Платформи (через кому)',
      'admin.field.coverPath': 'Обкладинка (шлях у img/ або URL)',
      'admin.field.coverFile': 'Або завантажити обкладинку (base64)',
      'admin.field.clearCover': 'Очистити файл',
      'admin.field.sourceUrl': 'Посилання на джерело',
      'admin.field.description': 'Опис',
      'admin.placeholder.title': 'Наприклад: Catan',
      'admin.placeholder.description': 'Короткий опис гри...',
      'admin.placeholder.search': 'Пошук за назвою...',
      'admin.table.gamesTitle': 'Список ігор',
      'admin.col.game': 'Гра',
      'admin.col.category': 'Категорія',
      'admin.col.players': 'Гравці',
      'admin.col.duration': 'Час',
      'admin.col.year': 'Рік',
      'admin.col.actions': 'Дії',
      'admin.col.author': 'Автор',
      'admin.col.comment': 'Коментар',
      'admin.col.date': 'Дата',
      'admin.col.user': 'Користувач',
      'admin.col.role': 'Роль',
      'admin.btn.edit': 'Редагувати',
      'admin.btn.delete': 'Видалити',
      'admin.comments.title': 'Коментарі користувачів',
      'admin.comments.empty': 'Коментарів ще немає.',
      'admin.users.title': 'Зареєстровані користувачі',
      'admin.confirm.deleteGame': 'Видалити цю гру з каталогу?',
      'admin.confirm.deleteComment': 'Видалити цей коментар?',
      'admin.confirm.resetGames': 'Скинути всі локальні зміни ігор і повернути початковий data/games.json?',
      'admin.msg.gameSaved': 'Гру збережено в каталозі (localStorage).',
      'admin.msg.gameDeleted': 'Гру видалено з каталогу.',
      'admin.msg.commentDeleted': 'Коментар видалено.',
      'admin.msg.gamesReset': 'Локальні зміни ігор скинуто.',
      'msg.invalidImageFile': 'Оберіть коректний файл зображення.',
      'msg.fillRequired': 'Заповніть усі обов’язкові поля.',
      'msg.noGamesFound': 'Ігор не знайдено.'
    };

    const enAdmin = {
      'admin.pageTitle': 'GameRoulette — Admin Dashboard',
      'admin.badge': 'Administration',
      'admin.pageSubtitle': 'Manage game catalog, moderate comments, and view users.',
      'admin.resetOverrides': 'Reset changes to data/games.json',
      'admin.tab.games': 'Games & Form',
      'admin.tab.comments': 'Comment Moderation',
      'admin.tab.users': 'Users',
      'admin.kpi.games': 'Total Games',
      'admin.kpi.comments': 'Comments',
      'admin.kpi.users': 'Users',
      'admin.kpi.custom': 'Local Overrides',
      'admin.form.addTitle': 'Add Game',
      'admin.form.editTitle': 'Edit Game',
      'admin.form.cancelEdit': 'Cancel',
      'admin.form.saveBtn': 'Save Game',
      'admin.form.updateBtn': 'Update Game',
      'admin.field.title': 'Title *',
      'admin.field.category': 'Category *',
      'admin.field.year': 'Year',
      'admin.field.playersMin': 'Min Players',
      'admin.field.playersMax': 'Max Players',
      'admin.field.duration': 'Duration (min)',
      'admin.field.complexity': 'Complexity (1–5)',
      'admin.field.genres': 'Genres / Tags (comma-separated)',
      'admin.field.platforms': 'Platforms (comma-separated)',
      'admin.field.coverPath': 'Cover (path in img/ or URL)',
      'admin.field.coverFile': 'Or upload cover (base64)',
      'admin.field.clearCover': 'Clear file',
      'admin.field.sourceUrl': 'Source URL',
      'admin.field.description': 'Description',
      'admin.placeholder.title': 'For example: Catan',
      'admin.placeholder.description': 'Short game description...',
      'admin.placeholder.search': 'Search by title...',
      'admin.table.gamesTitle': 'Games List',
      'admin.col.game': 'Game',
      'admin.col.category': 'Category',
      'admin.col.players': 'Players',
      'admin.col.duration': 'Duration',
      'admin.col.year': 'Year',
      'admin.col.actions': 'Actions',
      'admin.col.author': 'Author',
      'admin.col.comment': 'Comment',
      'admin.col.date': 'Date',
      'admin.col.user': 'User',
      'admin.col.role': 'Role',
      'admin.btn.edit': 'Edit',
      'admin.btn.delete': 'Delete',
      'admin.comments.title': 'User Comments',
      'admin.comments.empty': 'No comments yet.',
      'admin.users.title': 'Registered Users',
      'admin.confirm.deleteGame': 'Delete this game from the catalog?',
      'admin.confirm.deleteComment': 'Delete this comment?',
      'admin.confirm.resetGames': 'Reset all local game changes and restore initial data/games.json?',
      'admin.msg.gameSaved': 'Game saved to catalog (localStorage).',
      'admin.msg.gameDeleted': 'Game removed from catalog.',
      'admin.msg.commentDeleted': 'Comment deleted.',
      'admin.msg.gamesReset': 'Local game changes reset.',
      'msg.invalidImageFile': 'Please select a valid image file.',
      'msg.fillRequired': 'Please fill in all required fields.',
      'msg.noGamesFound': 'No games found.'
    };

    Object.assign(window.I18n.translations.uk, ukAdmin);
    Object.assign(window.I18n.translations.en, enAdmin);
  }

  function applyPlaceholders() {
    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      const key = el.getAttribute('data-i18n-placeholder');
      if (key) {
        el.setAttribute('placeholder', tr(key, el.getAttribute('placeholder') || ''));
      }
    });
  }

  function parseCsvList(value) {
    return String(value || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }

  function readFileAsBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('File read error'));
      reader.readAsDataURL(file);
    });
  }

  function getCommentsKey() {
    return (window.Core && window.Core.KEYS && window.Core.KEYS.COMMENTS) || 'gr_comments';
  }

  function getGamesCustomKey() {
    return (window.Core && window.Core.KEYS && window.Core.KEYS.GAMES_CUSTOM) || 'gr_games_custom';
  }

  function getAllCommentsFlat() {
    const allComments = getStorageSafe(getCommentsKey(), {});
    const gameMap = new Map(gamesList.map((g) => [Number(g.id), g.title]));
    const rows = [];

    Object.keys(allComments).forEach((gameId) => {
      const list = Array.isArray(allComments[gameId]) ? allComments[gameId] : [];
      list.forEach((c) => {
        rows.push({
          gameId: Number(gameId),
          gameTitle: gameMap.get(Number(gameId)) || `Game #${gameId}`,
          id: c.id,
          author: c.author || 'User',
          text: c.text || '',
          createdAt: c.createdAt || ''
        });
      });
    });

    rows.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
    return rows;
  }

  function renderKpis() {
    const kpiEl = document.getElementById('admin-kpis');
    if (!kpiEl) return;

    const commentsCount = getAllCommentsFlat().length;
    const usersCount = getUsersSafe().length;
    const customState = getStorageSafe(getGamesCustomKey(), null);
    const hasCustom = Array.isArray(customState) ? 1 : 0;

    kpiEl.innerHTML = `
      <div class="admin-kpi-card">
        <div class="admin-kpi-value">${gamesList.length}</div>
        <div class="admin-kpi-label">${escapeHtmlSafe(tr('admin.kpi.games', 'Total Games'))}</div>
      </div>
      <div class="admin-kpi-card">
        <div class="admin-kpi-value">${commentsCount}</div>
        <div class="admin-kpi-label">${escapeHtmlSafe(tr('admin.kpi.comments', 'Comments'))}</div>
      </div>
      <div class="admin-kpi-card">
        <div class="admin-kpi-value">${usersCount}</div>
        <div class="admin.kpi.users">${escapeHtmlSafe(tr('admin.kpi.users', 'Users'))}</div>
      </div>
      <div class="admin-kpi-card">
        <div class="admin-kpi-value">${hasCustom ? 'ON' : 'OFF'}</div>
        <div class="admin-kpi-label">${escapeHtmlSafe(tr('admin.kpi.custom', 'Local Overrides'))}</div>
      </div>
    `;
    if (window.ScrollFade && typeof window.ScrollFade.refresh === 'function') {
      window.ScrollFade.refresh();
    }
  }

  function renderGamesTable() {
    const tbody = document.getElementById('admin-games-tbody');
    if (!tbody) return;

    const query = (document.getElementById('admin-game-search')?.value || '').trim().toLowerCase();
    const filtered = query
      ? gamesList.filter((g) => String(g.title || '').toLowerCase().includes(query))
      : gamesList;

    const esc = escapeHtmlSafe;
    const editText = tr('admin.btn.edit', 'Edit');
    const delText = tr('admin.btn.delete', 'Delete');
    const minUnit = tr('unit.min', 'min');

    if (!filtered.length) {
      tbody.innerHTML = `<tr><td colspan="6" class="text-center text-muted" style="padding: 20px;">${esc(tr('msg.noGamesFound'))}</td></tr>`;
      return;
    }

    tbody.innerHTML = filtered.map((g) => {
      const playersText = g.playersMin && g.playersMax
        ? (g.playersMin === g.playersMax ? `${g.playersMin}` : `${g.playersMin}–${g.playersMax}`)
        : '—';
      const durationText = g.durationMin ? `${g.durationMin} ${esc(minUnit)}` : '—';

      return `
        <tr>
          <td>
            <div class="admin-game-cell">
              <img src="${esc(g.cover || DEFAULT_COVER)}" alt="${esc(g.title)}" class="admin-game-thumb">
              <div>
                <a href="game.html?id=${encodeURIComponent(g.id)}" class="fw-bold">${esc(g.title)}</a>
              </div>
            </div>
          </td>
          <td><span class="badge badge-secondary">${esc(String(g.category || '').toUpperCase())}</span></td>
          <td>${esc(playersText)}</td>
          <td class="admin-col-opt">${esc(durationText)}</td>
          <td class="admin-col-opt">${esc(g.year || '—')}</td>
          <td>
            <div class="admin-table-actions">
              <button type="button" class="btn btn-outline btn-sm" data-edit-game="${esc(g.id)}" aria-label="${esc(editText)}: ${esc(g.title)}">${esc(editText)}</button>
              <button type="button" class="btn btn-ghost btn-sm" data-delete-game="${esc(g.id)}" aria-label="${esc(delText)}: ${esc(g.title)}">${esc(delText)}</button>
            </div>
          </td>
        </tr>
      `;
    }).join('');

    tbody.querySelectorAll('[data-edit-game]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = Number(btn.getAttribute('data-edit-game'));
        const game = gamesList.find((item) => Number(item.id) === id);
        if (game) startEditGame(game);
      });
    });

    tbody.querySelectorAll('[data-delete-game]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = Number(btn.getAttribute('data-delete-game'));
        if (!window.confirm(tr('admin.confirm.deleteGame'))) return;
        gamesList = gamesList.filter((item) => Number(item.id) !== id);
        saveGamesSafe(gamesList);
        renderGamesTable();
        renderKpis();
        showToastSafe(tr('admin.msg.gameDeleted'), 'success');
      });
    });
  }

  function resetGameForm() {
    const form = document.getElementById('admin-game-form');
    const idInput = document.getElementById('game-edit-id');
    const heading = document.getElementById('admin-form-heading');
    const cancelBtn = document.getElementById('admin-cancel-edit-btn');
    const submitBtn = document.getElementById('admin-submit-game-btn');
    const fileInput = document.getElementById('game-cover-file');
    const previewWrap = document.getElementById('admin-cover-preview-wrap');
    const previewImg = document.getElementById('admin-cover-preview');

    form?.reset();
    if (idInput) idInput.value = '';
    uploadedCoverBase64 = '';
    if (fileInput) fileInput.value = '';
    if (previewWrap) previewWrap.hidden = true;
    if (previewImg) previewImg.src = '';

    if (heading) {
      heading.setAttribute('data-i18n', 'admin.form.addTitle');
      heading.textContent = tr('admin.form.addTitle');
    }
    if (submitBtn) {
      submitBtn.setAttribute('data-i18n', 'admin.form.saveBtn');
      submitBtn.textContent = tr('admin.form.saveBtn');
    }
    if (cancelBtn) cancelBtn.hidden = true;
  }

  function startEditGame(game) {
    document.getElementById('game-edit-id').value = String(game.id);
    document.getElementById('game-title').value = game.title || '';
    document.getElementById('game-category').value = game.category || 'pc';
    document.getElementById('game-year').value = game.year || '';
    document.getElementById('game-players-min').value = game.playersMin ?? 1;
    document.getElementById('game-players-max').value = game.playersMax ?? 4;
    document.getElementById('game-duration').value = game.durationMin ?? '';
    document.getElementById('game-complexity').value = game.complexity ?? '';
    document.getElementById('game-genres').value = Array.isArray(game.genres) ? game.genres.join(', ') : '';
    document.getElementById('game-platforms').value = Array.isArray(game.platforms) ? game.platforms.join(', ') : '';
    document.getElementById('game-source-url').value = game.sourceUrl || '';
    document.getElementById('game-description').value = game.description || '';

    const coverInput = document.getElementById('game-cover-path');
    const previewWrap = document.getElementById('admin-cover-preview-wrap');
    const previewImg = document.getElementById('admin-cover-preview');

    uploadedCoverBase64 = '';
    if (String(game.cover || '').startsWith('data:image/')) {
      uploadedCoverBase64 = game.cover;
      if (coverInput) coverInput.value = '';
    } else if (coverInput) {
      coverInput.value = game.cover || '';
    }

    if (game.cover && previewWrap && previewImg) {
      previewImg.src = game.cover;
      previewWrap.hidden = false;
    } else if (previewWrap) {
      previewWrap.hidden = true;
    }

    const heading = document.getElementById('admin-form-heading');
    const submitBtn = document.getElementById('admin-submit-game-btn');
    const cancelBtn = document.getElementById('admin-cancel-edit-btn');

    if (heading) {
      heading.setAttribute('data-i18n', 'admin.form.editTitle');
      heading.textContent = tr('admin.form.editTitle');
    }
    if (submitBtn) {
      submitBtn.setAttribute('data-i18n', 'admin.form.updateBtn');
      submitBtn.textContent = tr('admin.form.updateBtn');
    }
    if (cancelBtn) cancelBtn.hidden = false;

    document.getElementById('admin-game-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function generateNextGameId() {
    const numericIds = gamesList
      .map((g) => Number(g.id))
      .filter((n) => Number.isFinite(n) && n > 0);
    return numericIds.length ? Math.max(...numericIds) + 1 : 1;
  }

  function bindGameForm() {
    const form = document.getElementById('admin-game-form');
    const fileInput = document.getElementById('game-cover-file');
    const clearCoverBtn = document.getElementById('admin-clear-cover-btn');
    const cancelEditBtn = document.getElementById('admin-cancel-edit-btn');
    const previewWrap = document.getElementById('admin-cover-preview-wrap');
    const previewImg = document.getElementById('admin-cover-preview');

    fileInput?.addEventListener('change', async () => {
      const file = fileInput.files && fileInput.files[0];
      if (!file) return;
      if (!file.type || !file.type.startsWith('image/')) {
        showToastSafe(tr('msg.invalidImageFile'), 'danger');
        fileInput.value = '';
        return;
      }
      try {
        uploadedCoverBase64 = await readFileAsBase64(file);
        if (previewImg && previewWrap) {
          previewImg.src = uploadedCoverBase64;
          previewWrap.hidden = false;
        }
      } catch {
        showToastSafe(tr('msg.invalidImageFile'), 'danger');
      }
    });

    clearCoverBtn?.addEventListener('click', () => {
      uploadedCoverBase64 = '';
      if (fileInput) fileInput.value = '';
      if (previewWrap) previewWrap.hidden = true;
      if (previewImg) previewImg.src = '';
    });

    cancelEditBtn?.addEventListener('click', resetGameForm);

    form?.addEventListener('submit', (e) => {
      e.preventDefault();

      const editIdRaw = document.getElementById('game-edit-id')?.value || '';
      const title = (document.getElementById('game-title')?.value || '').trim();
      const category = document.getElementById('game-category')?.value || 'pc';
      const yearVal = document.getElementById('game-year')?.value;
      const playersMinVal = document.getElementById('game-players-min')?.value;
      const playersMaxVal = document.getElementById('game-players-max')?.value;
      const durationVal = document.getElementById('game-duration')?.value;
      const complexityVal = document.getElementById('game-complexity')?.value;
      const genres = parseCsvList(document.getElementById('game-genres')?.value || '');
      const platforms = parseCsvList(document.getElementById('game-platforms')?.value || '');
      const coverPath = (document.getElementById('game-cover-path')?.value || '').trim();
      const sourceUrl = (document.getElementById('game-source-url')?.value || '').trim();
      const description = (document.getElementById('game-description')?.value || '').trim();

      if (!title || !category) {
        showToastSafe(tr('msg.fillRequired'), 'warning');
        return;
      }

      const coverFinal = uploadedCoverBase64 || coverPath || DEFAULT_COVER;
      const payload = {
        title,
        category,
        year: yearVal ? Number(yearVal) : null,
        playersMin: playersMinVal ? Number(playersMinVal) : null,
        playersMax: playersMaxVal ? Number(playersMaxVal) : null,
        durationMin: durationVal ? Number(durationVal) : null,
        complexity: complexityVal ? Number(complexityVal) : null,
        genres,
        platforms,
        cover: coverFinal,
        sourceUrl,
        description
      };

      if (editIdRaw) {
        const editId = Number(editIdRaw);
        gamesList = gamesList.map((g) => (Number(g.id) === editId ? { ...g, ...payload, id: editId } : g));
      } else {
        gamesList.push({
          ...payload,
          id: generateNextGameId()
        });
      }

      saveGamesSafe(gamesList);
      renderGamesTable();
      renderKpis();
      resetGameForm();
      showToastSafe(tr('admin.msg.gameSaved'), 'success');
    });

    document.getElementById('admin-game-search')?.addEventListener('input', renderGamesTable);

    document.getElementById('admin-reset-overrides-btn')?.addEventListener('click', async () => {
      if (!window.confirm(tr('admin.confirm.resetGames'))) return;
      removeStorageSafe(getGamesCustomKey());
      gamesList = window.Core && typeof window.Core.loadGames === 'function'
        ? await window.Core.loadGames()
        : [];
      renderGamesTable();
      renderKpis();
      resetGameForm();
      showToastSafe(tr('admin.msg.gamesReset'), 'info');
    });
  }

  function renderCommentsTable() {
    const tbody = document.getElementById('admin-comments-tbody');
    if (!tbody) return;

    const rows = getAllCommentsFlat();
    const esc = escapeHtmlSafe;
    const delText = tr('admin.btn.delete', 'Delete');

    if (!rows.length) {
      tbody.innerHTML = `<tr><td colspan="5" class="text-center text-muted" style="padding: 20px;">${esc(tr('admin.comments.empty'))}</td></tr>`;
      return;
    }

    tbody.innerHTML = rows.map((row) => `
      <tr>
        <td><a href="game.html?id=${encodeURIComponent(row.gameId)}" class="fw-bold">${esc(row.gameTitle)}</a></td>
        <td>${esc(row.author)}</td>
        <td class="admin-comment-text">${esc(row.text)}</td>
        <td class="admin-col-opt">${esc(formatDateSafe(row.createdAt))}</td>
        <td>
          <button type="button" class="btn btn-ghost btn-sm" data-delete-comment="${esc(row.gameId)}" data-comment-id="${esc(row.id)}" aria-label="${esc(delText)}: ${esc(row.author)}">
            ${esc(delText)}
          </button>
        </td>
      </tr>
    `).join('');

    tbody.querySelectorAll('[data-delete-comment]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!window.confirm(tr('admin.confirm.deleteComment'))) return;
        const gameId = String(btn.getAttribute('data-delete-comment'));
        const commentId = String(btn.getAttribute('data-comment-id'));
        const allComments = getStorageSafe(getCommentsKey(), {});
        if (Array.isArray(allComments[gameId])) {
          allComments[gameId] = allComments[gameId].filter((c) => String(c.id) !== commentId);
          if (!allComments[gameId].length) delete allComments[gameId];
          setStorageSafe(getCommentsKey(), allComments);
        }
        renderCommentsTable();
        renderKpis();
        showToastSafe(tr('admin.msg.commentDeleted'), 'success');
      });
    });
  }

  function renderUsersTable() {
    const tbody = document.getElementById('admin-users-tbody');
    if (!tbody) return;

    const users = getUsersSafe();
    const esc = escapeHtmlSafe;

    tbody.innerHTML = users.map((u) => {
      const badgeClass = u.role === 'admin' ? 'badge-primary' : 'badge-secondary';
      return `
        <tr>
          <td>
            <div class="admin-user-cell">
              <img src="${esc(u.avatar || DEFAULT_COVER)}" alt="${esc(u.username)}" class="admin-user-avatar">
              <span class="fw-bold">${esc(u.username || '')}</span>
            </div>
          </td>
          <td>${esc(u.email || '')}</td>
          <td><span class="badge ${badgeClass}">${esc(String(u.role || 'user').toUpperCase())}</span></td>
          <td class="admin-col-opt">${esc(formatDateSafe(u.createdAt))}</td>
        </tr>
      `;
    }).join('');
  }

  function activateTabByIndex(tabs, panels, index, moveFocus = false) {
    if (!tabs.length) return;
    const safeIndex = ((index % tabs.length) + tabs.length) % tabs.length;
    const targetTab = tabs[safeIndex];
    const targetName = targetTab.getAttribute('data-admin-tab');

    tabs.forEach((t, idx) => {
      const active = idx === safeIndex;
      t.classList.toggle('is-active', active);
      t.setAttribute('aria-selected', String(active));
      t.setAttribute('tabindex', active ? '0' : '-1');
    });

    panels.forEach((panel) => {
      panel.hidden = panel.getAttribute('data-admin-panel') !== targetName;
    });

    if (moveFocus) {
      targetTab.focus();
    }
  }

  function bindTabs() {
    const tabs = Array.from(document.querySelectorAll('[data-admin-tab]'));
    const panels = Array.from(document.querySelectorAll('[data-admin-panel]'));

    tabs.forEach((tab, idx) => {
      tab.addEventListener('click', () => {
        activateTabByIndex(tabs, panels, idx, false);
      });

      tab.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          activateTabByIndex(tabs, panels, idx + 1, true);
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          activateTabByIndex(tabs, panels, idx - 1, true);
        } else if (e.key === 'Home') {
          e.preventDefault();
          activateTabByIndex(tabs, panels, 0, true);
        } else if (e.key === 'End') {
          e.preventDefault();
          activateTabByIndex(tabs, panels, tabs.length - 1, true);
        }
      });
    });
  }

  document.addEventListener('DOMContentLoaded', async () => {
    if (!document.getElementById('admin-page-root')) return;

    registerAdminTranslations();
    if (window.I18n && typeof window.I18n.applyTranslations === 'function') {
      window.I18n.applyTranslations();
    }
    applyPlaceholders();

    const adminRole = (window.Auth && window.Auth.ROLES && window.Auth.ROLES.ADMIN) || 'admin';
    if (!window.Auth || typeof window.Auth.guardPage !== 'function' || !window.Auth.guardPage([adminRole], 'auth.html')) {
      return;
    }

    gamesList = window.Core && typeof window.Core.loadGames === 'function'
      ? await window.Core.loadGames()
      : [];

    renderKpis();
    renderGamesTable();
    renderCommentsTable();
    renderUsersTable();
    bindTabs();
    bindGameForm();

    window.addEventListener('gr:langchange', () => {
      if (window.I18n && typeof window.I18n.applyTranslations === 'function') {
        window.I18n.applyTranslations();
      }
      applyPlaceholders();
      renderKpis();
      renderGamesTable();
      renderCommentsTable();
      renderUsersTable();
    });
  });
})();
