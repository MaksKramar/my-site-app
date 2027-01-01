(function () {
  const CARD_SELECTORS = [
    '.game-card',
    '.category-tile',
    '.picker-history-item',
    '.game-comment-card',
    '.profile-list-row',
    '.admin-kpi-card'
  ].join(',');

  let observer = null;

  function markVisible(el) {
    el.classList.add('is-visible');
    if (observer) {
      observer.unobserve(el);
    }
  }

  function isInViewport(el) {
    const rect = el.getBoundingClientRect();
    const vh = window.innerHeight || document.documentElement.clientHeight || 800;
    return rect.top < vh * 0.96 && rect.bottom > 0;
  }

  function ensureObserver() {
    if (observer) return observer;
    if (!('IntersectionObserver' in window)) return null;

    observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            markVisible(entry.target);
          }
        });
      },
      {
        root: null,
        rootMargin: '0px 0px -24px 0px',
        threshold: 0.08
      }
    );

    return observer;
  }

  function registerCards(root = document) {
    if (!root || !root.querySelectorAll) return;
    const cards = root.querySelectorAll(CARD_SELECTORS);
    const obs = ensureObserver();

    cards.forEach((card, index) => {
      if (card.hasAttribute('data-scroll-fade')) {
        if (!card.classList.contains('is-visible') && isInViewport(card)) {
          markVisible(card);
        }
        return;
      }

      card.setAttribute('data-scroll-fade', '');
      const staggerDelay = Math.min(index % 6, 5) * 45;
      card.style.transitionDelay = `${staggerDelay}ms`;

      if (isInViewport(card) || !obs) {
        requestAnimationFrame(() => markVisible(card));
      } else {
        obs.observe(card);
      }
    });
  }

  function watchMutations() {
    if (!('MutationObserver' in window) || !document.body) return;
    const mo = new MutationObserver((mutations) => {
      for (const m of mutations) {
        for (const node of m.addedNodes) {
          if (node.nodeType === 1) {
            if (node.matches && node.matches(CARD_SELECTORS)) {
              registerCards(node.parentElement || document);
            } else if (node.querySelectorAll) {
              registerCards(node);
            }
          }
        }
      }
    });

    mo.observe(document.body, { childList: true, subtree: true });
  }

  function init() {
    registerCards(document);
    watchMutations();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  window.ScrollFade = {
    refresh: () => registerCards(document)
  };
})();
