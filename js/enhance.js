/* =============================================================================
   Khams — Interface upgrade layer (additive JS)
   -----------------------------------------------------------------------------
   Everything here only ADDS behaviour on top of js/main.js:
     • scroll progress bar
     • header scrolled state
     • back-to-top button
     • reveal-on-scroll with per-card stagger
     • button ripple feedback
     • hero pointer parallax + sparkle particles
     • cart button pulse when the count changes
     • Escape closes the mobile menu
   No existing script, markup or content is modified or removed.
   ========================================================================== */
(function () {
  'use strict';

  if (!document.body) return;

  const doc = document.documentElement;
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------ *
   * 1. Scroll progress bar + back-to-top button
   * ------------------------------------------------------------------ */
  const progress = document.createElement('div');
  progress.className = 'khams-progress';
  progress.setAttribute('aria-hidden', 'true');

  const toTop = document.createElement('button');
  toTop.className = 'khams-top';
  toTop.type = 'button';
  toTop.textContent = '↑';

  function updateTopLabel() {
    const en = doc.lang === 'en';
    toTop.setAttribute('aria-label', en ? 'Back to top' : 'العودة إلى الأعلى');
    toTop.setAttribute('title', en ? 'Back to top' : 'العودة إلى الأعلى');
  }
  updateTopLabel();
  document.addEventListener('khams-language-change', updateTopLabel);

  toTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  });

  document.body.appendChild(progress);
  document.body.appendChild(toTop);

  let ticking = false;
  function onScroll() {
    ticking = false;
    const y = window.scrollY || doc.scrollTop || 0;
    const max = doc.scrollHeight - window.innerHeight;
    progress.style.width = (max > 0 ? Math.min(100, Math.max(0, (y / max) * 100)) : 0) + '%';
    toTop.classList.toggle('show', y > 480);
    document.querySelectorAll('.site-header').forEach((header) => {
      header.classList.toggle('is-scrolled', y > 14);
    });
  }
  function requestScrollUpdate() {
    if (!ticking) { ticking = true; window.requestAnimationFrame(onScroll); }
  }
  window.addEventListener('scroll', requestScrollUpdate, { passive: true });
  window.addEventListener('resize', requestScrollUpdate, { passive: true });
  onScroll();

  /* ------------------------------------------------------------------ *
   * 2. Reveal-on-scroll (staggered) for static sections and cards
   * ------------------------------------------------------------------ */
  const REVEAL_SELECTORS = [
    '.section-heading',
    '.page-hero .container > *',
    '.category-card',
    '.feature-card',
    '.service-card',
    '.store-toolbar',
    '.store-category',
    '.promo',
    '.video-feature > *',
    '.video-card',
    '.academic-showcase > div',
    '.table-wrap',
    '.form-card',
    '.quote-panel',
    '.about-intro > *',
    '.about-category-card',
    '.contact-card',
    '.info-card',
    '.tool-mini',
    '.step-card',
    '.wheel-layout > *',
    '.footer-grid > div',
    '.audio-card'
  ];

  const revealNodes = Array.prototype.slice.call(
    document.querySelectorAll(REVEAL_SELECTORS.join(', '))
  ).filter((el) => !el.hasAttribute('data-khams-reveal'));

  const groups = new Map();
  revealNodes.forEach((el) => {
    const parent = el.parentElement;
    const index = groups.has(parent) ? groups.get(parent) : 0;
    groups.set(parent, index + 1);
    el.setAttribute('data-khams-reveal', '');
    el.style.setProperty('--reveal-delay', Math.min(index, 6) * 75 + 'ms');
  });

  function finishReveal(el) {
    el.classList.add('is-revealed');
    const delay = parseInt(el.style.getPropertyValue('--reveal-delay'), 10) || 0;
    // Drop the hidden-state rule once the animation is done so hover effects
    // (lift, tilt, glow) keep working on the very same element.
    window.setTimeout(() => { el.removeAttribute('data-khams-reveal'); }, delay + 950);
  }

  if (revealNodes.length) {
    doc.classList.add('khams-reveal');
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            finishReveal(entry.target);
            observer.unobserve(entry.target);
          }
        });
      }, { rootMargin: '0px 0px -6% 0px', threshold: 0.08 });

      revealNodes.forEach((el) => {
        const rect = el.getBoundingClientRect();
        const inView = rect.top < window.innerHeight * 0.94 && rect.bottom > 0;
        if (inView) {
          // Already visible on load: show it straight away, with no flash.
          el.setAttribute('data-khams-reveal', '');
          el.classList.add('is-revealed');
          window.setTimeout(() => { el.removeAttribute('data-khams-reveal'); }, 40);
        } else {
          observer.observe(el);
        }
      });
    } else {
      revealNodes.forEach((el) => { el.classList.add('is-revealed'); });
      window.setTimeout(() => {
        revealNodes.forEach((el) => el.removeAttribute('data-khams-reveal'));
      }, 50);
    }
  }

  /* ------------------------------------------------------------------ *
   * 3. Ripple feedback for pointer presses
   * ------------------------------------------------------------------ */
  if (!reduceMotion) {
    document.addEventListener('click', (event) => {
      const target = event.target.closest('.btn, .menu-toggle, .language-switcher');
      if (!target || target.disabled) return;
      const rect = target.getBoundingClientRect();
      const byKeyboard = event.detail === 0;
      const size = Math.max(rect.width, rect.height) * 2.4;
      const ripple = document.createElement('span');
      ripple.className = 'khams-ripple';
      ripple.style.width = size + 'px';
      ripple.style.height = size + 'px';
      ripple.style.left = (byKeyboard ? rect.width / 2 : event.clientX - rect.left) + 'px';
      ripple.style.top = (byKeyboard ? rect.height / 2 : event.clientY - rect.top) + 'px';
      target.appendChild(ripple);
      window.setTimeout(() => { ripple.remove(); }, 700);
    }, { passive: true });
  }

  /* ------------------------------------------------------------------ *
   * 4. Hero: pointer parallax + floating sparkle particles
   * ------------------------------------------------------------------ */
  const hero = document.querySelector('.hero');
  const heroVisual = document.querySelector('.hero-visual');
  const finePointer = window.matchMedia && window.matchMedia('(pointer: fine)').matches;

  if (hero && heroVisual && finePointer && !reduceMotion) {
    hero.addEventListener('pointermove', (event) => {
      const rect = hero.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      heroVisual.style.setProperty('--khams-px', (x * 22).toFixed(1) + 'px');
      heroVisual.style.setProperty('--khams-py', (y * 16).toFixed(1) + 'px');
    });
    hero.addEventListener('pointerleave', () => {
      heroVisual.style.setProperty('--khams-px', '0px');
      heroVisual.style.setProperty('--khams-py', '0px');
    });
  }

  if (heroVisual && !reduceMotion) {
    const palette = ['#F8B553', '#E9ACC8', '#BFD1F4', '#C9CE67', '#DAE097', '#D74A83'];
    for (let i = 0; i < 14; i += 1) {
      const spark = document.createElement('span');
      spark.className = 'khams-spark';
      spark.setAttribute('aria-hidden', 'true');
      const size = 4 + Math.round(Math.random() * 7);
      spark.style.width = size + 'px';
      spark.style.height = size + 'px';
      spark.style.left = (Math.random() * 96).toFixed(1) + '%';
      spark.style.background = palette[i % palette.length];
      spark.style.animationDuration = (7 + Math.random() * 7).toFixed(2) + 's';
      spark.style.animationDelay = (-Math.random() * 12).toFixed(2) + 's';
      heroVisual.appendChild(spark);
    }
  }

  /* ------------------------------------------------------------------ *
   * 5. Cart button pulse whenever the item count changes
   * ------------------------------------------------------------------ */
  const cartCount = document.querySelector('[data-cart-count]');
  const cartToggle = document.querySelector('[data-cart-toggle]');
  if (cartCount && cartToggle && 'MutationObserver' in window) {
    new MutationObserver(() => {
      cartToggle.classList.remove('khams-pulse');
      void cartToggle.offsetWidth; // restart the animation
      cartToggle.classList.add('khams-pulse');
    }).observe(cartCount, { childList: true, characterData: true, subtree: true });
  }

  /* ------------------------------------------------------------------ *
   * 6. Small keyboard niceties for the mobile menu
   * ------------------------------------------------------------------ */
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    const openMenu = document.querySelector('.nav-links.open');
    if (openMenu) {
      openMenu.classList.remove('open');
      const toggle = document.querySelector('.menu-toggle');
      if (toggle) toggle.setAttribute('aria-expanded', 'false');
    }
  });
})();
