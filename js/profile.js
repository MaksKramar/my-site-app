(function () {
  const PLAYED_STORAGE_KEY = 'gr_played';
  const DEFAULT_AVATAR = 'img/catan.jpg';

  let allGames = [];
  let pendingAvatarBase64 = null;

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

  function registerProfileTranslations() {
    if (!window.I18n || !window.I18n.translations) return;
    window.I18n.translations.uk = window.I18n.translations.uk || {};
    window.I18n.translations.en = window.I18n.translations.en || {};

    const ukProfile = {
      'profile.pageTitle': 'GameRoulette — Особистий кабінет',
      'profile.lang.uk': 'Українська (UK)',
      'profile.lang.en': 'English (EN)',
      'profile.tab.favorites': 'Обране',
      'profile.tab.played': 'Зіграні',
      'profile.tab.ratings': 'Мої оцінки',
      'profile.tab.history': 'Історія випадкових виборів',
      'profile.tab.settings': 'Налаштування',
      'profile.stat.favorites': 'В обраному',
      'profile.stat.played': 'Зіграно',
      'profile.stat.ratings': 'Оцінок',
      'profile.stat.history': 'Виборів',
      'profile.empty.favorites': 'У тебе ще немає обраних ігор.',
      'profile.empty.played': 'Ти ще не позначив жодної гри як зіграну.',
      'profile.empty.ratings': 'Ти ще не поставив жодної оцінки.',
      'profile.empty.history': 'Історія випадкових виборів поки порожня.',
      'profile.settings.general': 'Дані профілю та аватар',
      'profile.settings.avatarUpload': 'Завантажити аватар (зображення)',
      'profile.settings.language': 'Мова інтерфейсу',
      'profile.settings.saveProfile': 'Зберегти зміни',
      'profile.settings.changePassword': 'Зміна пароля',
      'profile.settings.currentPassword': 'Поточний пароль',
      'profile.settings.updatePasswordBtn': 'Оновити пароль',
      'profile.openGame': 'Відкрити гру',
      'msg.profileSaved': 'Налаштування профілю збережено.',
      'msg.wrongCurrentPassword': 'Невірний поточний пароль.',
      'msg.passwordUpdated': 'Пароль успішно оновлено.',
      'msg.invalidImageFile': 'Оберіть коректний файл зображення.',
      'msg.fillRequired': 'Заповніть усі обов’язкові поля.',
      'msg.weakPassword': 'Пароль має містити щонайменше 6 символів.',
      'msg.passwordMismatch': 'Паролі не збігаються.'
    };

    const enProfile = {
      'profile.pageTitle': 'GameRoulette — Personal Cabinet',
      'profile.lang.uk': 'Ukrainian (UK)',
      'profile.lang.en': 'English (EN)',
      'profile.tab.favorites': 'Favorites',
      'profile.tab.played': 'Played',
      'profile.tab.ratings': 'My Ratings',
      'profile.tab.history': 'Random Picker History',
      'profile.tab.settings': 'Settings',
      'profile.stat.favorites': 'Favorites',
      'profile.stat.played': 'Played',
      'profile.stat.ratings': 'Ratings',
      'profile.stat.history': 'Picks',
      'profile.empty.favorites': 'You have no favorite games yet.',
      'profile.empty.played': 'You have not marked any games as played yet.',
      'profile.empty.ratings': 'You have not rated any games yet.',
      'profile.empty.history': 'Your random picker history is empty.',
      'profile.settings.general': 'Profile Details & Avatar',
      'profile.settings.avatarUpload': 'Upload Avatar (Image)',
      'profile.settings.language': 'Interface Language',
      'profile.settings.saveProfile': 'Save Changes',
      'profile.settings.changePassword': 'Change Password',
      'profile.settings.currentPassword': 'Current Password',
      'profile.settings.updatePasswordBtn': 'Update Password',
      'profile.openGame': 'Open game',
      'msg.profileSaved': 'Profile settings saved.',
      'msg.wrongCurrentPassword': 'Current password is incorrect.',
      'msg.passwordUpdated': 'Password updated successfully.',
      'msg.invalidImageFile': 'Please select a valid image file.',
      'msg.fillRequired': 'Please fill in all required fields.',
      'msg.weakPassword': 'Password must be at least 6 characters long.',
      'msg.passwordMismatch': 'Passwords do not match.'
    };

    Object.assign(window.I18n.translations.uk, ukProfile);
    Object.assign(window.I18n.translations.en, enProfile);
  }

  function getFavoritesKey() {
    return (window.Core && window.Core.KEYS && window.Core.KEYS.FAVORITES) || 'gr_favorites';
  }

  function getRatingsKey() {
    return (window.Core && window.Core.KEYS && window.Core.KEYS.RATINGS) || 'gr_ratings';
  }

  function getHistoryKey() {
    return (window.Core && window.Core.KEYS && window.Core.KEYS.HISTORY) || 'gr_history';
  }

  function getUserFavoritesIds(userId) {
    const allFavs = getStorageSafe(getFavoritesKey(), {});
    return Array.isArray(allFavs[userId]) ? allFavs[userId] : [];
  }

  function getUserPlayedIds(userId) {
    const allPlayed = getStorageSafe(PLAYED_STORAGE_KEY, {});
    return Array.isArray(allPlayed[userId]) ? allPlayed[userId] : [];
  }

  function getUserRatingsList(userId) {
    const allRatings = getStorageSafe(getRatingsKey(), {});
    const entries = [];
    Object.keys(allRatings).forEach((gameId) => {
      const gameMap = allRatings[gameId];
      if (gameMap && typeof gameMap === 'object' && gameMap[userId]) {
        const game = allGames.find((g) => Number(g.id) === Number(gameId));
        if (game) {
          entries.push({
            game,
            score: Number(gameMap[userId])
          });
        }
      }
    });
    return entries;
  }

  function getUserHistoryList(userId) {
    const allHistory = getStorageSafe(getHistoryKey(), {});
    return Array.isArray(allHistory[userId]) ? allHistory[userId] : [];
  }

  function fallbackGameCardHTML(game) {
    const esc = escapeHtmlSafe;
    const title = esc(game.title || '');
    const cover = esc(game.cover || DEFAULT_AVATAR);
    const desc = esc(game.description || '');
    const cat = esc(String(game.category || '').toUpperCase());
    return `
      <article class="game-card">
        <div class="game-card-media">
          <a href="game.html?id=${encodeURIComponent(game.id)}">
            <img src="${cover}" alt="${title}" class="game-card-cover" loading="lazy">
          </a>
        </div>
        <div class="game-card-body">
          <div class="game-card-tags"><span class="badge badge-primary">${cat}</span></div>
          <h3 class="game-card-title"><a href="game.html?id=${encodeURIComponent(game.id)}">${title}</a></h3>
          <p class="game-card-desc">${desc}</p>
        </div>
      </article>
    `;
  }

  function createCardMarkup(game) {
    if (window.CatalogUI && typeof window.CatalogUI.createGameCardHTML === 'function') {
      return window.CatalogUI.createGameCardHTML(game);
    }
    return fallbackGameCardHTML(game);
  }

  function renderProfileBanner(user) {
    if (!user) return;
    const avatarImg = document.getElementById('profile-avatar-img');
    const nameEl = document.getElementById('profile-display-name');
    const emailEl = document.getElementById('profile-email-text');
    const roleBadge = document.getElementById('profile-role-badge');
    const statsGrid = document.getElementById('profile-stats-grid');

    const avatarSrc = user.avatar || DEFAULT_AVATAR;
    if (avatarImg) {
      avatarImg.src = avatarSrc;
      avatarImg.alt = user.username || 'Avatar';
    }
    if (nameEl) nameEl.textContent = user.username || '';
    if (emailEl) emailEl.textContent = user.email || '';
    if (roleBadge) roleBadge.textContent = String(user.role || 'user').toUpperCase();

    if (statsGrid) {
      const favCount = getUserFavoritesIds(user.id).length;
      const playedCount = getUserPlayedIds(user.id).length;
      const ratingsCount = getUserRatingsList(user.id).length;
      const historyCount = getUserHistoryList(user.id).length;

      statsGrid.innerHTML = `
        <div class="profile-stat-box">
          <div class="profile-stat-value">${favCount}</div>
          <div class="profile-stat-label">${escapeHtmlSafe(tr('profile.stat.favorites', 'Favorites'))}</div>
        </div>
        <div class="profile-stat-box">
          <div class="profile-stat-value">${playedCount}</div>
          <div class="profile-stat-label">${escapeHtmlSafe(tr('profile.stat.played', 'Played'))}</div>
        </div>
        <div class="profile-stat-box">
          <div class="profile-stat-value">${ratingsCount}</div>
          <div class="profile-stat-label">${escapeHtmlSafe(tr('profile.stat.ratings', 'Ratings'))}</div>
        </div>
        <div class="profile-stat-box">
          <div class="profile-stat-value">${historyCount}</div>
          <div class="profile-stat-label">${escapeHtmlSafe(tr('profile.stat.history', 'Picks'))}</div>
        </div>
      `;
    }
  }

  function renderFavoritesTab(user) {
    const panel = document.getElementById('panel-favorites');
    if (!panel || !user) return;
    const ids = getUserFavoritesIds(user.id);
    const games = allGames.filter((g) => ids.includes(Number(g.id)));

    if (!games.length) {
      panel.innerHTML = `<div class="profile-empty-state">${escapeHtmlSafe(tr('profile.empty.favorites'))}</div>`;
      return;
    }

    panel.innerHTML = `<div class="profile-games-grid">${games.map((g) => createCardMarkup(g)).join('')}</div>`;
    panel.querySelectorAll('[data-fav-id]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const gameId = Number(btn.getAttribute('data-fav-id'));
        if (window.CatalogUI && typeof window.CatalogUI.toggleFavorite === 'function') {
          window.CatalogUI.toggleFavorite(gameId);
        }
        const updatedUser = window.Auth.getCurrentUser();
        renderFavoritesTab(updatedUser);
        renderProfileBanner(updatedUser);
      });
    });

    if (window.ScrollFade && typeof window.ScrollFade.refresh === 'function') {
      window.ScrollFade.refresh();
    }
  }

  function renderPlayedTab(user) {
    const panel = document.getElementById('panel-played');
    if (!panel || !user) return;
    const ids = getUserPlayedIds(user.id);
    const games = allGames.filter((g) => ids.includes(Number(g.id)));

    if (!games.length) {
      panel.innerHTML = `<div class="profile-empty-state">${escapeHtmlSafe(tr('profile.empty.played'))}</div>`;
      return;
    }

    panel.innerHTML = `<div class="profile-games-grid">${games.map((g) => createCardMarkup(g)).join('')}</div>`;
    if (window.ScrollFade && typeof window.ScrollFade.refresh === 'function') {
      window.ScrollFade.refresh();
    }
  }

  function renderRatingsTab(user) {
    const panel = document.getElementById('panel-ratings');
    if (!panel || !user) return;
    const items = getUserRatingsList(user.id);

    if (!items.length) {
      panel.innerHTML = `<div class="profile-empty-state">${escapeHtmlSafe(tr('profile.empty.ratings'))}</div>`;
      return;
    }

    const esc = escapeHtmlSafe;
    const openLabel = esc(tr('profile.openGame', 'Open game'));

    panel.innerHTML = `
      <div class="profile-ratings-list">
        ${items.map(({ game, score }) => `
          <div class="profile-list-row">
            <div class="profile-row-left">
              <img src="${esc(game.cover || DEFAULT_AVATAR)}" alt="${esc(game.title)}" class="profile-row-thumb">
              <div>
                <a href="game.html?id=${encodeURIComponent(game.id)}" class="profile-row-title">${esc(game.title)}</a>
                <div class="profile-row-sub">${esc(String(game.category || '').toUpperCase())} ${game.year ? `• ${esc(game.year)}` : ''}</div>
              </div>
            </div>
            <div class="profile-row-right">
              <span class="badge badge-primary">★ ${esc(score)} / 5</span>
              <a href="game.html?id=${encodeURIComponent(game.id)}" class="btn btn-ghost btn-sm" aria-label="${openLabel}: ${esc(game.title)}">→</a>
            </div>
          </div>
        `).join('')}
      </div>
    `;
    if (window.ScrollFade && typeof window.ScrollFade.refresh === 'function') {
      window.ScrollFade.refresh();
    }
  }

  function renderHistoryTab(user) {
    const panel = document.getElementById('panel-history');
    if (!panel || !user) return;
    const items = getUserHistoryList(user.id);

    if (!items.length) {
      panel.innerHTML = `<div class="profile-empty-state">${escapeHtmlSafe(tr('profile.empty.history'))}</div>`;
      return;
    }

    const esc = escapeHtmlSafe;
    const openLabel = esc(tr('profile.openGame', 'Open game'));

    panel.innerHTML = `
      <div class="profile-history-list">
        ${items.map((entry) => `
          <div class="profile-list-row">
            <div class="profile-row-left">
              <img src="${esc(entry.cover || DEFAULT_AVATAR)}" alt="${esc(entry.title)}" class="profile-row-thumb">
              <div>
                <a href="game.html?id=${encodeURIComponent(entry.gameId)}" class="profile-row-title">${esc(entry.title)}</a>
                <div class="profile-row-sub">${esc(formatDateSafe(entry.pickedAt))}</div>
              </div>
            </div>
            <a href="game.html?id=${encodeURIComponent(entry.gameId)}" class="btn btn-outline btn-sm" aria-label="${openLabel}: ${esc(entry.title)}">→</a>
          </div>
        `).join('')}
      </div>
    `;
    if (window.ScrollFade && typeof window.ScrollFade.refresh === 'function') {
      window.ScrollFade.refresh();
    }
  }

  function syncSettingsForm(user) {
    if (!user) return;
    const nameInput = document.getElementById('profile-username-input');
    const langSelect = document.getElementById('profile-lang-select');
    const previewImg = document.getElementById('settings-avatar-preview');

    pendingAvatarBase64 = user.avatar || null;
    if (nameInput) nameInput.value = user.username || '';
    if (langSelect) {
      langSelect.value = user.language || (window.I18n && typeof window.I18n.getLang === 'function' ? window.I18n.getLang() : 'uk');
    }
    if (previewImg) {
      previewImg.src = user.avatar || DEFAULT_AVATAR;
    }
  }

  function readFileAsBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('File read error'));
      reader.readAsDataURL(file);
    });
  }

  function activateTabByIndex(tabs, panels, index, moveFocus = false) {
    if (!tabs.length) return;
    const safeIndex = ((index % tabs.length) + tabs.length) % tabs.length;
    const targetTab = tabs[safeIndex];
    const targetName = targetTab.getAttribute('data-profile-tab');

    tabs.forEach((t, idx) => {
      const active = idx === safeIndex;
      t.classList.toggle('is-active', active);
      t.setAttribute('aria-selected', String(active));
      t.setAttribute('tabindex', active ? '0' : '-1');
    });

    panels.forEach((panel) => {
      panel.hidden = panel.getAttribute('data-profile-panel') !== targetName;
    });

    if (moveFocus) {
      targetTab.focus();
    }
  }

  function bindTabs() {
    const tabs = Array.from(document.querySelectorAll('[data-profile-tab]'));
    const panels = Array.from(document.querySelectorAll('[data-profile-panel]'));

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

  function bindSettingsForms() {
    const avatarInput = document.getElementById('profile-avatar-file');
    const previewImg = document.getElementById('settings-avatar-preview');
    const infoForm = document.getElementById('profile-info-form');
    const passForm = document.getElementById('profile-password-form');

    avatarInput?.addEventListener('change', async () => {
      const file = avatarInput.files && avatarInput.files[0];
      if (!file) return;
      if (!file.type || !file.type.startsWith('image/')) {
        showToastSafe(tr('msg.invalidImageFile'), 'danger');
        avatarInput.value = '';
        return;
      }
      try {
        const base64 = await readFileAsBase64(file);
        pendingAvatarBase64 = base64;
        if (previewImg) previewImg.src = base64;
      } catch {
        showToastSafe(tr('msg.invalidImageFile'), 'danger');
      }
    });

    infoForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      const current = window.Auth && typeof window.Auth.getCurrentUser === 'function'
        ? window.Auth.getCurrentUser()
        : null;
      if (!current) return;

      const newUsername = (document.getElementById('profile-username-input')?.value || '').trim();
      const newLang = document.getElementById('profile-lang-select')?.value || 'uk';

      if (!newUsername) {
        showToastSafe(tr('msg.fillRequired'), 'warning');
        return;
      }

      if (window.Auth && typeof window.Auth.getUsers === 'function' && typeof window.Auth.saveUsers === 'function') {
        const users = window.Auth.getUsers();
        const idx = users.findIndex((u) => u.id === current.id);
        if (idx !== -1) {
          users[idx].username = newUsername;
          users[idx].language = newLang;
          if (pendingAvatarBase64) {
            users[idx].avatar = pendingAvatarBase64;
          }
          window.Auth.saveUsers(users);
        }
      }

      if (window.I18n && typeof window.I18n.setLang === 'function') {
        window.I18n.setLang(newLang);
      }
      if (window.Core && typeof window.Core.renderNavbar === 'function') {
        window.Core.renderNavbar();
      }

      const refreshedUser = window.Auth.getCurrentUser();
      renderProfileBanner(refreshedUser);
      showToastSafe(tr('msg.profileSaved'), 'success');
    });

    passForm?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const current = window.Auth && typeof window.Auth.getCurrentUser === 'function'
        ? window.Auth.getCurrentUser()
        : null;
      if (!current) return;

      const currentPass = document.getElementById('current-password-input')?.value || '';
      const newPass = document.getElementById('new-password-input')?.value || '';
      const confirmPass = document.getElementById('confirm-new-password-input')?.value || '';

      if (!currentPass || !newPass || !confirmPass) {
        showToastSafe(tr('msg.fillRequired'), 'warning');
        return;
      }
      if (window.Auth && typeof window.Auth.isValidPassword === 'function' && !window.Auth.isValidPassword(newPass)) {
        showToastSafe(tr('msg.weakPassword'), 'danger');
        return;
      }
      if (newPass !== confirmPass) {
        showToastSafe(tr('msg.passwordMismatch'), 'danger');
        return;
      }

      if (window.Auth && typeof window.Auth.hashPassword === 'function') {
        const currentHash = await window.Auth.hashPassword(currentPass);
        if (current.passwordHash !== currentHash) {
          showToastSafe(tr('msg.wrongCurrentPassword'), 'danger');
          return;
        }

        const users = window.Auth.getUsers();
        const idx = users.findIndex((u) => u.id === current.id);
        if (idx !== -1) {
          users[idx].passwordHash = await window.Auth.hashPassword(newPass);
          window.Auth.saveUsers(users);
        }
      }

      passForm.reset();
      showToastSafe(tr('msg.passwordUpdated'), 'success');
    });
  }

  function renderAllTabs(user) {
    if (!user) return;
    renderProfileBanner(user);
    renderFavoritesTab(user);
    renderPlayedTab(user);
    renderRatingsTab(user);
    renderHistoryTab(user);
  }

  document.addEventListener('DOMContentLoaded', async () => {
    if (!document.getElementById('profile-page-root')) return;

    registerProfileTranslations();
    if (window.I18n && typeof window.I18n.applyTranslations === 'function') {
      window.I18n.applyTranslations();
    }

    if (!window.Auth || typeof window.Auth.isAuthenticated !== 'function' || !window.Auth.isAuthenticated()) {
      window.location.replace('auth.html');
      return;
    }

    const user = typeof window.Auth.getCurrentUser === 'function' ? window.Auth.getCurrentUser() : null;
    if (!user) {
      window.location.replace('auth.html');
      return;
    }

    allGames = window.Core && typeof window.Core.loadGames === 'function'
      ? await window.Core.loadGames()
      : [];

    renderAllTabs(user);
    syncSettingsForm(user);
    bindTabs();
    bindSettingsForms();

    window.addEventListener('gr:langchange', () => {
      if (window.I18n && typeof window.I18n.applyTranslations === 'function') {
        window.I18n.applyTranslations();
      }
      const activeUser = typeof window.Auth.getCurrentUser === 'function' ? window.Auth.getCurrentUser() : null;
      if (activeUser) {
        renderAllTabs(activeUser);
      }
    });
  });
})();
