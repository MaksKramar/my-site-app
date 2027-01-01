(function () {
  const QUICK_MAX_MINUTES = 30;

  // Register extra home-page keys if I18n dictionary is loaded
  function registerHomeTranslations() {
    if (!window.I18n || !window.I18n.translations) return;
    const ukExtra = {
      'home.hero.ctaRandom': 'Обрати випадкову гру',
      'filter.category.all': 'Будь-яка',
      'filter.category.pc': 'PC',
      'home.categories.title': 'Категорії ігор',
      'home.cat.board.title': 'Настільні',
      'home.cat.board.desc': 'Стратегії, вечіркові та сімейні ігри для компанії',
      'home.cat.pc.title': 'PC',
      'home.cat.pc.desc': 'Масштабні RPG, шутери, інді-хіти та пісочниці',
      'home.cat.mobile.title': 'Мобільні',
      'home.cat.mobile.desc': 'Динамічні матчі, головоломки та пригоди у кишені',
      'home.section.popular': 'Популярне',
      'home.section.quick': 'Швидкі ігри (до 30 хв)',
      'home.section.tryQuick': 'Рулетка до 30 хв',
      'home.section.topRated': 'Найкраще оцінені'
    };
    const enExtra = {
      'home.hero.ctaRandom': 'Pick a Random Game',
      'filter.category.all': 'Any Category',
      'filter.category.pc': 'PC',
      'home.categories.title': 'Game Categories',
      'home.cat.board.title': 'Board Games',
      'home.cat.board.desc': 'Strategy, party, and family games for a group',
      'home.cat.pc.title': 'PC',
      'home.cat.pc.desc': 'Epic RPGs, shooters, indie hits, and sandboxes',
      'home.cat.mobile.title': 'Mobile',
      'home.cat.mobile.desc': 'Quick matches, puzzles, and adventures in your pocket',
      'home.section.popular': 'Popular',
      'home.section.quick': 'Quick Games (up to 30 min)',
      'home.section.tryQuick': '30-Min Roulette',
      'home.section.topRated': 'Top Rated'
    };

    Object.assign(window.I18n.translations.uk, ukExtra);
    Object.assign(window.I18n.translations.en, enExtra);
  }

  // Favorites helpers
  function getUserFavorites() {
    const user = window.Auth ? window.Auth.getCurrentUser() : null;
    if (!user) return [];
    const allFavs = window.Core.Storage.get(window.Core.KEYS.FAVORITES, {});
    return Array.isArray(allFavs[user.id]) ? allFavs[user.id] : [];
  }

  function isGameFavorite(gameId) {
    return getUserFavorites().includes(Number(gameId));
  }

  function toggleFavorite(gameId) {
    const user = window.Auth ? window.Auth.getCurrentUser() : null;
    if (!user) {
      window.Core.showToast(window.t('game.comment.loginRequired'), 'warning');
      return false;
    }
    const id = Number(gameId);
    const allFavs = window.Core.Storage.get(window.Core.KEYS.FAVORITES, {});
    const list = Array.isArray(allFavs[user.id]) ? allFavs[user.id] : [];
    const idx = list.indexOf(id);

    if (idx === -1) {
      list.push(id);
      window.Core.showToast(window.t('msg.favAdded'), 'success');
    } else {
      list.splice(idx, 1);
      window.Core.showToast(window.t('msg.favRemoved'), 'info');
    }

    allFavs[user.id] = list;
    window.Core.Storage.set(window.Core.KEYS.FAVORITES, allFavs);
    return idx === -1;
  }

  // Quick-game check: board games with timeMax <= 30 or fast casual/arcade/mobile sessions
  function isQuickGame(game) {
    if (typeof game.timeMax === 'number') {
      return game.timeMax <= QUICK_MAX_MINUTES;
    }
    if (typeof game.timeMin === 'number') {
      return game.timeMin <= QUICK_MAX_MINUTES;
    }
    if (game.category === 'mobile') {
      const quickGenres = ['Arcade', 'Runner', 'Casual', 'Puzzle', 'Card Game'];
      return Array.isArray(game.genres) && game.genres.some((g) => quickGenres.includes(g));
    }
    return false;
  }

  function getCategoryLabelKey(category) {
    if (category === 'board') return 'home.cat.board.title';
    if (category === 'mobile') return 'home.cat.mobile.title';
    return 'home.cat.pc.title';
  }

  function createGameCardHTML(game) {
    const esc = window.Core.escapeHtml;
    const desc = esc(window.Core.getLocalizedDescription(game));
    const ratingStats = window.Core.getGameRatingStats(game.id);
    const favActive = isGameFavorite(game.id);
    const genresHtml = (game.genres || [])
      .slice(0, 2)
      .map((g) => `<span class="badge">${esc(g)}</span>`)
      .join('');

    const timeBadge = game.timeMax
      ? `<span class="badge badge-dark">⏱ ${game.timeMin === game.timeMax ? game.timeMax : `${game.timeMin}-${game.timeMax}`} <span data-i18n="game.time">${window.t('game.time')}</span></span>`
      : '';

    const ratingHtml = ratingStats.count > 0
      ? `<span style="color: var(--star-color); font-weight: 600;">★ ${ratingStats.average} <span class="text-muted">(${ratingStats.count})</span></span>`
      : `<span class="text-muted" data-i18n="game.noRatings">${window.t('game.noRatings')}</span>`;

    return `
      <article class="game-card" data-game-id="${game.id}">
        <div class="game-card-media">
          <a href="game.html?id=${game.id}">
            <img
              src="${esc(game.cover || 'img/placeholder.jpg')}"
              alt="${esc(game.title)}"
              class="game-card-cover"
              loading="lazy"
            >
          </a>
          <div class="game-card-top-badges">
            <span class="badge badge-dark" data-i18n="${getCategoryLabelKey(game.category)}">${window.t(getCategoryLabelKey(game.category))}</span>
            ${timeBadge}
          </div>
          <button
            type="button"
            class="btn-icon game-card-fav ${favActive ? 'is-active' : ''}"
            data-fav-id="${game.id}"
            aria-label="Favorite"
          >♥</button>
        </div>

        <div class="game-card-body">
          <h3 class="game-card-title">
            <a href="game.html?id=${game.id}">${esc(game.title)}</a>
          </h3>
          <p class="game-card-desc">${desc}</p>
          <div class="game-card-tags">${genresHtml}</div>

          <div class="game-card-meta">
            <span>${game.year || ''}</span>
            ${ratingHtml}
          </div>
        </div>
      </article>
    `;
  }

  function renderCarousel(containerId, gamesList) {
    const el = document.getElementById(containerId);
    if (!el) return;
    el.innerHTML = gamesList.map(createGameCardHTML).join('');
  }

  function bindFavoriteButtons(root = document) {
    root.querySelectorAll('[data-fav-id]').forEach((btn) => {
      if (btn.dataset.bound === '1') return;
      btn.dataset.bound = '1';
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const gameId = Number(btn.getAttribute('data-fav-id'));
        const active = toggleFavorite(gameId);
        document.querySelectorAll(`[data-fav-id="${gameId}"]`).forEach((b) => {
          b.classList.toggle('is-active', active);
        });
      });
    });
  }

  function bindCarouselControls() {
    document.querySelectorAll('.carousel-prev, .carousel-next').forEach((btn) => {
      if (btn.dataset.bound === '1') return;
      btn.dataset.bound = '1';
      btn.addEventListener('click', () => {
        const targetId = btn.getAttribute('data-target');
        const track = document.getElementById(targetId);
        if (!track) return;
        const direction = btn.classList.contains('carousel-next') ? 1 : -1;
        track.scrollBy({ left: direction * 312, behavior: 'smooth' });
      });
    });
  }

  function bindHeroQuickPicker() {
    const form = document.getElementById('hero-quick-picker');
    if (!form) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const category = document.getElementById('hero-category-select')?.value || 'all';
      const platform = document.getElementById('hero-platform-select')?.value || 'all';

      const params = new URLSearchParams();
      if (category !== 'all') params.set('category', category);
      if (platform !== 'all') params.set('platform', platform);
      params.set('autospin', '1');

      window.location.href = `picker.html?${params.toString()}`;
    });
  }

  function renderHomePage(games) {
    // Update category counts
    const counts = {
      board: games.filter((g) => g.category === 'board').length,
      pc: games.filter((g) => g.category === 'pc').length,
      mobile: games.filter((g) => g.category === 'mobile').length
    };
    const countBoardEl = document.getElementById('count-board');
    const countPcEl = document.getElementById('count-pc');
    const countMobileEl = document.getElementById('count-mobile');
    if (countBoardEl) countBoardEl.textContent = counts.board;
    if (countPcEl) countPcEl.textContent = counts.pc;
    if (countMobileEl) countMobileEl.textContent = counts.mobile;

    // 1. Popular games carousel
    const popularGames = games.filter((g) => Boolean(g.popular));
    renderCarousel('carousel-popular', popularGames.length ? popularGames : games.slice(0, 10));

    // 2. Quick games (up to 30 min) carousel
    const quickGames = games.filter(isQuickGame);
    renderCarousel('carousel-quick', quickGames);

    // 3. Top rated carousel — hidden unless at least 1 user rating exists
    const topRatedSection = document.getElementById('section-top-rated');
    const ratedGames = games
      .map((game) => ({
        game,
        stats: window.Core.getGameRatingStats(game.id)
      }))
      .filter((item) => item.stats.count > 0)
      .sort((a, b) => b.stats.average - a.stats.average || b.stats.count - a.stats.count)
      .map((item) => item.game);

    if (topRatedSection) {
      if (ratedGames.length > 0) {
        topRatedSection.hidden = false;
        renderCarousel('carousel-top-rated', ratedGames);
      } else {
        topRatedSection.hidden = true;
      }
    }

    bindFavoriteButtons();
    if (window.I18n) {
      window.I18n.applyTranslations();
    }
  }

  document.addEventListener('DOMContentLoaded', async () => {
    registerHomeTranslations();
    if (window.I18n) {
      window.I18n.applyTranslations();
    }

    const games = await window.Core.loadGames();
    if (document.getElementById('carousel-popular')) {
      renderHomePage(games);
      bindCarouselControls();
      bindHeroQuickPicker();

      window.addEventListener('gr:langchange', () => {
        renderHomePage(window.Core.getGamesSync());
      });
    }
  });

