(function () {
  const EXTRA_UK = {
    'filter.year': 'Рік виходу',
    'filter.year.all': 'Усі роки',
    'picker.playersPlaceholder': 'Наприклад: 2',
    'picker.maxTimePlaceholder': 'Наприклад: 60',
    'picker.minAge': 'Мінімальний вік (PEGI)',
    'picker.openGame': 'Відкрити гру'
  };

  const EXTRA_EN = {
    'filter.year': 'Release Year',
    'filter.year.all': 'All years',
    'picker.playersPlaceholder': 'For example: 2',
    'picker.maxTimePlaceholder': 'For example: 60',
    'picker.minAge': 'Minimum age (PEGI)',
    'picker.openGame': 'Open game'
  };

  function patchTranslations() {
    if (!window.I18n || !window.I18n.translations) return;
    window.I18n.translations.uk = Object.assign({}, window.I18n.translations.uk || {}, EXTRA_UK);
    window.I18n.translations.en = Object.assign({}, window.I18n.translations.en || {}, EXTRA_EN);
  }

  function translatePlaceholderElements() {
    const tFn = typeof window.t === 'function' ? window.t : null;
    if (!tFn) return;

    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      const key = el.getAttribute('data-i18n-placeholder');
      if (key) {
        el.setAttribute('placeholder', tFn(key));
      }
    });

    document.querySelectorAll('input[placeholder], textarea[placeholder]').forEach((el) => {
      const ph = el.getAttribute('placeholder');
      if (ph && (EXTRA_UK[ph] || EXTRA_EN[ph])) {
        el.setAttribute('placeholder', tFn(ph));
      }
    });
  }

  function translateRawKeyNodes() {
    const tFn = typeof window.t === 'function' ? window.t : null;
    if (!tFn) return;

    const allKeys = new Set([...Object.keys(EXTRA_UK), ...Object.keys(EXTRA_EN)]);
    const walker = document.createTreeWalker(document.body || document.documentElement, NodeFilter.SHOW_TEXT);
    const textNodes = [];
    let node;
    while ((node = walker.nextNode())) {
      const raw = node.nodeValue ? node.nodeValue.trim() : '';
      if (raw && allKeys.has(raw)) {
        textNodes.push(node);
      }
    }

    textNodes.forEach((tn) => {
      const key = tn.nodeValue.trim();
      const translated = tFn(key);
      if (translated && translated !== key) {
        tn.nodeValue = tn.nodeValue.replace(key, translated);
      }
    });
  }

  function runPickerI18nFix() {
    patchTranslations();
    if (window.I18n && typeof window.I18n.applyTranslations === 'function') {
      window.I18n.applyTranslations();
    }
    translatePlaceholderElements();
    translateRawKeyNodes();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      runPickerI18nFix();
      setTimeout(runPickerI18nFix, 60);
    });
  } else {
    runPickerI18nFix();
    setTimeout(runPickerI18nFix, 60);
  }

  window.addEventListener('gr:langchange', () => {
    runPickerI18nFix();
    setTimeout(runPickerI18nFix, 60);
  });

  const observer = new MutationObserver(() => {
    translatePlaceholderElements();
    translateRawKeyNodes();
  });

  document.addEventListener('DOMContentLoaded', () => {
    if (document.body) {
      observer.observe(document.body, { childList: true, subtree: true });
    }
  });
})();
