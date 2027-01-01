(function () {
  const KEYS = {
    THEME: 'gr_theme',
    GAMES: 'gr_games',
    USERS: 'gr_users',
    SESSION: 'gr_session',
    RATINGS: 'gr_ratings',
    COMMENTS: 'gr_comments',
    FAVORITES: 'gr_favorites',
    HISTORY: 'gr_history'
  };

  // Safe localStorage wrapper
  const Storage = {
    get(key, fallback = null) {
      try {
        const raw = localStorage.getItem(key);
        return raw === null ? fallback : JSON.parse(raw);
      } catch (err) {
        console.warn('Storage.get error:', key, err);
        return fallback;
      }
    },
    set(key, value) {
      try {
        localStorage.setItem(key, JSON.stringify(value));
        return true;
      } catch (err) {
        console.warn('Storage.set error:', key, err);
        return false;
      }
    },
    remove(key) {
      try {
        localStorage.removeItem(key);
      } catch (err) {
        console.warn('Storage.remove error:', key, err);
      }
    }
  };

  // Theme management
  function getTheme() {
    const saved = localStorage.getItem(KEYS.THEME);
    return saved === 'light' ? 'light' : 'dark';
  }

  function applyTheme(theme) {
    const normalized = theme === 'light' ? 'light' : 'dark';
    localStorage.setItem(KEYS.THEME, normalized);
    if (normalized === 'light') {
      document.documentElement.setAttribute('data-theme', 'light');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
    updateThemeButton();
    return normalized;
  }

  function toggleTheme() {
    return applyTheme(getTheme() === 'dark' ? 'light' : 'dark');
  }

  function updateThemeButton() {
    const btn = document.getElementById('theme-toggle-btn');
    if (!btn) return;
    const isLight = getTheme() === 'light';
    btn.innerHTML = isLight ? '🌙' : '☀️';
    const label = window.t ? window.t(isLight ? 'nav.theme.dark' : 'nav.theme.light') : '';
    if (label) {
      btn.setAttribute('title', label);
      btn.setAttribute('aria-label', label);
    }
  }

  // Games loading & localStorage sync
  async function loadGames(forceFetch = false) {
    const cached = Storage.get(KEYS.GAMES, null);
    if (!forceFetch && Array.isArray(cached) && cached.length > 0) {
      return cached;
    }
    try {
      const response = await fetch('data/games.json', { cache: 'no-cache' });
      if (!response.ok) throw new Error('HTTP ' + response.status);
      const games = await response.json();
      if (Array.isArray(games)) {
        Storage.set(KEYS.GAMES, games);
        return games;
      }
    } catch (err) {
      console.error('Failed to fetch data/games.json:', err);
    }
    return Array.isArray(cached) ? cached : [];
  }

  function getGamesSync() {
    return Storage.get(KEYS.GAMES, []);
  }

  function saveGamesSync(games) {
    return Storage.set(KEYS.GAMES, games);
  }

  // User-only ratings calculation
  // Stored structure: { [gameId]: { [userId]: score (1..5) } }
  function getGameRatingStats(gameId) {
    const allRatings = Storage.get(KEYS.RATINGS, {});
    const gameRatings = allRatings[String(gameId)] || {};
    const values = Object.values(gameRatings).map(Number).filter((n) => n >= 1 && n <= 5);
    const count = values.length;
    if (count === 0) {
      return { average: 0, count: 0 };
    }
    const sum = values.reduce((acc, val) => acc + val, 0);
    return {
      average: Number((sum / count).toFixed(1)),
      count
    };
  }

  function getUserRatingForGame(gameId, userId) {
    if (!userId) return 0;
    const allRatings = Storage.get(KEYS.RATINGS, {});
    return Number((allRatings[String(gameId)] && allRatings[String(gameId)][userId]) || 0);
  }

  function setUserRatingForGame(gameId, userId, score) {
    if (!userId) return null;
    const clamped = Math.max(1, Math.min(5, Number(score)));
    const allRatings = Storage.get(KEYS.RATINGS, {});
    const key = String(gameId);
    if (!allRatings[key]) allRatings[key] = {};
    allRatings[key][userId] = clamped;
    Storage.set(KEYS.RATINGS, allRatings);
    return getGameRatingStats(gameId);
  }

  // Toasts
  function ensureToastContainer() {
    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      container.className = 'toast-container';
      document.body.appendChild(container);
    }
    return container;
  }

  function showToast(message, type = 'info', duration = 3200) {
    const container = ensureToastContainer();
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `<span>${escapeHtml(message)}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(10px)';
      toast.style.transition = 'opacity 0.2s ease, transform 0.2s ease';
      setTimeout(() => toast.remove(), 220);
    }, duration);
  }

  // Utilities
  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getLocalizedDescription(game) {
    const lang = window.I18n ? window.I18n.getLang() : 'uk';
    return lang === 'en'
      ? (game.description_en || game.description_uk || '')
      : (game.description_uk || game.description_en || '');
  }

  function getQueryParam(name) {
    return new URLSearchParams(window.location.search).get(name);
  }

  function formatDate(isoString) {
    if (!isoString) return '';
    const lang = window.I18n && window.I18n.getLang() === 'en' ? 'en-US' : 'uk-UA';
    try {
      return new Date(isoString).toLocaleDateString(lang, {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch {
      return isoString;
    }
  }

  function renderStarsHTML(average, interactive = false, userScore = 0) {
    const activeVal = interactive ? userScore : Math.round(average);
    let stars = '';
    for (let i = 1; i <= 5; i++) {
      const filled = i <= activeVal ? 'filled' : '';
      stars += `<span class="rating-star ${filled}" data-value="${i}" role="${interactive ? 'button' : 'img'}">★</span>`;
    }
    return `<div class="rating-stars ${interactive ? 'interactive' : ''}">${stars}</div>`;
  }

  // Shared Navbar & Footer
  function getCurrentPage() {
    const path = window.location.pathname.split('/').pop() || 'index.html';
    return path;
  }

  function renderNavbar() {
    const header = document.getElementById('app-header');
    if (!header) return;

    const page = getCurrentPage();
    const user = window.Auth ? window.Auth.getCurrentUser() : null;
    const isAdmin = user && user.role === 'admin';
    const langCode = window.I18n && window.I18n.getLang() === 'en' ? 'EN' : 'UA';
    const isLight = getTheme() === 'light';

    const avatarLetter = user ? escapeHtml((user.username || user.email || 'U')[0].toUpperCase()) : '';

    const userSection = user
      ? `
        ${isAdmin ? `<a href="admin.html" class="nav-link ${page === 'admin.html' ? 'active' : ''}" data-i18n="nav.admin">${window.t('nav.admin')}</a>` : ''}
        <a href="profile.html" class="btn btn-outline btn-sm ${page === 'profile.html' ? 'active' : ''}" title="${escapeHtml(user.username)}">
          <span class="badge badge-primary" style="padding: 2px 7px;">${avatarLetter}</span>
          <span>${escapeHtml(user.username)}</span>
        </a>
      `
      : `
        <a href="auth.html" class="btn btn-primary btn-sm" data-i18n="nav.login">${window.t('nav.login')}</a>
      `;

    header.innerHTML = `
      <nav class="navbar">
        <div class="container navbar-inner">
          <a href="index.html" class="navbar-brand">
            <span class="navbar-brand-icon">🎲</span>
            <span>GameRoulette</span>
          </a>

          <div class="navbar-nav" id="navbar-menu">
            <a href="index.html" class="nav-link ${page === 'index.html' ? 'active' : ''}" data-i18n="nav.home">${window.t('nav.home')}</a>
            <a href="catalog.html" class="nav-link ${page === 'catalog.html' ? 'active' : ''}" data-i18n="nav.catalog">${window.t('nav.catalog')}</a>
            <a href="picker.html" class="nav-link ${page === 'picker.html' ? 'active' : ''}" data-i18n="nav.picker">${window.t('nav.picker')}</a>
          </div>

          <div class="navbar-actions">
            <button type="button" class="btn btn-outline btn-sm" id="lang-toggle-btn" aria-label="Language">${langCode}</button>
            <button type="button" class="btn-icon" id="theme-toggle-btn" aria-label="Theme">${isLight ? '🌙' : '☀️'}</button>
            ${userSection}
            <button type="button" class="nav-toggle" id="nav-mobile-toggle" aria-label="Menu">☰</button>
          </div>
        </div>
      </nav>
    `;

    const langBtn = document.getElementById('lang-toggle-btn');
    if (langBtn && window.I18n) {
      langBtn.addEventListener('click', () => {
        window.I18n.toggleLang();
        renderNavbar();
        renderFooter();
      });
    }

    const themeBtn = document.getElementById('theme-toggle-btn');
    if (themeBtn) {
      themeBtn.addEventListener('click', () => {
        toggleTheme();
      });
    }

    const mobileToggle = document.getElementById('nav-mobile-toggle');
    const navMenu = document.getElementById('navbar-menu');
    if (mobileToggle && navMenu) {
      mobileToggle.addEventListener('click', () => {
        navMenu.classList.toggle('open');
      });
    }
  }

  function renderFooter() {
    const footer = document.getElementById('app-footer');
    if (!footer) return;

    footer.innerHTML = `
      <footer class="footer">
        <div class="container footer-inner">
          <div>
            <strong style="color: var(--text-primary); font-family: var(--font-heading);">🎲 GameRoulette</strong>
            <p style="font-size: 0.85rem; margin-top: 4px;" data-i18n="footer.tagline">${window.t('footer.tagline')}</p>
          </div>
          <div style="display: flex; gap: 16px; flex-wrap: wrap;">
            <a href="index.html" data-i18n="nav.home">${window.t('nav.home')}</a>
            <a href="catalog.html" data-i18n="nav.catalog">${window.t('nav.catalog')}</a>
            <a href="picker.html" data-i18n="nav.picker">${window.t('nav.picker')}</a>
          </div>
          <div class="text-muted" style="font-size: 0.8125rem;" data-i18n="footer.rights">${window.t('footer.rights')}</div>
        </div>
      </footer>
    `;
  }

  // Apply saved theme immediately
  applyTheme(getTheme());

  document.addEventListener('DOMContentLoaded', async () => {
    if (window.Auth && typeof window.Auth.init === 'function') {
      await window.Auth.init();
    }
    await loadGames();
    renderNavbar();
    renderFooter();
    if (window.I18n) {
      window.I18n.applyTranslations();
    }
  });

  window.Core = {
    KEYS,
    Storage,
    getTheme,
    applyTheme,
    toggleTheme,
    loadGames,
    getGamesSync,
    saveGamesSync,
    getGameRatingStats,
    getUserRatingForGame,
    setUserRatingForGame,
    showToast,
    escapeHtml,
    getLocalizedDescription,
    getQueryParam,
    formatDate,
    renderStarsHTML,
    renderNavbar,
    renderFooter
  };
})();
