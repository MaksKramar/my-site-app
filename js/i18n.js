(function () {
  const STORAGE_KEY = 'gr_lang';
  const DEFAULT_LANG = 'uk';

  const translations = {
    uk: {
      // Nav & Footer
      'nav.home': 'Головна',
      'nav.catalog': 'Каталог',
      'nav.picker': 'Випадкова гра',
      'nav.profile': 'Кабінет',
      'nav.admin': 'Адмін-панель',
      'nav.login': 'Увійти',
      'nav.logout': 'Вийти',
      'nav.theme.light': 'Світла тема',
      'nav.theme.dark': 'Темна тема',
      'footer.tagline': 'Швидкий вибір гри під твій настрій, компанію та вільний час.',
      'footer.rights': '© 2026 GameRoulette. Усі права захищено.',

      // Home
      'home.hero.badge': 'Твій ігровий навігатор',
      'home.hero.title': 'Не знаєш, у що пограти? Крути рулетку ігор!',
      'home.hero.subtitle': 'Обирай серед настільних, ПК та мобільних хітів за настроєм, жанром або вільним часом — або довірся випадку.',
      'home.hero.ctaRandom': 'Випадкова гра',
      'home.hero.ctaCatalog': 'Переглянути каталог',
      'home.section.popular': 'Популярні ігри',
      'home.section.newest': 'Нові релізи',
      'home.section.topRated': 'Топ за оцінками користувачів',
      'home.section.seeAll': 'Увесь каталог',

      // Catalog & Filters
      'catalog.title': 'Каталог ігор',
      'catalog.subtitle': 'Шукай за назвою, фільтруй за платформою, жанром, роком або оцінкою.',
      'filter.search': 'Пошук гри за назвою...',
      'filter.category': 'Категорія',
      'filter.category.all': 'Усі категорії',
      'filter.category.board': 'Настільні',
      'filter.category.pc': 'ПК / Консолі',
      'filter.category.mobile': 'Мобільні',
      'filter.genre': 'Жанр',
      'filter.genre.all': 'Усі жанри',
      'filter.platform': 'Платформа',
      'filter.platform.all': 'Усі платформи',
      'filter.mode': 'Режим',
      'filter.mode.all': 'Будь-який режим',
      'filter.mode.singleplayer': 'Одиночна',
      'filter.mode.multiplayer': 'Мультиплеєр',
      'filter.mode.both': 'Одиночна + Мультиплеєр',
      'filter.yearFrom': 'Рік від',
      'filter.yearTo': 'Рік до',
      'filter.minRating': 'Мін. оцінка',
      'filter.rating.any': 'Будь-яка',
      'filter.sort': 'Сортування',
      'filter.sort.popular': 'За популярністю',
      'filter.sort.rating': 'За оцінкою',
      'filter.sort.newest': 'Спочатку новіші',
      'filter.sort.oldest': 'Спочатку старіші',
      'filter.sort.titleAsc': 'Назва (А–Я / A–Z)',
      'filter.reset': 'Скинути фільтри',
      'catalog.found': 'Знайдено ігор',
      'catalog.empty': 'За вибраними фільтрами ігор не знайдено.',

      // Game Card & Details
      'game.players': 'Гравців',
      'game.time': 'хв',
      'game.age': 'Вік',
      'game.year': 'Рік виходу',
      'game.platforms': 'Платформи',
      'game.genres': 'Жанри',
      'game.mode': 'Режим гри',
      'game.source': 'Джерело',
      'game.rating': 'Оцінка користувачів',
      'game.noRatings': 'Ще немає оцінок',
      'game.yourRating': 'Твоя оцінка',
      'game.favorite.add': 'В обрані',
      'game.favorite.remove': 'В обраних',
      'game.details': 'Детальніше',
      'game.comments': 'Коментарі',
      'game.comment.placeholder': 'Напиши свої враження про гру...',
      'game.comment.submit': 'Надіслати коментар',
      'game.comment.empty': 'Коментарів поки немає. Будь першим!',
      'game.comment.loginRequired': 'Увійди в акаунт, щоб оцінювати ігри та залишати коментарі.',
      'game.notFound': 'Гру не знайдено.',

      // Picker
      'picker.title': 'Випадковий вибір гри',
      'picker.subtitle': 'Налаштуй параметри або залиш усе відкритим і натисни кнопку рулетки.',
      'picker.mood': 'Настрій',
      'picker.mood.any': 'Будь-який настрій',
      'picker.mood.chill': 'Розслабитися / Затишок',
      'picker.mood.party': 'Для компанії / Вечірки',
      'picker.mood.action': 'Драйв та екшн',
      'picker.mood.think': 'Подумати / Стратегія',
      'picker.maxTime': 'Макс. час партії (хв)',
      'picker.playersCount': 'Кількість гравців',
      'picker.spin': 'Крутити рулетку!',
      'picker.spinning': 'Обираємо гру...',
      'picker.reroll': 'Ще раз',
      'picker.history': 'Нещодавно випали',
      'picker.historyEmpty': 'Історія рулетки поки порожня.',
      'picker.noMatch': 'Немає ігор під ці фільтри. Спробуй послабити умови.',

      // Auth
      'auth.tab.login': 'Вхід',
      'auth.tab.register': 'Реєстрація',
      'auth.tab.reset': 'Відновлення пароля',
      'auth.username': 'Ім’я користувача',
      'auth.email': 'Email',
      'auth.password': 'Пароль',
      'auth.passwordConfirm': 'Підтвердження пароля',
      'auth.newPassword': 'Новий пароль',
      'auth.loginBtn': 'Увійти',
      'auth.registerBtn': 'Створити акаунт',
      'auth.resetBtn': 'Оновити пароль',
      'auth.demoHint': 'Демо-адмін: admin@gameroulette.ua / admin123',

      // Profile
      'profile.title': 'Особистий кабінет',
      'profile.tab.favorites': 'Обрані ігри',
      'profile.tab.ratings': 'Мої оцінки',
      'profile.tab.comments': 'Мої коментарі',
      'profile.tab.history': 'Історія вибору',
      'profile.tab.settings': 'Налаштування',
      'profile.save': 'Зберегти зміни',
      'profile.emptyFavorites': 'Список обраних ігор порожній.',
      'profile.emptyRatings': 'Ти ще не оцінив жодної гри.',
      'profile.emptyComments': 'Ти ще не залишив жодного коментаря.',
      'profile.emptyHistory': 'Історія випадкового вибору порожня.',

      // Admin
      'admin.title': 'Адмін-панель',
      'admin.tab.games': 'Керування іграми',
      'admin.tab.comments': 'Модерація коментарів',
      'admin.tab.users': 'Користувачі',
      'admin.addGame': 'Додати гру',
      'admin.editGame': 'Редагувати гру',
      'admin.delete': 'Видалити',
      'admin.save': 'Зберегти',
      'admin.cancel': 'Скасувати',
      'admin.role': 'Роль',
      'admin.actions': 'Дії',

      // Toast & System Messages
      'msg.saved': 'Зміни успішно збережено!',
      'msg.deleted': 'Видалено.',
      'msg.favAdded': 'Додано в обрані!',
      'msg.favRemoved': 'Видалено з обраних.',
      'msg.rated': 'Оцінку збережено!',
      'msg.commentAdded': 'Коментар опубліковано!',
      'msg.loginSuccess': 'Вітаємо в GameRoulette!',
      'msg.registerSuccess': 'Акаунт створено! Ви увійшли в систему.',
      'msg.resetSuccess': 'Пароль успішно змінено.',
      'msg.logoutSuccess': 'Ви вийшли з акаунта.',
      'msg.invalidCredentials': 'Невірний email або пароль.',
      'msg.emailExists': 'Користувач із таким email вже існує.',
      'msg.userNotFound': 'Користувача з таким email не знайдено.',
      'msg.passwordMismatch': 'Паролі не співпадають.',
      'msg.fillRequired': 'Будь ласка, заповніть усі обов’язкові поля.',
      'msg.accessDenied': 'Доступ обмежено. Авторизуйтесь із відповідними правами.'
    },
    en: {
      // Nav & Footer
      'nav.home': 'Home',
      'nav.catalog': 'Catalog',
      'nav.picker': 'Random Game',
      'nav.profile': 'Profile',
      'nav.admin': 'Admin Panel',
      'nav.login': 'Sign In',
      'nav.logout': 'Log Out',
      'nav.theme.light': 'Light Theme',
      'nav.theme.dark': 'Dark Theme',
      'footer.tagline': 'Pick your next game fast based on mood, group size, and free time.',
      'footer.rights': '© 2026 GameRoulette. All rights reserved.',

      // Home
      'home.hero.badge': 'Your Game Navigator',
      'home.hero.title': 'Don’t know what to play? Spin the Game Roulette!',
      'home.hero.subtitle': 'Discover board, PC, and mobile hits filtered by mood, genre, or free time — or leave it to chance.',
      'home.hero.ctaRandom': 'Random Game',
      'home.hero.ctaCatalog': 'Browse Catalog',
      'home.section.popular': 'Popular Games',
      'home.section.newest': 'New Releases',
      'home.section.topRated': 'Top User Rated',
      'home.section.seeAll': 'Full Catalog',

      // Catalog & Filters
      'catalog.title': 'Game Catalog',
      'catalog.subtitle': 'Search by title and filter by platform, genre, release year, or user score.',
      'filter.search': 'Search games by title...',
      'filter.category': 'Category',
      'filter.category.all': 'All Categories',
      'filter.category.board': 'Board Games',
      'filter.category.pc': 'PC / Console',
      'filter.category.mobile': 'Mobile',
      'filter.genre': 'Genre',
      'filter.genre.all': 'All Genres',
      'filter.platform': 'Platform',
      'filter.platform.all': 'All Platforms',
      'filter.mode': 'Mode',
      'filter.mode.all': 'Any Mode',
      'filter.mode.singleplayer': 'Singleplayer',
      'filter.mode.multiplayer': 'Multiplayer',
      'filter.mode.both': 'Single + Multiplayer',
      'filter.yearFrom': 'Year from',
      'filter.yearTo': 'Year to',
      'filter.minRating': 'Min rating',
      'filter.rating.any': 'Any',
      'filter.sort': 'Sort by',
      'filter.sort.popular': 'Popularity',
      'filter.sort.rating': 'User Rating',
      'filter.sort.newest': 'Newest First',
      'filter.sort.oldest': 'Oldest First',
      'filter.sort.titleAsc': 'Title (A–Z)',
      'filter.reset': 'Reset Filters',
      'catalog.found': 'Games found',
      'catalog.empty': 'No games match your current filters.',

      // Game Card & Details
      'game.players': 'Players',
      'game.time': 'min',
      'game.age': 'Age',
      'game.year': 'Release Year',
      'game.platforms': 'Platforms',
      'game.genres': 'Genres',
      'game.mode': 'Game Mode',
      'game.source': 'Source',
      'game.rating': 'User Score',
      'game.noRatings': 'No ratings yet',
      'game.yourRating': 'Your Rating',
      'game.favorite.add': 'Add to Favorites',
      'game.favorite.remove': 'In Favorites',
      'game.details': 'Details',
      'game.comments': 'Comments',
      'game.comment.placeholder': 'Share your thoughts about this game...',
      'game.comment.submit': 'Post Comment',
      'game.comment.empty': 'No comments yet. Be the first!',
      'game.comment.loginRequired': 'Sign in to rate games and leave comments.',
      'game.notFound': 'Game not found.',

      // Picker
      'picker.title': 'Random Game Picker',
      'picker.subtitle': 'Adjust your preferences or leave them open and spin the roulette.',
      'picker.mood': 'Mood',
      'picker.mood.any': 'Any Mood',
      'picker.mood.chill': 'Chill / Cozy',
      'picker.mood.party': 'Party / Friends',
      'picker.mood.action': 'Fast Action & Thrills',
      'picker.mood.think': 'Strategy & Puzzles',
      'picker.maxTime': 'Max Playtime (min)',
      'picker.playersCount': 'Number of Players',
      'picker.spin': 'Spin Roulette!',
      'picker.spinning': 'Picking a game...',
      'picker.reroll': 'Spin Again',
      'picker.history': 'Recently Picked',
      'picker.historyEmpty': 'Your roulette history is empty.',
      'picker.noMatch': 'No games match these filters. Try relaxing your criteria.',

      // Auth
      'auth.tab.login': 'Sign In',
      'auth.tab.register': 'Register',
      'auth.tab.reset': 'Reset Password',
      'auth.username': 'Username',
      'auth.email': 'Email',
      'auth.password': 'Password',
      'auth.passwordConfirm': 'Confirm Password',
      'auth.newPassword': 'New Password',
      'auth.loginBtn': 'Sign In',
      'auth.registerBtn': 'Create Account',
      'auth.resetBtn': 'Update Password',
      'auth.demoHint': 'Demo Admin: admin@gameroulette.ua / admin123',

      // Profile
      'profile.title': 'My Profile',
      'profile.tab.favorites': 'Favorites',
      'profile.tab.ratings': 'My Ratings',
      'profile.tab.comments': 'My Comments',
      'profile.tab.history': 'Pick History',
      'profile.tab.settings': 'Account Settings',
      'profile.save': 'Save Changes',
      'profile.emptyFavorites': 'Your favorites list is empty.',
      'profile.emptyRatings': 'You haven’t rated any games yet.',
      'profile.emptyComments': 'You haven’t posted any comments yet.',
      'profile.emptyHistory': 'Your random pick history is empty.',

      // Admin
      'admin.title': 'Admin Panel',
      'admin.tab.games': 'Manage Games',
      'admin.tab.comments': 'Comment Moderation',
      'admin.tab.users': 'Users',
      'admin.addGame': 'Add Game',
      'admin.editGame': 'Edit Game',
      'admin.delete': 'Delete',
      'admin.save': 'Save',
      'admin.cancel': 'Cancel',
      'admin.role': 'Role',
      'admin.actions': 'Actions',

      // Toast & System Messages
      'msg.saved': 'Changes saved successfully!',
      'msg.deleted': 'Deleted.',
      'msg.favAdded': 'Added to favorites!',
      'msg.favRemoved': 'Removed from favorites.',
      'msg.rated': 'Rating saved!',
      'msg.commentAdded': 'Comment posted!',
      'msg.loginSuccess': 'Welcome to GameRoulette!',
      'msg.registerSuccess': 'Account created! You are now signed in.',
      'msg.resetSuccess': 'Password updated successfully.',
      'msg.logoutSuccess': 'You have been logged out.',
      'msg.invalidCredentials': 'Invalid email or password.',
      'msg.emailExists': 'An account with this email already exists.',
      'msg.userNotFound': 'No user found with this email.',
      'msg.passwordMismatch': 'Passwords do not match.',
      'msg.fillRequired': 'Please fill in all required fields.',
      'msg.accessDenied': 'Access denied. Please sign in with proper permissions.'
    }
  };

  function getLang() {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved === 'en' || saved === 'uk' ? saved : DEFAULT_LANG;
  }

  function setLang(lang) {
    const normalized = lang === 'en' ? 'en' : 'uk';
    localStorage.setItem(STORAGE_KEY, normalized);
    document.documentElement.lang = normalized;
    applyTranslations();
    window.dispatchEvent(new CustomEvent('gr:langchange', { detail: { lang: normalized } }));
    return normalized;
  }

  function toggleLang() {
    return setLang(getLang() === 'uk' ? 'en' : 'uk');
  }

  function t(key, fallback = '') {
    const lang = getLang();
    return (translations[lang] && translations[lang][key]) ||
           (translations[DEFAULT_LANG] && translations[DEFAULT_LANG][key]) ||
           fallback ||
           key;
  }

  function applyTranslations(root = document) {
    root.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (key) {
        el.textContent = t(key);
      }
    });

    root.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      const key = el.getAttribute('data-i18n-placeholder');
      if (key) {
        el.setAttribute('placeholder', t(key));
      }
    });

    root.querySelectorAll('[data-i18n-title]').forEach((el) => {
      const key = el.getAttribute('data-i18n-title');
      if (key) {
        el.setAttribute('title', t(key));
      }
    });

    const langBtn = document.getElementById('lang-toggle-btn');
    if (langBtn) {
      langBtn.textContent = getLang() === 'uk' ? 'UA' : 'EN';
    }
  }

  document.documentElement.lang = getLang();

  window.I18n = {
    getLang,
    setLang,
    toggleLang,
    t,
    applyTranslations,
    translations
  };
  window.t = t;
})();
