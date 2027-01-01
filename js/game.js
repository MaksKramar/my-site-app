(function () {
  const PLAYED_STORAGE_KEY = 'gr_played';
  let currentGame = null;
  let allGames = [];

  function registerGameTranslations() {
    if (!window.I18n || !window.I18n.translations) return;
    const ukExtra = {
      'game.backCatalog': '← Назад до каталогу',
      'game.notFoundDesc': 'Схоже, такої гри немає в каталозі або посилання застаріло.',
      'game.played.mark': 'Зіграно',
      'game.played.done': 'Зіграно ✓',
      'game.loginCta': 'Увійти в акаунт',
      'game.ageCategory': 'Вікова категорія',
      'game.gameMode': 'Режим гри',
      'game.playtime': 'Час партії',
      'game.minAge': 'Мін. вік',
      'msg.playedAdded': 'Гру позначено як зіграну!',
      'msg.playedRemoved': 'Позначку «Зіграно» знято.'
    };
    const enExtra = {
      'game.backCatalog': '← Back to Catalog',
      'game.notFoundDesc': 'This game was not found in the catalog or the link is outdated.',
      'game.played.mark': 'Played',
      'game.played.done': 'Played ✓',
      'game.loginCta': 'Sign In',
      'game.ageCategory': 'Age Rating',
      'game.gameMode': 'Game Mode',
      'game.playtime': 'Playtime',
      'game.minAge': 'Min Age',
      'msg.playedAdded': 'Game marked as played!',
      'msg.playedRemoved': 'Removed played mark.'
    };
    Object.assign(window.I18n.translations.uk, ukExtra);
    Object.assign(window.I18n.translations.en, enExtra);
  }

  function slugify(value) {
    return String(value || '')
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9а-яіїєґ]+/gi, '-')
      .replace(/^-+|-+$/g, '');
  }

  function findGameFromQuery(games) {
    const idParam = window.Core.getQueryParam('id');
    const slugParam = window.Core.getQueryParam('slug');

    if (idParam !== null && idParam !== '') {
      const numId = Number(idParam);
      const byId = games.find((g) => Number(g.id) === numId || String(g.id) === String(idParam));
      if (byId) return byId;
    }

    if (slugParam) {
      const normalizedSlug = slugParam.toLowerCase().trim();
      const bySlug = games.find((g) => {
        const candidate = g.slug ? String(g.slug).toLowerCase() : slugify(g.title);
        return candidate === normalizedSlug;
      });
      if (bySlug) return bySlug;
    }

    return null;
  }

  function getUserPlayedList() {
    const user = window.Auth ? window.Auth.getCurrentUser() : null;
    if (!user) return [];
    const allPlayed = window.Core.Storage.get(PLAYED_STORAGE_KEY, {});
    return Array.isArray(allPlayed[user.id]) ? allPlayed[user.id] : [];
  }

  function isGamePlayed(gameId) {
    return getUserPlayedList().includes(Number(gameId));
  }

  function togglePlayed(gameId) {
    const user = window.Auth ? window.Auth.getCurrentUser() : null;
    if (!user) {
      window.Core.showToast(window.t('game.comment.loginRequired'), 'warning');
      return false;
    }
    const id = Number(gameId);
    const allPlayed = window.Core.Storage.get(PLAYED_STORAGE_KEY, {});
    const list = Array.isArray(allPlayed[user.id]) ? allPlayed[user.id] : [];
    const idx = list.indexOf(id);

    if (idx === -1) {
      list.push(id);
      window.Core.showToast(window.t('msg.playedAdded'), 'success');
    } else {
      list.splice(idx, 1);
      window.Core.showToast(window.t('msg.playedRemoved'), 'info');
    }

    allPlayed[user.id] = list;
    window.Core.Storage.set(PLAYED_STORAGE_KEY, allPlayed);
    return idx === -1;
  }

  function getGameComments(gameId) {
    const allComments = window.Core.Storage.get(window.Core.KEYS.COMMENTS, {});
    const list = allComments[String(gameId)];
    return Array.isArray(list) ? list : [];
  }

  function addGameComment(gameId, text) {
    const user = window.Auth ? window.Auth.getCurrentUser() : null;
    if (!user) return false;
    const cleanText = String(text || '').trim();
    if (!cleanText) return false;

    const allComments = window.Core.Storage.get(window.Core.KEYS.COMMENTS, {});
    const key = String(gameId);
    const list = Array.isArray(allComments[key]) ? allComments[key] : [];

    list.unshift({
      id: 'c_' + Date.now(),
      gameId: Number(gameId),
      userId: user.id,
      username: user.username,
      text: cleanText,
      createdAt: new Date().toISOString()
    });

    allComments[key] = list;
    window.Core.Storage.set(window.Core.KEYS.COMMENTS, allComments);
    return true;
  }

  function createGuestPromptHTML() {
    return `
      <div class="game-guest-prompt">
        <span data-i18n="game.comment.loginRequired">${window.t('game.comment.loginRequired')}</span>
        <a href="auth.html" class="btn btn-primary btn-sm" data-i18n="game.loginCta">${window.t('game.loginCta')}</a>
      </div>
    `;
  }

  function renderRatingSection(game) {
    const summaryEl = document.getElementById('game-detail-rating-summary');
    const controlEl = document.getElementById('game-rating-control');
    if (!summaryEl || !controlEl) return;

    const stats = window.Core.getGameRatingStats(game.id);
    if (stats.count > 0) {
      summaryEl.hidden = false;
      summaryEl.innerHTML = `<span>★ ${stats.average}</span><span class="text-muted" style="font-size: 0.85rem;">(${stats.count})</span>`;
    } else {
      summaryEl.hidden = true;
      summaryEl.innerHTML = '';
    }

    const user = window.Auth ? window.Auth.getCurrentUser() : null;
    if (!user) {
      controlEl.innerHTML = createGuestPromptHTML();
      return;
    }

    const userScore = window.Core.getUserRatingForGame(game.id, user.id);
    controlEl.innerHTML = `
      <div style="display: flex; align-items: center; gap: 12px; flex-wrap: wrap;">
        ${window.Core.renderStarsHTML(stats.average, true, userScore)}
        <span class="text-muted" style="font-size: 0.875rem;">${userScore ? `${userScore} / 5` : '—'}</span>
      </div>
    `;

    controlEl.querySelectorAll('.rating-star').forEach((star) => {
      star.addEventListener('click', () => {
        const val = Number(star.getAttribute('data-value'));
        window.Core.setUserRatingForGame(game.id, user.id, val);
        window.Core.showToast(window.t('msg.rated'), 'success');
        renderRatingSection(game);
      });
    });
  }

  function renderActionsSection(game) {
    const actionsEl = document.getElementById('game-detail-actions');
    if (!actionsEl) return;

    const user = window.Auth ? window.Auth.getCurrentUser() : null;
    if (!user) {
      actionsEl.innerHTML = createGuestPromptHTML();
      return;
    }

    const isFav = window.CatalogUI ? window.CatalogUI.isGameFavorite(game.id) : false;
    const isPlayed = isGamePlayed(game.id);

    actionsEl.innerHTML = `
      <button type="button" class="btn ${isFav ? 'btn-secondary' : 'btn-outline'} btn-sm" id="detail-fav-btn">
        ♥ ${isFav ? window.t('game.favorite.remove') : window.t('game.favorite.add')}
      </button>
      <button type="button" class="btn ${isPlayed ? 'btn-primary' : 'btn-outline'} btn-sm" id="detail-played-btn">
        ${isPlayed ? window.t('game.played.done') : window.t('game.played.mark')}
      </button>
    `;

    document.getElementById('detail-fav-btn')?.addEventListener('click', () => {
      if (window.CatalogUI) {
        window.CatalogUI.toggleFavorite(game.id);
        renderActionsSection(game);
      }
    });

    document.getElementById('detail-played-btn')?.addEventListener('click', () => {
      togglePlayed(game.id);
      renderActionsSection(game);
    });
  }

  function renderCommentsSection(game) {
    const section = document.getElementById('game-comments-section');
    const formWrap = document.getElementById('game-comment-form-wrap');
    const listEl = document.getElementById('game-comments-list');
    const countEl = document.getElementById('game-comments-count');
    if (!section || !formWrap || !listEl) return;

    section.hidden = false;
    const comments = getGameComments(game.id);
    if (countEl) countEl.textContent = String(comments.length);

    const user = window.Auth ? window.Auth.getCurrentUser() : null;
    if (!user) {
      formWrap.innerHTML = `<div style="margin-bottom: 16px;">${createGuestPromptHTML()}</div>`;
    } else {
      formWrap.innerHTML = `
        <form class="game-comment-form" id="game-comment-form">
          <div class="form-group">
            <label for="game-comment-textarea" class="form-label">${window.Core.escapeHtml(user.username)}</label>
            <textarea
              id="game-comment-textarea"
              class="form-textarea"
              rows="3"
              placeholder="${window.Core.escapeHtml(window.t('game.comment.placeholder'))}"
              required
            ></textarea>
          </div>
          <div style="display: flex; justify-content: flex-end;">
            <button type="submit" class="btn btn-primary btn-sm" data-i18n="game.comment.submit">
              ${window.t('game.comment.submit')}
            </button>
          </div>
        </form>
      `;

      document.getElementById('game-comment-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const textarea = document.getElementById('game-comment-textarea');
        const text = textarea ? textarea.value : '';
        if (!text.trim()) {
          window.Core.showToast(window.t('msg.fillRequired'), 'warning');
          return;
        }
        if (addGameComment(game.id, text)) {
          window.Core.showToast(window.t('msg.commentAdded'), 'success');
          renderCommentsSection(game);
        }
      });
    }

    if (!comments.length) {
      listEl.innerHTML = `<p class="text-muted" data-i18n="game.comment.empty">${window.t('game.comment.empty')}</p>`;
      return;
    }

    const esc = window.Core.escapeHtml;
    listEl.innerHTML = comments.map((c) => `
      <div class="game-comment-card">
        <div class="game-comment-header">
          <span class="game-comment-author">${esc(c.username || 'User')}</span>
          <span class="text-muted">${esc(window.Core.formatDate(c.createdAt))}</span>
        </div>
        <div class="game-comment-text">${esc(c.text)}</div>
      </div>
    `).join('');
  }

  function renderSourceRow(game) {
    const contentEl = document.getElementById('game-detail-source-content');
    if (!contentEl) return;

    const rawSource = game.sourceUrl || game.source || '';
    if (!rawSource) {
      contentEl.innerHTML = `<span class="text-muted">—</span>`;
      return;
    }

    const isHttpUrl = /^https?:\/\//i.test(String(rawSource).trim());
    if (isHttpUrl) {
      const safeUrl = window.Core.escapeHtml(String(rawSource).trim());
      const label = game.sourceTitle ? window.Core.escapeHtml(game.sourceTitle) : safeUrl;
      contentEl.innerHTML = `<a href="${safeUrl}" target="_blank" rel="noopener noreferrer" class="game-source-link">${label} ↗</a>`;
    } else {
      contentEl.innerHTML = `<span>${window.Core.escapeHtml(String(rawSource))}</span>`;
    }
  }

  function renderGameDetails(game) {
    const notFoundBox = document.getElementById('game-not-found');
    const detailView = document.getElementById('game-detail-view');
    const commentsSec = document.getElementById('game-comments-section');

    if (!game) {
      if (notFoundBox) notFoundBox.hidden = false;
      if (detailView) detailView.hidden = true;
      if (commentsSec) commentsSec.hidden = true;
      return;
    }

    if (notFoundBox) notFoundBox.hidden = true;
    if (detailView) detailView.hidden = false;

    const esc = window.Core.escapeHtml;
    document.title = `${game.title} — GameRoulette`;

    const coverEl = document.getElementById('game-detail-cover');
    if (coverEl) {
      coverEl.src = game.cover || 'img/catan.jpg';
      coverEl.alt = game.title;
    }

    const catKey = game.category === 'board'
      ? 'home.cat.board.title'
      : game.category === 'mobile'
        ? 'home.cat.mobile.title'
        : 'home.cat.pc.title';

    const catBadge = document.getElementById('game-detail-category');
    if (catBadge) {
      catBadge.setAttribute('data-i18n', catKey);
      catBadge.textContent = window.t(catKey);
    }

    const titleEl = document.getElementById('game-detail-title');
    if (titleEl) titleEl.textContent = game.title;

    const descEl = document.getElementById('game-detail-desc');
    if (descEl) descEl.textContent = window.Core.getLocalizedDescription(game);

    // Specs
    const specsList = document.getElementById('game-detail-specs');
    if (specsList) {
      const specs = [];

      if (Array.isArray(game.platforms) && game.platforms.length) {
        specs.push({ label: window.t('game.platforms'), value: game.platforms.join(', ') });
      }
      if (Array.isArray(game.genres) && game.genres.length) {
        specs.push({ label: window.t('game.genres'), value: game.genres.join(', ') });
      }
      if (game.year) {
        specs.push({ label: window.t('game.year'), value: String(game.year) });
      }

      if (game.category === 'board') {
        const playersVal = game.players || (game.playersMin && game.playersMax ? `${game.playersMin}–${game.playersMax}` : '');
        if (playersVal) specs.push({ label: window.t('game.players'), value: String(playersVal) });

        const timeVal = game.timeMax
          ? `${game.timeMin && game.timeMin !== game.timeMax ? `${game.timeMin}–` : ''}${game.timeMax} ${window.t('game.time')}`
          : '';
        if (timeVal) specs.push({ label: window.t('game.playtime'), value: timeVal });

        if (game.ageMin) specs.push({ label: window.t('game.minAge'), value: `${game.ageMin}+` });
      } else {
        if (game.ageRating) specs.push({ label: window.t('game.ageCategory'), value: String(game.ageRating) });
        if (game.mode) specs.push({ label: window.t('game.gameMode'), value: String(game.mode) });
      }

      specsList.innerHTML = specs.map((s) => `
        <div class="game-spec-item">
          <dt>${esc(s.label)}</dt>
          <dd>${esc(s.value)}</dd>
        </div>
      `).join('');
    }

    renderSourceRow(game);
    renderActionsSection(game);
    renderRatingSection(game);
    renderCommentsSection(game);
  }

  // Embedded Random Picker with All Filters
  function populateGamePickerSelects(games) {
    const platSel = document.getElementById('gp-platform');
    const genreSel = document.getElementById('gp-genre');
    const yearSel = document.getElementById('gp-year');

    if (platSel) {
      const platforms = Array.from(new Set(games.flatMap((g) => g.platforms || []))).sort();
      platSel.innerHTML =
        `<option value="all">${window.t('filter.platform.all')}</option>` +
        platforms.map((p) => `<option value="${window.Core.escapeHtml(p)}">${window.Core.escapeHtml(p)}</option>`).join('');
    }

    if (genreSel) {
      const genres = Array.from(new Set(games.flatMap((g) => g.genres || []))).sort();
      genreSel.innerHTML =
        `<option value="all">${window.t('filter.genre.all')}</option>` +
        genres.map((gen) => `<option value="${window.Core.escapeHtml(gen)}">${window.Core.escapeHtml(gen)}</option>`).join('');
    }

    if (yearSel) {
      const years = Array.from(new Set(games.map((g) => Number(g.year)).filter(Boolean))).sort((a, b) => b - a);
      yearSel.innerHTML =
        `<option value="all">${window.t('filter.year.all')}</option>` +
        years.map((y) => `<option value="${y}">${y}</option>`).join('');
    }
  }

  function getGamePickerFilters() {
    const category = document.getElementById('gp-category')?.value || 'all';
    const platform = document.getElementById('gp-platform')?.value || 'all';
    const genre = document.getElementById('gp-genre')?.value || 'all';
    const yearRaw = document.getElementById('gp-year')?.value || 'all';
    const playersRaw = document.getElementById('gp-players')?.value;
    const maxTimeRaw = document.getElementById('gp-max-time')?.value;
    const minAgeRaw = document.getElementById('gp-min-age')?.value;

    return {
      category,
      platform,
      genre,
      year: yearRaw === 'all' ? null : Number(yearRaw),
      players: playersRaw !== '' && playersRaw !== undefined ? Number(playersRaw) : null,
      maxTime: maxTimeRaw !== '' && maxTimeRaw !== undefined ? Number(maxTimeRaw) : null,
      minAge: minAgeRaw !== '' && minAgeRaw !== undefined ? Number(minAgeRaw) : 0
    };
  }

  function syncGamePickerBoardFields() {
    const cat = document.getElementById('gp-category')?.value || 'all';
    document.querySelectorAll('.gp-board-only').forEach((el) => {
      el.hidden = cat !== 'board';
    });
  }

  function filterGamePickerPool(games, f) {
    return games.filter((game) => {
      if (f.category !== 'all' && game.category !== f.category) return false;
      if (f.platform !== 'all' && !(game.platforms || []).includes(f.platform)) return false;
      if (f.genre !== 'all' && !(game.genres || []).includes(f.genre)) return false;
      if (f.year !== null && Number(game.year) !== f.year) return false;

      if (game.category === 'board') {
        if (f.players && Number.isFinite(f.players)) {
          const pMin = Number(game.playersMin ?? 1);
          const pMax = Number(game.playersMax ?? 99);
          if (f.players < pMin || f.players > pMax) return false;
        }
        if (f.maxTime && Number.isFinite(f.maxTime)) {
          const tMax = Number(game.timeMax ?? game.timeMin ?? 999);
          if (tMax > f.maxTime) return false;
        }
        if (f.minAge && f.minAge > 0 && Number(game.ageMin ?? 0) < f.minAge) return false;
      }
      return true;
    });
  }

  function updateGamePickerCount() {
    const el = document.getElementById('gp-pool-count');
    if (!el) return;
    const pool = filterGamePickerPool(allGames, getGamePickerFilters());
    el.textContent = `${window.t('picker.poolLabel')}: ${pool.length}`;
  }

  function spinEmbeddedPicker() {
    const pool = filterGamePickerPool(allGames, getGamePickerFilters());
    const emptyBox = document.getElementById('gp-empty-box');
    const resultWrap = document.getElementById('gp-result-wrap');

    if (!pool.length) {
      if (resultWrap) resultWrap.hidden = true;
      if (emptyBox) emptyBox.hidden = false;
      return;
    }

    if (emptyBox) emptyBox.hidden = true;
    const picked = pool[Math.floor(Math.random() * pool.length)];

    if (window.Picker && typeof window.Picker.recordHistoryForUser === 'function') {
      window.Picker.recordHistoryForUser(picked);
    }

    const esc = window.Core.escapeHtml;
    if (resultWrap) {
      resultWrap.hidden = false;
      resultWrap.innerHTML = `
        <article class="picker-result-card">
          <div class="picker-result-media">
            <img src="${esc(picked.cover || 'img/catan.jpg')}" alt="${esc(picked.title)}">
          </div>
          <div class="picker-result-body">
            <h3>${esc(picked.title)}</h3>
            <p style="font-size: 0.9rem;">${esc(window.Core.getLocalizedDescription(picked))}</p>
            <div class="picker-result-actions">
              <button type="button" class="btn btn-outline btn-sm" id="gp-reroll-btn">🎲 ${window.t('picker.reroll')}</button>
              <a href="game.html?id=${picked.id}" class="btn btn-primary btn-sm">${window.t('picker.openGame')} →</a>
            </div>
          </div>
        </article>
      `;

      document.getElementById('gp-reroll-btn')?.addEventListener('click', spinEmbeddedPicker);
    }
  }

  function initEmbeddedPicker() {
    if (!document.getElementById('game-picker-form')) return;
    populateGamePickerSelects(allGames);
    syncGamePickerBoardFields();
    updateGamePickerCount();

    ['gp-category', 'gp-platform', 'gp-genre', 'gp-year', 'gp-players', 'gp-max-time', 'gp-min-age'].forEach((id) => {
      document.getElementById(id)?.addEventListener('change', () => {
        syncGamePickerBoardFields();
        updateGamePickerCount();
      });
      document.getElementById(id)?.addEventListener('input', updateGamePickerCount);
    });

    document.getElementById('gp-spin-btn')?.addEventListener('click', spinEmbeddedPicker);

    const resetFn = () => {
      document.getElementById('game-picker-form')?.reset();
      syncGamePickerBoardFields();
      updateGamePickerCount();
      const emptyBox = document.getElementById('gp-empty-box');
      if (emptyBox) emptyBox.hidden = true;
    };

    document.getElementById('gp-reset-btn')?.addEventListener('click', resetFn);
    document.getElementById('gp-empty-reset')?.addEventListener('click', resetFn);
  }

  document.addEventListener('DOMContentLoaded', async () => {
    if (!document.getElementById('game-detail-view')) return;

    registerGameTranslations();
    if (window.I18n) {
      window.I18n.applyTranslations();
    }

    allGames = await window.Core.loadGames();
    currentGame = findGameFromQuery(allGames);

    renderGameDetails(currentGame);
    initEmbeddedPicker();

    window.addEventListener('gr:langchange', () => {
      allGames = window.Core.getGamesSync();
      currentGame = findGameFromQuery(allGames);
      renderGameDetails(currentGame);
      populateGamePickerSelects(allGames);
      updateGamePickerCount();
    });
  });
})();
