(function () {
  const SPIN_DURATION_MS = 2000;

  let allGames = [];
  let isSpinning = false;
  let lastPickedGame = null;

  function registerPickerTranslations() {
    if (!window.I18n || !window.I18n.translations) return;

    const ukExtra = {
      'picker.playersPlaceholder': 'Напр. 4',
      'picker.maxTimePlaceholder': 'Напр. 45',
      'picker.minAge': 'Мінімальний вік',
      'picker.age.any': 'Будь-який',
      'picker.reroll': 'Обрати іншу',
      'picker.openGame': 'Відкрити сторінку гри',
      'picker.poolLabel': 'Підходить ігор'
    };

    const enExtra = {
      'picker.playersPlaceholder': 'e.g. 4',
      'picker.maxTimePlaceholder': 'e.g. 45',
      'picker.minAge': 'Minimum Age',
      'picker.age.any': 'Any',
      'picker.reroll': 'Pick Another',
      'picker.openGame': 'Open Game Page',
      'picker.poolLabel': 'Matching games'
    };

    Object.assign(window.I18n.translations.uk, ukExtra);
    Object.assign(window.I18n.translations.en, enExtra);
  }

  function getFilters() {
    const category = document.getElementById('picker-category')?.value || 'all';
    const platform = document.getElementById('picker-platform')?.value || 'all';
    const playersRaw = document.getElementById('picker-players')?.value;
    const maxTimeRaw = document.getElementById('picker-max-time')?.value;
    const minAgeRaw = document.getElementById('picker-min-age')?.value;

    const players = playersRaw !== '' && playersRaw !== undefined ? Number(playersRaw) : null;
    const maxTime = maxTimeRaw !== '' && maxTimeRaw !== undefined ? Number(maxTimeRaw) : null;
    const minAge = minAgeRaw !== '' && minAgeRaw !== undefined ? Number(minAgeRaw) : 0;

    return { category, platform, players, maxTime, minAge };
  }

  function syncBoardFilterVisibility() {
    const category = document.getElementById('picker-category')?.value || 'all';
    const showBoardFields = category === 'board';

    document.querySelectorAll('.board-only-field').forEach((el) => {
      el.hidden = !showBoardFields;
    });
  }

  function filterGames(games, filters) {
    return games.filter((game) => {
      if (filters.category !== 'all' && game.category !== filters.category) {
        return false;
      }

      if (filters.platform !== 'all') {
        const platforms = Array.isArray(game.platforms) ? game.platforms : [];
        if (!platforms.includes(filters.platform)) {
          return false;
        }
      }

      if (filters.category === 'board') {
        if (filters.players && Number.isFinite(filters.players)) {
          const pMin = Number(game.playersMin ?? 1);
          const pMax = Number(game.playersMax ?? 99);
          if (filters.players < pMin || filters.players > pMax) {
            return false;
          }
        }

        if (filters.maxTime && Number.isFinite(filters.maxTime)) {
          const tMax = Number(game.timeMax ?? game.timeMin ?? 999);
          if (tMax > filters.maxTime) {
            return false;
          }
        }

        if (filters.minAge && filters.minAge > 0) {
          const gameAgeMin = Number(game.ageMin ?? 0);
          if (gameAgeMin < filters.minAge) {
            return false;
          }
        }
      }

      return true;
    });
  }

  function updatePoolInfo() {
    const poolEl = document.getElementById('picker-pool-count');
    if (!poolEl) return;
    const matching = filterGames(allGames, getFilters());
    poolEl.textContent = `${window.t('picker.poolLabel')}: ${matching.length}`;
  }

  function recordHistoryForUser(game) {
    const user = window.Auth ? window.Auth.getCurrentUser() : null;
    if (!user || !game) return;

    const allHistory = window.Core.Storage.get(window.Core.KEYS.HISTORY, {});
    const userList = Array.isArray(allHistory[user.id]) ? allHistory[user.id] : [];

    userList.unshift({
      gameId: game.id,
      title: game.title,
      cover: game.cover || 'img/catan.jpg',
      category: game.category,
      pickedAt: new Date().toISOString()
    });

    // Keep latest 25 picks
    allHistory[user.id] = userList.slice(0, 25);
    window.Core.Storage.set(window.Core.KEYS.HISTORY, allHistory);
    renderHistory();
  }

  function renderHistory() {
    const listEl = document.getElementById('picker-history-list');
    if (!listEl) return;

    const user = window.Auth ? window.Auth.getCurrentUser() : null;
    if (!user) {
      listEl.innerHTML = `<p class="text-muted" data-i18n="game.comment.loginRequired">${window.t('game.comment.loginRequired')}</p>`;
      return;
    }

    const allHistory = window.Core.Storage.get(window.Core.KEYS.HISTORY, {});
    const userList = Array.isArray(allHistory[user.id]) ? allHistory[user.id] : [];

    if (!userList.length) {
      listEl.innerHTML = `<p class="text-muted" data-i18n="picker.historyEmpty">${window.t('picker.historyEmpty')}</p>`;
      return;
    }

    const esc = window.Core.escapeHtml;
    listEl.innerHTML = userList.slice(0, 8).map((item) => `
      <a href="game.html?id=${esc(item.gameId)}" class="picker-history-item">
        <img src="${esc(item.cover)}" alt="${esc(item.title)}" loading="lazy">
        <div class="picker-history-info">
          <div class="picker-history-title">${esc(item.title)}</div>
          <div class="picker-history-time">${esc(window.Core.formatDate(item.pickedAt))}</div>
        </div>
      </a>
    `).join('');
  }

  function renderResultCard(game) {
    const wrap = document.getElementById('picker-result-wrap');
    if (!wrap || !game) return;

    const esc = window.Core.escapeHtml;
    const desc = esc(window.Core.getLocalizedDescription(game));
    const isFav = window.CatalogUI ? window.CatalogUI.isGameFavorite(game.id) : false;

    const boardMeta = game.category === 'board'
      ? `
        ${game.players ? `<span class="badge badge-cyan">👥 ${esc(game.players)}</span>` : ''}
        ${game.timeMax ? `<span class="badge badge-primary">⏱ ${game.timeMin === game.timeMax ? game.timeMax : `${game.timeMin}-${game.timeMax}`} ${window.t('game.time')}</span>` : ''}
        ${game.ageMin ? `<span class="badge">${game.ageMin}+</span>` : ''}
      `
      : `
        ${game.ageRating ? `<span class="badge badge-cyan">${esc(game.ageRating)}</span>` : ''}
        ${game.year ? `<span class="badge">${esc(game.year)}</span>` : ''}
      `;

    const platformsText = Array.isArray(game.platforms) ? esc(game.platforms.join(', ')) : '';
    const genresHtml = (game.genres || []).map((g) => `<span class="badge">${esc(g)}</span>`).join('');

    wrap.innerHTML = `
      <article class="picker-result-card">
        <div class="picker-result-media">
          <img src="${esc(game.cover || 'img/catan.jpg')}" alt="${esc(game.title)}">
        </div>
        <div class="picker-result-body">
          <div style="display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap;">
            <h2 style="font-size: 1.45rem;">${esc(game.title)}</h2>
            <span class="badge badge-primary">${esc(game.category.toUpperCase())}</span>
          </div>

          <p style="font-size: 0.925rem;">${desc}</p>

          <div class="picker-result-meta">
            ${boardMeta}
            ${genresHtml}
          </div>

          ${platformsText ? `<div class="text-muted" style="font-size: 0.84rem;"><strong>${window.t('game.platforms')}:</strong> ${platformsText}</div>` : ''}

          <div class="picker-result-actions">
            <button type="button" class="btn ${isFav ? 'btn-secondary' : 'btn-outline'} btn-sm" id="result-fav-btn">
              ♥ ${isFav ? window.t('game.favorite.remove') : window.t('game.favorite.add')}
            </button>
            <button type="button" class="btn btn-outline btn-sm" id="result-reroll-btn">
              🎲 ${window.t('picker.reroll')}
            </button>
            <a href="game.html?id=${game.id}" class="btn btn-primary btn-sm">
              ${window.t('picker.openGame')} →
            </a>
          </div>
        </div>
      </article>
    `;

    wrap.hidden = false;

    const favBtn = document.getElementById('result-fav-btn');
    if (favBtn && window.CatalogUI) {
      favBtn.addEventListener('click', () => {
        const active = window.CatalogUI.toggleFavorite(game.id);
        favBtn.classList.toggle('btn-secondary', active);
        favBtn.classList.toggle('btn-outline', !active);
        favBtn.innerHTML = `♥ ${active ? window.t('game.favorite.remove') : window.t('game.favorite.add')}`;
      });
    }

    const rerollBtn = document.getElementById('result-reroll-btn');
    if (rerollBtn) {
      rerollBtn.addEventListener('click', () => {
        spinRoulette();
      });
    }
  }

  function spinRoulette() {
    if (isSpinning) return;

    const emptyBox = document.getElementById('picker-empty-box');
    const resultWrap = document.getElementById('picker-result-wrap');
    const spinBtn = document.getElementById('roulette-spin-btn');
    const frame = document.getElementById('roulette-frame');
    const reelImg = document.getElementById('roulette-reel-img');
    const reelLabel = document.getElementById('roulette-reel-label');

    const candidates = filterGames(allGames, getFilters());
    if (!candidates.length) {
      if (resultWrap) resultWrap.hidden = true;
      if (emptyBox) emptyBox.hidden = false;
      return;
    }

    if (emptyBox) emptyBox.hidden = true;
    isSpinning = true;
    if (spinBtn) {
      spinBtn.disabled = true;
      spinBtn.textContent = window.t('picker.spinning');
    }
    if (frame) {
      frame.classList.remove('is-landed');
      frame.classList.add('is-spinning');
    }

    // Choose winner beforehand so the reel decelerates smoothly onto it
    const winner = candidates[Math.floor(Math.random() * candidates.length)];
    const reelPool = candidates.length >= 3 ? candidates : allGames;
    const startTime = performance.now();
    let lastSwitchTime = 0;
    let reelIndex = Math.floor(Math.random() * reelPool.length);

    function step(now) {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / SPIN_DURATION_MS);

      // Ease-out interval: grows from ~65ms to ~340ms
      const interval = 65 + Math.pow(progress, 2.2) * 275;

      if (now - lastSwitchTime >= interval) {
        lastSwitchTime = now;
        if (progress < 0.92) {
          reelIndex = (reelIndex + 1) % reelPool.length;
          const previewGame = reelPool[reelIndex];
          if (reelImg) {
            reelImg.src = previewGame.cover || 'img/catan.jpg';
            reelImg.alt = previewGame.title;
          }
          if (reelLabel) {
            reelLabel.textContent = previewGame.title;
          }
        } else {
          if (reelImg) {
            reelImg.src = winner.cover || 'img/catan.jpg';
            reelImg.alt = winner.title;
          }
          if (reelLabel) {
            reelLabel.textContent = winner.title;
          }
        }
      }

      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        if (reelImg) {
          reelImg.src = winner.cover || 'img/catan.jpg';
          reelImg.alt = winner.title;
        }
        if (reelLabel) {
          reelLabel.textContent = winner.title;
        }
        if (frame) {
          frame.classList.remove('is-spinning');
          frame.classList.add('is-landed');
        }

        lastPickedGame = winner;
        renderResultCard(winner);
        recordHistoryForUser(winner);

        isSpinning = false;
        if (spinBtn) {
          spinBtn.disabled = false;
          spinBtn.textContent = window.t('picker.spin');
        }
      }
    }

    requestAnimationFrame(step);
  }

  function applyQueryParamsToFilters() {
    const params = new URLSearchParams(window.location.search);
    const category = params.get('category');
    const platform = params.get('platform');
    const maxTime = params.get('maxTime');
    const autospin = params.get('autospin');

    const catSelect = document.getElementById('picker-category');
    const platSelect = document.getElementById('picker-platform');
    const timeInput = document.getElementById('picker-max-time');

    if (category && catSelect && [...catSelect.options].some((o) => o.value === category)) {
      catSelect.value = category;
    }
    if (platform && platSelect && [...platSelect.options].some((o) => o.value === platform)) {
      platSelect.value = platform;
    }
    syncBoardFilterVisibility();

    if (maxTime && timeInput) {
      if (catSelect && catSelect.value === 'all') {
        catSelect.value = 'board';
        syncBoardFilterVisibility();
      }
      timeInput.value = maxTime;
    }

    updatePoolInfo();
    return autospin === '1';
  }

  function resetFilters() {
    const form = document.getElementById('picker-filters-form');
    if (form) form.reset();
    syncBoardFilterVisibility();
    updatePoolInfo();
    const emptyBox = document.getElementById('picker-empty-box');
    if (emptyBox) emptyBox.hidden = true;
  }

  document.addEventListener('DOMContentLoaded', async () => {
    registerPickerTranslations();
    if (window.I18n) {
      window.I18n.applyTranslations();
    }

    allGames = await window.Core.loadGames();
    if (!document.getElementById('roulette-spin-btn')) return;

    const shouldAutospin = applyQueryParamsToFilters();
    renderHistory();

    document.getElementById('picker-category')?.addEventListener('change', () => {
      syncBoardFilterVisibility();
      updatePoolInfo();
    });

    ['picker-platform', 'picker-players', 'picker-max-time', 'picker-min-age'].forEach((id) => {
      document.getElementById(id)?.addEventListener('input', updatePoolInfo);
      document.getElementById(id)?.addEventListener('change', updatePoolInfo);
    });

    document.getElementById('picker-reset-btn')?.addEventListener('click', resetFilters);
    document.getElementById('picker-empty-reset')?.addEventListener('click', resetFilters);
    document.getElementById('roulette-spin-btn')?.addEventListener('click', spinRoulette);

    window.addEventListener('gr:langchange', () => {
      updatePoolInfo();
      renderHistory();
      if (lastPickedGame && !document.getElementById('picker-result-wrap')?.hidden) {
        renderResultCard(lastPickedGame);
      }
    });

    if (shouldAutospin) {
      setTimeout(() => spinRoulette(), 150);
    }
  });

  window.Picker = {
    filterGames,
    spinRoulette,
    recordHistoryForUser
  };
})();
