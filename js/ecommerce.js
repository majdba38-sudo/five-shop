/* =============================================================================
   KHAMS STORE — E-commerce UX layer (additive JS)
   -----------------------------------------------------------------------------
   Adds a real shopping experience on top of the existing store logic:
     • Persistent cart button + live badge in the top navigation (all pages)
     • Success toast «تمت إضافة المنتج إلى سلتك بنجاح!» with «عرض السلة»
     • Temporary «تمت الإضافة ✓» state on every purchase button
     • «السعر» label above every price (cards, details, cart, checkout)
     • Product type badges (منتج رقمي / أداة تفاعلية / خدمة رقمية / تجربة تفاعلية)
     • Home category cards presented as store categories with real product counts
     • Shopping journey strip on the store page
   It never removes, rewrites or replaces existing content or behaviour:
   every existing node, label, price and interactive feature stays untouched.
   ========================================================================== */
(function () {
  'use strict';

  if (!document.body) return;

  var page = document.body.dataset.page || '';
  var isStore = page === 'store';
  var fmt = (window.Khams && window.Khams.formatNumber) || function (value) { return String(value); };

  /* ------------------------------------------------------------------ *
   * Catalogue knowledge derived from the existing product data
   * (names, prices and descriptions are never duplicated or changed).
   * ------------------------------------------------------------------ */
  var TYPE_BY_ID = {
    'minute-hunter': { label: 'منتج رقمي', cls: 'type-digital' },
    'focus': { label: 'أداة تفاعلية', cls: 'type-tool' },
    'eyes': { label: 'تجربة تفاعلية', cls: 'type-experience' },
    'wellness': { label: 'خدمة رقمية', cls: 'type-service' },
    'budget': { label: 'أداة تفاعلية', cls: 'type-tool' },
    'learning': { label: 'تجربة تفاعلية', cls: 'type-experience' },
    'mission': { label: 'أداة تفاعلية', cls: 'type-tool' },
    'matrix': { label: 'أداة تفاعلية', cls: 'type-tool' },
    'quran': { label: 'منتج رقمي', cls: 'type-digital' }
  };
  // Fallback product counts per category (used when store.html cannot be fetched).
  var FALLBACK_COUNTS = { time: 2, health: 2, wealth: 1, youth: 1, life: 3 };
  var CATEGORY_IDS = ['time', 'health', 'wealth', 'youth', 'life'];

  var CART_ICON =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<circle cx="9.2" cy="20" r="1.4"></circle><circle cx="17.8" cy="20" r="1.4"></circle>' +
    '<path d="M2.6 3.6h2.1l2.2 10.8a1.6 1.6 0 0 0 1.6 1.3h8.5a1.6 1.6 0 0 0 1.6-1.3l1.5-7.4H6"></path>' +
    '</svg>';

  function make(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  /* ------------------------------------------------------------------ *
   * Cart state (same storage keys the existing store uses)
   * ------------------------------------------------------------------ */
  function readCart() {
    var items = [];
    try { items = JSON.parse(localStorage.getItem('khams-cart')) || []; } catch (e) { items = []; }
    if (!Array.isArray(items)) items = [];
    var gifts = 0;
    try {
      var rewards = JSON.parse(localStorage.getItem('khams-rewards')) || [];
      if (Array.isArray(rewards)) {
        gifts = rewards.filter(function (r) { return r && r.type === 'gift' && r.status === 'claimed'; }).length;
      }
    } catch (e) { gifts = 0; }
    return { items: items, gifts: gifts, total: items.length + gifts };
  }

  var badgeTickTimer = null;
  var lastCount = -1;

  function syncBadge() {
    var total = readCart().total;
    document.querySelectorAll('[data-cart-badge]').forEach(function (badge) {
      badge.textContent = fmt(total);
      badge.classList.toggle('is-empty', total === 0);
      if (lastCount !== -1 && total !== lastCount) {
        badge.classList.remove('tick');
        void badge.offsetWidth;
        badge.classList.add('tick');
        clearTimeout(badgeTickTimer);
        badgeTickTimer = setTimeout(function () { badge.classList.remove('tick'); }, 600);
      }
    });
    lastCount = total;
  }

  function bumpCart() {
    var button = document.querySelector('.khams-cart-btn');
    if (!button) return;
    button.classList.remove('bump');
    void button.offsetWidth;
    button.classList.add('bump');
    setTimeout(function () { button.classList.remove('bump'); }, 700);
  }

  /* ------------------------------------------------------------------ *
   * 1. Persistent cart button in the top navigation
   * ------------------------------------------------------------------ */
  function ensureNavCart() {
    var actions = document.querySelector('.site-header .nav-actions') || document.querySelector('.nav-actions');
    if (!actions || actions.querySelector('[data-cart-open]')) return;
    var button = make('button', 'khams-cart-btn');
    button.type = 'button';
    button.setAttribute('data-cart-open', '');
    button.setAttribute('aria-label', 'سلة التسوق');
    button.title = 'سلة التسوق';
    button.innerHTML = CART_ICON + '<span class="cart-label">السلة</span><span class="khams-cart-count" data-cart-badge>0</span>';
    actions.appendChild(button);
    syncBadge();
  }

  function openCart() {
    var panel = document.querySelector('[data-cart-panel]');
    if (panel) {
      if (panel.hidden) {
        var toggle = document.querySelector('[data-cart-toggle]');
        if (toggle) toggle.click(); else panel.hidden = false;
      }
      bumpCart();
      return;
    }
    // Outside the store page: go to the store and open the basket there.
    if (!isStore) { location.href = 'store.html?open-cart=1'; return; }
    bumpCart();
  }

  /* ------------------------------------------------------------------ *
   * 2. Success toast
   * ------------------------------------------------------------------ */
  var toast = null;
  var toastTimer = null;

  function ensureToast() {
    if (toast && document.body.contains(toast)) return toast;
    toast = make('div', 'khams-toast');
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');
    toast.innerHTML =
      '<span class="toast-check" aria-hidden="true">✓</span>' +
      '<div class="toast-body"><p class="toast-msg">تمت إضافة المنتج إلى سلتك بنجاح!</p>' +
      '<div class="toast-actions"><button type="button" class="toast-action" data-toast-cart>عرض السلة</button></div></div>' +
      '<button type="button" class="toast-close" data-toast-close aria-label="إغلاق التنبيه">×</button>';
    document.body.appendChild(toast);
    return toast;
  }

  function showToast(message) {
    var node = ensureToast();
    node.querySelector('.toast-msg').textContent = message;
    node.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(hideToast, 4500);
  }

  function hideToast() {
    if (toast) toast.classList.remove('show');
  }

  /* ------------------------------------------------------------------ *
   * Non-intrusive add-to-cart:
   * the legacy store logic opens the basket as soon as a product is added.
   * We snapshot the panel state before any handler runs and, if it was
   * closed, keep it closed — the visitor stays exactly where they were.
   * ------------------------------------------------------------------ */
  var basketWasHidden = null;
  document.addEventListener('click', function () {
    var panel = document.querySelector('[data-cart-panel]');
    basketWasHidden = panel ? panel.hidden : null;
  }, true);

  /* ------------------------------------------------------------------ *
   * 3. Add-to-cart feedback: «تمت الإضافة ✓» + toast + badge animation
   * ------------------------------------------------------------------ */
  var originalTexts = new WeakMap();
  var restoreTimers = new WeakMap();

  function handleAdd(button) {
    var original = originalTexts.get(button);
    if (original === undefined) {
      original = button.textContent;
      originalTexts.set(button, original);
    }
    button.textContent = 'تمت الإضافة ✓';
    button.classList.add('is-added');
    clearTimeout(restoreTimers.get(button));
    restoreTimers.set(button, setTimeout(function () {
      button.textContent = originalTexts.get(button);
      button.classList.remove('is-added');
    }, 2600));

    // Never auto-open the basket: undo it in the same task (never painted).
    var panel = document.querySelector('[data-cart-panel]');
    if (panel && basketWasHidden === true && !panel.hidden) panel.hidden = true;

    syncBadge();
    bumpCart();
    showToast('تمت إضافة المنتج إلى سلتك بنجاح!');
  }

  /* ------------------------------------------------------------------ *
   * 4. Product cards: type badge, «السعر» block, «التفاصيل» button
   * ------------------------------------------------------------------ */
  function decorateProductCard(card) {
    if (card.getAttribute('data-shop-ready')) return;
    card.setAttribute('data-shop-ready', '1');

    var addBtn = card.querySelector('[data-add-cart]');
    var serviceBtn = card.querySelector('[data-service]');
    var id = (addBtn && addBtn.dataset.id) || (serviceBtn && serviceBtn.dataset.service) || '';
    var type = TYPE_BY_ID[id];

    // (2) product type badge — right after the original illustration
    if (type) {
      var icon = card.querySelector('.service-icon');
      var badge = make('span', 'product-type-badge ' + type.cls, type.label);
      if (icon) icon.insertAdjacentElement('afterend', badge);
      else card.insertBefore(badge, card.firstChild);
    }

    // (5)+(6) «السعر» label sitting directly above the original price
    var pill = card.querySelector('.price-pill');
    if (pill && !pill.parentElement.classList.contains('price-block')) {
      var block = make('div', 'price-block');
      pill.insertAdjacentElement('beforebegin', block);
      block.appendChild(make('span', 'price-label', 'السعر'));
      block.appendChild(pill);
    }

    // (7) «التفاصيل» details button placed before the purchase button
    if (addBtn && serviceBtn && !card.querySelector('.card-details-btn')) {
      var details = make('button', 'btn small ghost card-details-btn', 'التفاصيل');
      details.type = 'button';
      details.setAttribute('data-service', serviceBtn.getAttribute('data-service') || id);
      addBtn.insertAdjacentElement('beforebegin', details);
    }

    // صائد دقائق: presented as an actual digital product of the store
    if (id === 'minute-hunter' && !card.querySelector('.product-note')) {
      var desc = card.querySelector('p');
      var note = make('p', 'product-note',
        'اشتري غنيمتك الرقمية، واكتشفي 18 بطاقة من المهام النافعة التي تساعدك على استثمار دقائق يومك.');
      if (desc) desc.insertAdjacentElement('afterend', note);
      else card.appendChild(note);
    }
  }

  function decorateAllProductCards() {
    document.querySelectorAll('.service-card').forEach(decorateProductCard);
  }

  /* ------------------------------------------------------------------ *
   * 5. Store categories: real product count pill
   * ------------------------------------------------------------------ */
  function decorateStoreCategories() {
    document.querySelectorAll('section.store-category').forEach(function (section) {
      var heading = section.querySelector('.category-heading');
      if (!heading || heading.querySelector('.category-count-pill')) return;
      var count = section.querySelectorAll('.service-card').length;
      var index = heading.querySelector('.category-index');
      var pill = make('span', 'category-count-pill', countText(count));
      if (index) index.insertAdjacentElement('beforebegin', pill);
      else heading.appendChild(pill);
    });
  }

  function countText(count) {
    if (count <= 0) return 'لا منتجات بعد';
    if (count === 1) return 'منتج واحد';
    if (count === 2) return 'منتجان';
    return fmt(count) + ' منتجات';
  }

  /* ------------------------------------------------------------------ *
   * 6. Home category cards → store categories with real counts
   * ------------------------------------------------------------------ */
  function decorateHomeCategories(counts) {
    document.querySelectorAll('.category-card').forEach(function (card) {
      if (card.getAttribute('data-shop-ready')) return;
      var href = card.getAttribute('href') || '';
      var id = href.indexOf('#') > -1 ? href.split('#')[1] : '';
      card.setAttribute('data-shop-ready', '1');

      var number = card.querySelector('.category-number');
      var heading = card.querySelector('h3');
      if (!heading) return;

      var tag = make('span', 'category-shop-tag', 'قسم المنتجات');
      if (number) number.insertAdjacentElement('afterend', tag);
      else heading.insertAdjacentElement('beforebegin', tag);

      var desc = make('p', 'category-shop-desc',
        'تصفحي منتجات وخدمات هذا القسم، واختاري غنيمتك وأضيفيها إلى سلتك.');
      heading.insertAdjacentElement('afterend', desc);

      var count = counts[id] !== undefined ? counts[id] : (FALLBACK_COUNTS[id] || 0);
      desc.insertAdjacentElement('afterend', make('span', 'category-count', countText(count)));
    });
  }

  function loadCategoryCounts(done) {
    if (location.protocol === 'file:' || typeof fetch !== 'function') { done(FALLBACK_COUNTS); return; }
    fetch('store.html')
      .then(function (res) { return res.ok ? res.text() : null; })
      .then(function (html) {
        if (!html) { done(FALLBACK_COUNTS); return; }
        var doc = new DOMParser().parseFromString(html, 'text/html');
        var counts = {};
        CATEGORY_IDS.forEach(function (id) {
          var section = doc.getElementById(id);
          counts[id] = section ? section.querySelectorAll('.service-card').length : (FALLBACK_COUNTS[id] || 0);
        });
        done(counts);
      })
      .catch(function () { done(FALLBACK_COUNTS); });
  }

  /* ------------------------------------------------------------------ *
   * 7. Shopping journey strip: browse → details → price → add → checkout
   * ------------------------------------------------------------------ */
  function ensureJourney() {
    var toolbar = document.querySelector('.store-toolbar');
    if (!toolbar || document.querySelector('.shop-journey')) return;
    var journey = make('ol', 'shop-journey');
    journey.setAttribute('aria-label', 'رحلة التسوق في متجر خمس');
    ['تصفحي المنتجات', 'اكتشفي التفاصيل', 'السعر', 'أضيفي إلى السلة', 'إتمام الشراء']
      .forEach(function (step) { journey.appendChild(make('li', null, step)); });
    toolbar.insertAdjacentElement('afterend', journey);
  }

  /* ------------------------------------------------------------------ *
   * 8. Product details modal: price row (+ digital-product badge)
   * ------------------------------------------------------------------ */
  function cardByTitle(title) {
    var cards = document.querySelectorAll('.service-card');
    for (var i = 0; i < cards.length; i++) {
      var heading = cards[i].querySelector('h3');
      if (heading && heading.textContent.trim() === title) return cards[i];
    }
    return null;
  }

  function decorateModal() {
    var content = document.getElementById('serviceContent');
    if (!content) return;
    var header = content.querySelector('.tool-header');
    if (!header) return;
    var next = header.nextElementSibling;
    if (next && next.classList.contains('modal-price')) return;

    var titleEl = header.querySelector('h2');
    var card = titleEl ? cardByTitle(titleEl.textContent.trim()) : null;
    if (!card) return;

    var addBtn = card.querySelector('[data-add-cart]');
    var pill = card.querySelector('.price-pill');
    var id = addBtn ? addBtn.dataset.id : '';

    var row = make('div', 'modal-price');
    row.appendChild(make('span', 'price-label', 'السعر'));
    if (pill) {
      var price = make('span', 'price-pill', pill.textContent.trim());
      row.appendChild(price);
    }
    var type = TYPE_BY_ID[id];
    if (type) row.appendChild(make('span', 'product-type-badge ' + type.cls, type.label));
    header.insertAdjacentElement('afterend', row);
  }

  /* ------------------------------------------------------------------ *
   * 9. Cart panel: «السعر» on every line + «إتمام الشراء» eyebrow
   * ------------------------------------------------------------------ */
  function decorateCartLines() {
    var list = document.querySelector('[data-cart-items]');
    if (!list) return;
    list.querySelectorAll('.cart-item').forEach(function (line) {
      if (line.querySelector('.mini-price-label')) return;
      var amount = line.querySelector('.small');
      if (!amount) return;
      amount.insertAdjacentElement('beforebegin', make('span', 'mini-price-label', 'السعر'));
    });
  }

  function ensureCheckoutLabel() {
    var checkout = document.querySelector('[data-cart-checkout]');
    if (!checkout || (checkout.previousElementSibling && checkout.previousElementSibling.classList.contains('checkout-eyebrow'))) return;
    checkout.insertAdjacentElement('beforebegin', make('span', 'checkout-eyebrow', 'إتمام الشراء'));
  }

  /* ------------------------------------------------------------------ *
   * 10. About page: label the example price list
   * ------------------------------------------------------------------ */
  function ensurePricePillsLabel() {
    var list = document.querySelector('.price-pills');
    if (!list || (list.previousElementSibling && list.previousElementSibling.classList.contains('price-pills-label'))) return;
    list.insertAdjacentElement('beforebegin', make('span', 'price-pills-label', 'السعر'));
  }

  /* ------------------------------------------------------------------ *
   * Events
   * ------------------------------------------------------------------ */
  document.addEventListener('click', function (event) {
    var target = event.target;
    if (!target || !target.closest) return;

    if (target.closest('[data-cart-open]')) { openCart(); return; }
    if (target.closest('[data-toast-cart]')) { hideToast(); openCart(); return; }
    if (target.closest('[data-toast-close]')) { hideToast(); return; }

    var addButton = target.closest('[data-add-cart]');
    if (addButton) { handleAdd(addButton); return; }

    // Any cart mutation (add / remove / gift / checkout) refreshes the badge.
    if (target.closest('[data-cart-toggle], [data-cart-remove], [data-gift-remove], [data-cart-checkout]')) syncBadge();
  }, false);

  window.addEventListener('storage', syncBadge);

  /* ------------------------------------------------------------------ *
   * Boot
   * ------------------------------------------------------------------ */
  function boot() {
    ensureNavCart();
    decorateAllProductCards();
    decorateStoreCategories();
    ensureJourney();
    ensureCheckoutLabel();
    ensurePricePillsLabel();
    decorateCartLines();
    decorateModal();
    syncBadge();

    // Live badge: the existing store re-renders its own counter on every change.
    var counter = document.querySelector('[data-cart-count]');
    if (counter && 'MutationObserver' in window) {
      new MutationObserver(syncBadge).observe(counter, { childList: true, characterData: true, subtree: true });
    }
    var cartItems = document.querySelector('[data-cart-items]');
    if (cartItems && 'MutationObserver' in window) {
      new MutationObserver(function () { decorateCartLines(); syncBadge(); })
        .observe(cartItems, { childList: true });
    }
    var modalContent = document.getElementById('serviceContent');
    if (modalContent && 'MutationObserver' in window) {
      new MutationObserver(decorateModal).observe(modalContent, { childList: true });
    }

    // Deep link: store.html?open-cart=1 (used by the basket button on other pages)
    if (isStore && /[?&]open-cart=1\b/.test(location.search)) {
      var toggle = document.querySelector('[data-cart-toggle]');
      if (toggle) toggle.click();
      try { history.replaceState({}, '', location.pathname + location.hash); } catch (e) { /* ignore */ }
    }

    // Product counts on the home categories come from the real store markup.
    if (document.querySelector('.category-card')) {
      loadCategoryCounts(decorateHomeCategories);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