// --- Catalog Page Logic (Search, Filters, Sorting, Pagination: 12 per page) ---
  const PAGE_SIZE = 12;
  let catalogAllGames = [];
  let catalogCurrentPage = 1;

  function registerCatalogTranslations() {
    if (!window.I18n || !window.I18n.translations) return;
    const ukCatalog = {
      'filter.searchLabel': 'Пошук за назвою',
      'filter.year': 'Рік',
      'filter.year.all': 'Усі роки',
      'filter.sort.titleDesc': 'Назва (Я–А / Z–A)',
      'filter.sort.ratingAsc': 'Рейтинг (за зростанням)',
      'picker.playersCount': 'Кількість гравців',
      'picker.playersPlaceholder': 'Напр. 4',
      'picker.maxTime': 'Макс. час гри (хв)',
      'picker.maxTimePlaceholder': 'Напр. 45',
      'picker.minAge': 'Мінімальний вік',
      'picker.age.any': 'Будь-який',
      'pagination.prev': 'Попередня',
      'pagination.next': 'Наступна'
    };
    const enCatalog = {
      'filter.searchLabel': 'Search by Title',
      'filter.year': 'Year',
      'filter.year.all': 'All Years',
      'filter.sort.titleDesc': 'Title (Z–A)',
      'filter.sort.ratingAsc': 'Rating (Low to High)',
      'picker.playersCount': 'Players Count',
      'picker.playersPlaceholder': 'e.g. 4',
      'picker.maxTime': 'Max Playtime (min)',
      'picker.maxTimePlaceholder': 'e.g. 45',
      'picker.minAge': 'Minimum Age',
      'picker.age.any': 'Any',
      'pagination.prev': 'Previous',
      'pagination.next': 'Next'
    };
    Object.assign(window.I18n.translations.uk, ukCatalog);
    Object.assign(window.I18n.translations.en, enCatalog);
  }

  function populateDynamicFilterOptions(games) {
    const platformSelect = document.getElementById('catalog-platform');
    const genreSelect = document.getElementById('catalog-genre');
    const yearSelect = document.getElementById('catalog-year');

    if (platformSelect) {
      const prev = platformSelect.value;
      const platforms = Array.from(
        new Set(games.flatMap((g) => (Array.isArray(g.platforms) ? g.platforms : [])))
      ).sort((a, b) => String(a).localeCompare(String(b)));

      platformSelect.innerHTML =
        `<option value="all" data-i18n="filter.platform.all">${window.t('filter.platform.all')}</option>` +
        platforms.map((p) => `<option value="${window.Core.escapeHtml(p)}">${window.Core.escapeHtml(p)}</option>`).join('');
      if (prev && [...platformSelect.options].some((o) => o.value === prev)) {
        platformSelect.value = prev;
      }
    }

    if (genreSelect) {
      const prev = genreSelect.value;
      const genres = Array.from(
        new Set(games.flatMap((g) => (Array.isArray(g.genres) ? g.genres : [])))
      ).sort((a, b) => String(a).localeCompare(String(b)));

      genreSelect.innerHTML =
        `<option value="all" data-i18n="filter.genre.all">${window.t('filter.genre.all')}</option>` +
        genres.map((gen) => `<option value="${window.Core.escapeHtml(gen)}">${window.Core.escapeHtml(gen)}</option>`).join('');
      if (prev && [...genreSelect.options].some((o) => o.value === prev)) {
        genreSelect.value = prev;
      }
    }

    if (yearSelect) {
      const prev = yearSelect.value;
      const years = Array.from(
        new Set(games.map((g) => Number(g.year)).filter((y) => Number.isFinite(y) && y > 0))
      ).sort((a, b) => b - a);

      yearSelect.innerHTML =
        `<option value="all" data-i18n="filter.year.all">${window.t('filter.year.all')}</option>` +
        years.map((y) => `<option value="${y}">${y}</option>`).join('');
      if (prev && [...yearSelect.options].some((o) => o.value === prev)) {
        yearSelect.value = prev;
      }
    }
  }

  function syncCatalogBoardFilters() {
    const category = document.getElementById('catalog-category')?.value || 'all';
    const boardBox = document.getElementById('catalog-board-filters');
    if (boardBox) {
      boardBox.hidden = category !== 'board';
    }
  }

  function getCatalogFilters() {
    const query = (document.getElementById('catalog-search')?.value || '').trim().toLowerCase();
    const category = document.getElementById('catalog-category')?.value || 'all';
    const platform = document.getElementById('catalog-platform')?.value || 'all';
    const genre = document.getElementById('catalog-genre')?.value || 'all';
    const yearRaw = document.getElementById('catalog-year')?.value || 'all';
    const sort = document.getElementById('catalog-sort')?.value || 'titleAsc';

    const playersRaw = document.getElementById('catalog-players')?.value;
    const maxTimeRaw = document.getElementById('catalog-max-time')?.value;
    const minAgeRaw = document.getElementById('catalog-min-age')?.value;

    return {
      query,
      category,
      platform,
      genre,
      year: yearRaw === 'all' ? null : Number(yearRaw),
      sort,
      players: playersRaw !== '' && playersRaw !== undefined ? Number(playersRaw) : null,
      maxTime: maxTimeRaw !== '' && maxTimeRaw !== undefined ? Number(maxTimeRaw) : null,
      minAge: minAgeRaw !== '' && minAgeRaw !== undefined ? Number(minAgeRaw) : 0
    };
  }

  function applyCatalogFilterAndSort(games, filters) {
    const filtered = games.filter((game) => {
      if (filters.query) {
        const titleMatch = String(game.title || '').toLowerCase().includes(filters.query);
        const descMatch = String(window.Core.getLocalizedDescription(game) || '')
          .toLowerCase()
          .includes(filters.query);
        if (!titleMatch && !descMatch) return false;
      }

      if (filters.category !== 'all' && game.category !== filters.category) {
        return false;
      }

      if (filters.platform !== 'all') {
        const platforms = Array.isArray(game.platforms) ? game.platforms : [];
        if (!platforms.includes(filters.platform)) return false;
      }

      if (filters.genre !== 'all') {
        const genres = Array.isArray(game.genres) ? game.genres : [];
        if (!genres.includes(filters.genre)) return false;
      }

      if (filters.year !== null && Number(game.year) !== filters.year) {
        return false;
      }

      // Players / playtime / min-age apply exclusively to board games
      if (game.category === 'board') {
        if (filters.players && Number.isFinite(filters.players)) {
          const pMin = Number(game.playersMin ?? 1);
          const pMax = Number(game.playersMax ?? 99);
          if (filters.players < pMin || filters.players > pMax) return false;
        }

        if (filters.maxTime && Number.isFinite(filters.maxTime)) {
          const tMax = Number(game.timeMax ?? game.timeMin ?? 999);
          if (tMax > filters.maxTime) return false;
        }

        if (filters.minAge && filters.minAge > 0) {
          const ageMin = Number(game.ageMin ?? 0);
          if (ageMin < filters.minAge) return false;
        }
      }

      return true;
    });

    const lang = window.I18n ? window.I18n.getLang() : 'uk';
    const locale = lang === 'en' ? 'en' : 'uk';

    filtered.sort((a, b) => {
      switch (filters.sort) {
        case 'titleDesc':
          return String(b.title || '').localeCompare(String(a.title || ''), locale, { sensitivity: 'base' });
        case 'yearDesc':
          return (Number(b.year) || 0) - (Number(a.year) || 0);
        case 'yearAsc':
          return (Number(a.year) || 0) - (Number(b.year) || 0);
        case 'ratingDesc': {
          const ra = window.Core.getGameRatingStats(a.id).average;
          const rb = window.Core.getGameRatingStats(b.id).average;
          if (rb !== ra) return rb - ra;
          return String(a.title || '').localeCompare(String(b.title || ''), locale);
        }
        case 'ratingAsc': {
          const ra = window.Core.getGameRatingStats(a.id).average;
          const rb = window.Core.getGameRatingStats(b.id).average;
          if (ra !== rb) return ra - rb;
          return String(a.title || '').localeCompare(String(b.title || ''), locale);
        }
        case 'titleAsc':
        default:
          return String(a.title || '').localeCompare(String(b.title || ''), locale, { sensitivity: 'base' });
      }
    });

    return filtered;
  }

  function createCatalogGridCardHTML(game) {
    const esc = window.Core.escapeHtml;
    const ratingStats = window.Core.getGameRatingStats(game.id);
    const favActive = isGameFavorite(game.id);
    const platformsText = Array.isArray(game.platforms) && game.platforms.length
      ? esc(game.platforms.join(', '))
      : '—';

    const ratingHtml = ratingStats.count > 0
      ? `<span style="color: var(--star-color); font-weight: 600;">★ ${ratingStats.average}</span>`
      : `<span class="text-muted" data-i18n="game.noRatings">${window.t('game.noRatings')}</span>`;

    return `
      <article class="game-card" data-game-id="${game.id}">
        <div class="game-card-media">
          <a href="game.html?id=${game.id}">
            <img
              src="${esc(game.cover || 'img/placeholder.jpg')}"
              alt="${esc(game.title)}"
              class="game-card-cover"
              loading="lazy"
            >
          </a>
          <div class="game-card-top-badges">
            <span class="badge badge-dark" data-i18n="${getCategoryLabelKey(game.category)}">${window.t(getCategoryLabelKey(game.category))}</span>
          </div>
          <button
            type="button"
            class="btn-icon game-card-fav ${favActive ? 'is-active' : ''}"
            data-fav-id="${game.id}"
            aria-label="Favorite"
          >♥</button>
        </div>

        <div class="game-card-body">
          <h3 class="game-card-title">
            <a href="game.html?id=${game.id}">${esc(game.title)}</a>
          </h3>
          <div class="catalog-card-platforms" title="${platformsText}">
            ${platformsText}
          </div>
          <div class="game-card-meta">
            <span>${game.year || ''}</span>
            ${ratingHtml}
          </div>
        </div>
      </article>
    `;
  }

  function renderPagination(totalPages) {
    const nav = document.getElementById('catalog-pagination');
    if (!nav) return;

    if (totalPages <= 1) {
      nav.innerHTML = '';
      return;
    }

    let html = `
      <button type="button" class="pagination-btn" data-page="${catalogCurrentPage - 1}" ${catalogCurrentPage <= 1 ? 'disabled' : ''}>
        ← ${window.t('pagination.prev')}
      </button>
    `;

    for (let p = 1; p <= totalPages; p++) {
      html += `
        <button type="button" class="pagination-btn ${p === catalogCurrentPage ? 'is-active' : ''}" data-page="${p}">
          ${p}
        </button>
      `;
    }

    html += `
      <button type="button" class="pagination-btn" data-page="${catalogCurrentPage + 1}" ${catalogCurrentPage >= totalPages ? 'disabled' : ''}>
        ${window.t('pagination.next')} →
      </button>
    `;

    nav.innerHTML = html;

    nav.querySelectorAll('.pagination-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetPage = Number(btn.getAttribute('data-page'));
        if (targetPage >= 1 && targetPage <= totalPages && targetPage !== catalogCurrentPage) {
          catalogCurrentPage = targetPage;
          renderCatalogPage();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      });
    });
  }

  function renderCatalogPage() {
    const grid = document.getElementById('catalog-grid');
    const emptyBox = document.getElementById('catalog-empty-box');
    const totalEl = document.getElementById('catalog-total-count');
    if (!grid) return;

    syncCatalogBoardFilters();

    const filters = getCatalogFilters();
    const filteredGames = applyCatalogFilterAndSort(catalogAllGames, filters);
    const totalCount = filteredGames.length;
    const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

    if (catalogCurrentPage > totalPages) {
      catalogCurrentPage = totalPages;
    }

    if (totalEl) totalEl.textContent = String(totalCount);

    if (totalCount === 0) {
      grid.innerHTML = '';
      if (emptyBox) emptyBox.hidden = false;
      renderPagination(0);
      return;
    }

    if (emptyBox) emptyBox.hidden = true;

    const startIdx = (catalogCurrentPage - 1) * PAGE_SIZE;
    const pageItems = filteredGames.slice(startIdx, startIdx + PAGE_SIZE);

    grid.innerHTML = pageItems.map(createCatalogGridCardHTML).join('');
    bindFavoriteButtons(grid);
    renderPagination(totalPages);

    if (window.I18n) {
      window.I18n.applyTranslations(grid);
    }
  }

  function resetCatalogFilters() {
    const form = document.getElementById('catalog-filters-form');
    if (form) form.reset();
    catalogCurrentPage = 1;
    renderCatalogPage();
  }

  function initCatalogFromQuery() {
    const params = new URLSearchParams(window.location.search);
    const category = params.get('category');
    const sort = params.get('sort');

    const catSelect = document.getElementById('catalog-category');
    const sortSelect = document.getElementById('catalog-sort');

    if (category && catSelect && [...catSelect.options].some((o) => o.value === category)) {
      catSelect.value = category;
    }

    if (sort && sortSelect) {
      if (sort === 'popular' || sort === 'rating') {
        sortSelect.value = 'ratingDesc';
      } else if ([...sortSelect.options].some((o) => o.value === sort)) {
        sortSelect.value = sort;
      }
    }
  }

  document.addEventListener('DOMContentLoaded', async () => {
    if (!document.getElementById('catalog-grid')) return;

    registerCatalogTranslations();
    catalogAllGames = await window.Core.loadGames();
    populateDynamicFilterOptions(catalogAllGames);
    initCatalogFromQuery();

    if (window.I18n) {
      window.I18n.applyTranslations();
    }

    renderCatalogPage();

    const filterIds = [
      'catalog-search',
      'catalog-category',
      'catalog-platform',
      'catalog-genre',
      'catalog-year',
      'catalog-sort',
      'catalog-players',
      'catalog-max-time',
      'catalog-min-age'
    ];

    filterIds.forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('input', () => {
        catalogCurrentPage = 1;
        renderCatalogPage();
      });
      el.addEventListener('change', () => {
        catalogCurrentPage = 1;
        renderCatalogPage();
      });
    });

    document.getElementById('catalog-reset-btn')?.addEventListener('click', resetCatalogFilters);
    document.getElementById('catalog-empty-reset')?.addEventListener('click', resetCatalogFilters);

    window.addEventListener('gr:langchange', () => {
      populateDynamicFilterOptions(catalogAllGames);
      renderCatalogPage();
    });
  });

  window.CatalogUI = {
    createGameCardHTML,
    toggleFavorite,
    isGameFavorite,
    isQuickGame,
    renderHomePage
  };
})();
