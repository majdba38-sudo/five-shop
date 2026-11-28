(function () {
  'use strict';

  /* ---------- Campaign layout ---------- */
  // Eight equal segments, 45 degrees each, numbered clockwise from the pointer at the top.
  const SEGMENT_COUNT = 8;
  const SEG_ANGLE = 360 / SEGMENT_COUNT;
  const SEGMENTS = [
    { prize: 'discount', fill: '#D74A83', text: '#FFFDF6' },
    { prize: 'gift', fill: '#F8B553', text: '#6D3A52' },
    { prize: 'retry', fill: '#BFD1F4', text: '#6D3A52' },
    { prize: 'choose', fill: '#DAE097', text: '#6D3A52' },
    { prize: 'gift', fill: '#E9ACC8', text: '#6D3A52' },
    { prize: 'discount', fill: '#6D3A52', text: '#FAF5DF' },
    { prize: 'choose', fill: '#C9CE67', text: '#6D3A52' },
    { prize: 'retry', fill: '#9AB8ED', text: '#6D3A52' }
  ];
  const LABELS = {
    ar: { discount: ['كود', 'خصم'], gift: ['هدية', 'مجانية'], retry: ['حاولي', 'مرة أخرى'], choose: ['خيريها', 'بغيرها'] },
    en: { discount: ['Discount', 'code'], gift: ['Free', 'gift'], retry: ['Try', 'again'], choose: ['Choose', 'again'] }
  };
  const HEADINGS = {
    idle: ['غنيمتك تنتظرك!', 'Your prize is waiting!'],
    discount: ['يا سلام! فزتِ بكود خصم!', 'Wow! You won a discount code!'],
    gift: ['مبروك! لكِ هدية مجانية من خمس!', 'Congratulations! You won a free gift from Khams!'],
    retry: ['يبدو أن الغنيمة تختبئ! حاولي مرة أخرى.', 'The prize is hiding! Try again.'],
    choose: ['هذه المرة اختاري غنيمتك بنفسك!', 'This time, choose your prize yourself!']
  };
  const INTRO = {
    ar: 'لأن زيارتك لخمس تستحق مفاجأة، جربي حظك ولفّي عجلة الغنائم، فقد تكون هديتك أقرب مما تتوقعين!',
    en: 'Your visit to Khams deserves a surprise. Try your luck and spin the prize wheel; your gift may be closer than you expect!'
  };

  /* ---------- Storage helpers (same "khams-" prefix as the rest of the site) ---------- */
  const STATE_KEY = 'khams-prize-state';
  const REWARDS_KEY = 'khams-rewards';
  const ORDERS_KEY = 'khams-orders';
  const AUTO_FLAG = 'khams-prize-auto-shown';
  const SESSION_KEY = 'khams-session-id';

  function read(key, fallback) {
    try {
      const value = JSON.parse(localStorage.getItem(key));
      return value === null || value === undefined ? fallback : value;
    } catch (_) {
      return fallback;
    }
  }
  function write(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }
  function uid() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 9);
  }

  /* ---------- Small helpers ---------- */
  const cfg = () => window.KhamsPrizeConfig || {};
  const isEn = () => document.documentElement.lang === 'en';
  const t = (ar, en) => (isEn() ? en : ar);
  const pick = (key) => HEADINGS[key][isEn() ? 1 : 0];
  const mod = (x, m) => ((x % m) + m) % m;
  const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[c]));
  const prefersReducedMotion = () => Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  // Unbiased random index from the Web Crypto API, so every segment is equally likely.
  function randomInt(max) {
    if (window.crypto && window.crypto.getRandomValues) {
      const limit = Math.floor(4294967296 / max) * max;
      const buffer = new Uint32Array(1);
      let value;
      do {
        window.crypto.getRandomValues(buffer);
        value = buffer[0];
      } while (value >= limit);
      return value % max;
    }
    return Math.floor(Math.random() * max);
  }

  // Pointer sits at the top (0 degrees). A wheel-frame angle `a` is under the pointer when (a + rotation) % 360 = 0.
  function segmentAt(rotationDeg) {
    return Math.floor(mod(-rotationDeg, 360) / SEG_ANGLE) % SEGMENT_COUNT;
  }

  function polar(c, r, deg) {
    const rad = (deg * Math.PI) / 180;
    return { x: c + r * Math.sin(rad), y: c - r * Math.cos(rad) };
  }

  /* ---------- Display period and visitor state ---------- */
  function currentPeriod() {
    const frequency = cfg().displayFrequency;
    if (frequency === 'session') {
      let id = null;
      try {
        id = sessionStorage.getItem(SESSION_KEY);
        if (!id) {
          id = uid();
          sessionStorage.setItem(SESSION_KEY, id);
        }
      } catch (_) {
        id = 'no-session-storage';
      }
      return 'session:' + id;
    }
    if (frequency === 'day') {
      const d = new Date();
      const pad = (n) => String(n).padStart(2, '0');
      return 'day:' + d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
    }
    return 'visitor';
  }

  function loadState() {
    const period = currentPeriod();
    const saved = read(STATE_KEY, null);
    if (!saved || saved.period !== period) return { period, dismissed: false, spins: [] };
    saved.spins = Array.isArray(saved.spins) ? saved.spins : [];
    return saved;
  }
  function saveState(state) {
    write(STATE_KEY, state);
  }
  function maxSpins() {
    const n = Number(cfg().maxSpins);
    return Number.isFinite(n) && n >= 0 ? Math.floor(n) : 2;
  }
  function remainingSpins(state) {
    return Math.max(0, maxSpins() - state.spins.length);
  }
  function lastSpin(state) {
    return state.spins[state.spins.length - 1] || null;
  }

  /* ---------- Rewards (the visitor's prize record, kept across display periods) ---------- */
  function getRewards() {
    return read(REWARDS_KEY, []);
  }
  function addReward(type, spinId) {
    const rewards = getRewards();
    if (rewards.some((r) => r.spinId === spinId)) return;
    rewards.push({ id: uid(), spinId, type, status: 'available', createdAt: new Date().toISOString() });
    write(REWARDS_KEY, rewards);
  }
  function updateReward(id, status) {
    write(REWARDS_KEY, getRewards().map((r) => (r.id === id ? { ...r, status } : r)));
  }
  function rewardFor(spin) {
    return spin ? getRewards().find((r) => r.spinId === spin.id) || null : null;
  }

  // Records the prize from the angle where the wheel actually stopped, not from the pre-chosen index.
  function settleSpin(id) {
    const state = loadState();
    const spin = state.spins.find((s) => s.id === id);
    if (!spin) return null;
    if (!spin.settled) {
      spin.index = segmentAt(spin.to);
      spin.prize = SEGMENTS[spin.index].prize;
      spin.settled = true;
      saveState(state);
      if (spin.prize === 'discount' || spin.prize === 'gift') addReward(spin.prize, spin.id);
    }
    return spin.prize;
  }
  function settlePendingSpins() {
    loadState().spins.filter((s) => !s.settled).forEach((s) => settleSpin(s.id));
  }

  /* ---------- Public API used by the store cart (store.js) ---------- */
  window.KhamsPrizes = {
    getDiscountCode() {
      return String((cfg().discount || {}).code || '').trim();
    },
    getDiscount() {
      const d = cfg().discount || {};
      const code = this.getDiscountCode();
      const value = Number(d.value) || 0;
      if (!code || value <= 0) return null;
      return { code, type: d.type === 'fixed' ? 'fixed' : 'percent', value, oneTimePerVisitor: d.oneTimePerVisitor !== false };
    },
    getGift() {
      const g = cfg().gift || {};
      return g.name ? { name: String(g.name), description: String(g.description || '') } : null;
    },
    discountAmount(subtotal, discount) {
      if (!discount) return 0;
      if (discount.type === 'fixed') return Math.min(subtotal, discount.value);
      return Number(((subtotal * discount.value) / 100).toFixed(2));
    },
    getRewards,
    updateReward,
    getOrders() {
      return read(ORDERS_KEY, []);
    },
    recordOrder(order) {
      const orders = read(ORDERS_KEY, []);
      orders.push(order);
      write(ORDERS_KEY, orders);
    },
    isDiscountUsed(code) {
      const wanted = String(code).toLowerCase();
      return this.getOrders().some((o) => o.discount && String(o.discount.code).toLowerCase() === wanted);
    }
  };

  /* ---------- Wheel rendering ---------- */
  let overlay = null;
  let wheelHost = null;
  let rotor = null;
  let titleEl = null;
  let descEl = null;
  let messageEl = null;
  let actionsEl = null;
  let fxEl = null;
  let fab = null;

  let rotation = 0;
  let spinning = false;
  let activeSpin = null;
  let frameId = 0;

  function buildWheelSVG() {
    const en = isEn();
    const c = 200;
    const r = 190;
    const segments = SEGMENTS.map((seg, i) => {
      const a0 = i * SEG_ANGLE;
      const a1 = a0 + SEG_ANGLE;
      const mid = a0 + SEG_ANGLE / 2;
      const p0 = polar(c, r, a0);
      const p1 = polar(c, r, a1);
      const lines = LABELS[en ? 'en' : 'ar'][seg.prize];
      const x = c + 118;
      return `<path d="M${c} ${c} L${p0.x.toFixed(2)} ${p0.y.toFixed(2)} A${r} ${r} 0 0 1 ${p1.x.toFixed(2)} ${p1.y.toFixed(2)} Z" fill="${seg.fill}" stroke="#FAF5DF" stroke-width="3"/>`
        + `<g transform="rotate(${mid - 90} ${c} ${c})"><text x="${x}" y="${c}" text-anchor="middle" fill="${seg.text}" font-size="18" font-weight="800">`
        + `<tspan x="${x}" dy="-10">${lines[0]}</tspan><tspan x="${x}" dy="24">${lines[1]}</tspan></text></g>`;
    }).join('');
    const dots = SEGMENTS.map((_, i) => {
      const p = polar(c, 186, i * SEG_ANGLE);
      return `<circle cx="${p.x.toFixed(2)}" cy="${p.y.toFixed(2)}" r="5" fill="#F8B553"/>`;
    }).join('');
    return `<svg viewBox="0 0 400 400" role="img" aria-label="${en ? 'Prize wheel' : 'عجلة الغنائم'}">`
      + `<circle cx="200" cy="200" r="198" fill="#6D3A52"/>`
      + `<circle cx="200" cy="200" r="192" fill="none" stroke="#F8B553" stroke-width="2" stroke-dasharray="2 6"/>`
      + `<g class="prize-rotor">${segments}${dots}</g>`
      + `<circle cx="200" cy="200" r="46" fill="#FAF5DF" stroke="#F8B553" stroke-width="5"/>`
      + `<text x="200" y="200" text-anchor="middle" dominant-baseline="central" fill="#6D3A52" font-size="24" font-weight="800">${en ? 'Khams' : 'خمس'}</text>`
      + `</svg>`;
  }

  function setRotation(value) {
    if (rotor) rotor.setAttribute('transform', `rotate(${value} 200 200)`);
  }
  function buildWheel() {
    wheelHost.innerHTML = buildWheelSVG();
    rotor = wheelHost.querySelector('.prize-rotor');
    setRotation(rotation);
  }

  function paintStatic() {
    overlay.querySelector('.prize-kicker').textContent = t('خمس', 'Khams');
    overlay.querySelector('.prize-close').setAttribute('aria-label', t('إغلاق', 'Close'));
    overlay.querySelector('.prize-note').textContent = t(
      'عرض تجريبي: الجوائز تُحفظ على هذا الجهاز فقط، والتحقق النهائي من الخصم والهدايا يحتاج خادمًا.',
      'Demo: prizes are saved on this device only. Final validation of discounts and gifts requires a server.'
    );
  }

  function ensureUI() {
    if (overlay) return;
    overlay = document.createElement('div');
    overlay.className = 'prize-overlay';
    overlay.hidden = true;
    overlay.innerHTML = `
      <div class="prize-card" role="dialog" aria-modal="true" aria-labelledby="prizeTitle">
        <button type="button" class="prize-close" data-prize-action="close">×</button>
        <div class="prize-fx" data-prize-fx aria-hidden="true"></div>
        <div class="prize-head">
          <span class="prize-kicker"></span>
          <h2 id="prizeTitle" data-prize-title></h2>
          <p data-prize-desc></p>
        </div>
        <div class="prize-stage">
          <div class="prize-pointer" aria-hidden="true"></div>
          <div class="prize-wheel" data-prize-wheel></div>
        </div>
        <div class="prize-message" data-prize-message aria-live="polite"></div>
        <div class="prize-actions" data-prize-actions></div>
        <p class="prize-note"></p>
      </div>`;
    document.body.appendChild(overlay);
    wheelHost = overlay.querySelector('[data-prize-wheel]');
    titleEl = overlay.querySelector('[data-prize-title]');
    descEl = overlay.querySelector('[data-prize-desc]');
    messageEl = overlay.querySelector('[data-prize-message]');
    actionsEl = overlay.querySelector('[data-prize-actions]');
    fxEl = overlay.querySelector('[data-prize-fx]');
    buildWheel();
    paintStatic();
    overlay.addEventListener('click', onClick);
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && overlay && !overlay.hidden) closeWheel();
    });
  }

  function createFab() {
    fab = document.createElement('button');
    fab.type = 'button';
    fab.className = 'prize-fab';
    fab.setAttribute('aria-haspopup', 'dialog');
    fab.addEventListener('click', openWheel);
    document.body.appendChild(fab);
    paintFab();
  }
  function paintFab() {
    if (fab) fab.textContent = t('✦ عجلة الغنائم', '✦ Prize wheel');
  }

  /* ---------- Views ---------- */
  function view() {
    const state = loadState();
    const spin = lastSpin(state);
    if (!spin) {
      return maxSpins() > 0 ? { mode: 'idle', spin: null } : { mode: 'closed', spin: null };
    }
    if (spin.prize === 'retry' && remainingSpins(state) > 0) return { mode: 'retry', spin };
    return { mode: 'result', spin };
  }

  function discountMessage() {
    const code = window.KhamsPrizes.getDiscountCode();
    const d = window.KhamsPrizes.getDiscount();
    let text;
    if (d && d.type === 'fixed') text = t(`خصم ${d.value} هِمّة يُطبّق عند إدخال الكود في سلة خمس.`, `A discount of ${d.value} هِمّة applies when you enter the code in the Khams cart.`);
    else if (d) text = t(`خصم ${d.value}% يُطبّق عند إدخال الكود في سلة خمس.`, `A ${d.value}% discount applies when you enter the code in the Khams cart.`);
    else if (code) text = t('قيمة الخصم لم تُحدد بعد من إدارة المتجر، لذلك لن يُطبّق الكود حتى يتم إعداده.', 'The discount value has not been set by the store yet, so the code will not apply until it is configured.');
    else text = t('كود الخصم قيد التجهيز من إدارة المتجر، ولم يُفعّل بعد؛ لن يُطبّق في السلة حتى يتم إعداده.', 'The discount code is being prepared by the store and is not active yet; it will not apply in the cart until it is configured.');
    const codeBlock = code
      ? `<div class="prize-code-box"><span>${t('كود الخصم', 'Discount code')}</span><strong class="prize-code" dir="ltr">${esc(code)}</strong></div><p class="small" data-copy-status aria-live="polite"></p>`
      : '';
    return `<div class="prize-result">${codeBlock}<p>${text}</p></div>`;
  }

  function giftMessage(spin) {
    const gift = window.KhamsPrizes.getGift();
    const reward = rewardFor(spin);
    const status = reward ? reward.status : 'available';
    const body = gift
      ? `<strong>${esc(gift.name)}</strong>${gift.description ? `<p class="small">${esc(gift.description)}</p>` : ''}`
      : `<strong>${t('تفاصيل الهدية لم تُحدد بعد', 'Gift details are not set yet')}</strong><p class="small">${t('ستظهر الهدية هنا بعد أن يحددها متجر خمس.', 'The gift will appear here once Khams sets it.')}</p>`;
    let note = '';
    if (status === 'redeemed') note = t('تم تسجيل هديتك في طلب سابق.', 'Your gift was recorded in an earlier order.');
    else if (status === 'claimed') note = t('أُضيفت هديتك إلى سلتك، وستُسجَّل عند إكمال الشراء.', 'Your gift was added to your cart and will be recorded when you complete checkout.');
    return `<div class="prize-result prize-gift">${body}${note ? `<p class="small">${note}</p>` : ''}</div>`;
  }

  function messageFor(v) {
    if (v.mode === 'idle') return '';
    if (v.mode === 'closed') return `<p>${t('لا توجد محاولات متاحة لهذه الحملة حاليًا.', 'No attempts are available for this campaign right now.')}</p>`;
    if (v.mode === 'retry') return `<p>${t('ما زالت لديك محاولة أخرى في هذه الفترة.', 'You still have another attempt in this period.')}</p>`;
    const prize = v.spin.prize;
    if (prize === 'discount') return discountMessage();
    if (prize === 'gift') return giftMessage(v.spin);
    if (prize === 'retry') return `<p>${t('لقد استخدمتِ المحاولات المتاحة لهذه الفترة. فرصتك القادمة تتبع قواعد الحملة.', 'You have used all attempts for this period. Your next chance follows the campaign rules.')}</p>`;
    return `<p>${t('اختاري من خدمات خمس ما يناسب خطوتك القادمة؛ فكل خدمة تمنحك ناتجًا عمليًا.', 'Choose the Khams service that fits your next step; each one gives you a practical result.')}</p>`;
  }

  function actionsFor(v) {
    const button = (action, label, cls = '', extra = '') => `<button type="button" class="btn ${cls}" data-prize-action="${action}"${extra}>${label}</button>`;
    if (v.mode === 'spinning') return button('spin', t('تدور العجلة…', 'Spinning…'), '', ' disabled');
    if (v.mode === 'closed') return button('close', t('إخفاء', 'Hide'), 'ghost');
    if (v.mode === 'idle') return button('spin', t('لفّي العجلة', 'Spin the wheel'));
    if (v.mode === 'retry') return button('spin', t('لفّي مرة أخرى', 'Spin again'), 'gold') + button('close', t('إخفاء', 'Hide'), 'ghost');

    const prize = v.spin.prize;
    const reward = rewardFor(v.spin);
    let html = '';
    if (prize === 'discount') {
      const code = window.KhamsPrizes.getDiscountCode();
      if (code) html += `<button type="button" class="btn gold" data-prize-action="copy" data-code="${esc(code)}">${t('انسخي الكود', 'Copy code')}</button>`;
      html += button('store', t('العودة للمتجر', 'Back to the store'), 'secondary');
    } else if (prize === 'gift') {
      if (reward && reward.status === 'available' && window.KhamsPrizes.getGift()) {
        html += `<button type="button" class="btn gold" data-prize-action="claim" data-reward-id="${esc(reward.id)}">${t('احصلي على هديتك', 'Get your gift')}</button>`;
      }
      html += button('store', t('العودة للمتجر', 'Back to the store'), 'secondary');
    } else if (prize === 'choose') {
      html += button('store', t('اكتشفي غنائم خمس', 'Discover Khams prizes'), 'secondary');
    } else {
      html += button('store', t('العودة للمتجر', 'Back to the store'), 'secondary');
    }
    return html + button('close', t('إخفاء', 'Hide'), 'ghost');
  }

  function render() {
    if (!overlay) return;
    paintStatic();
    if (spinning) {
      titleEl.textContent = pick('idle');
      descEl.hidden = false;
      descEl.textContent = t(INTRO.ar, INTRO.en);
      messageEl.innerHTML = '';
      actionsEl.innerHTML = actionsFor({ mode: 'spinning' });
      return;
    }
    const v = view();
    titleEl.textContent = v.mode === 'idle' || v.mode === 'closed' ? pick('idle') : pick(v.mode === 'retry' ? 'retry' : v.spin.prize);
    descEl.hidden = v.mode !== 'idle';
    descEl.textContent = t(INTRO.ar, INTRO.en);
    messageEl.innerHTML = messageFor(v);
    actionsEl.innerHTML = actionsFor(v);
  }

  /* ---------- Spinning ---------- */
  function startSpin() {
    if (spinning || !overlay) return;
    const state = loadState();
    if (remainingSpins(state) <= 0) {
      render();
      return;
    }
    const index = randomInt(SEGMENT_COUNT);
    // Stop anywhere inside the chosen segment, never exactly on a divider (±30% of a segment).
    const jitter = (randomInt(1000) / 1000 - 0.5) * SEG_ANGLE * 0.6;
    const reduced = prefersReducedMotion();
    const turns = reduced ? 1 : 5 + randomInt(3);
    const targetOnWheel = index * SEG_ANGLE + SEG_ANGLE / 2 + jitter;
    const from = rotation;
    const to = from + turns * 360 + mod(-targetOnWheel - from, 360);

    // Save the spin before animating, so a refresh cannot create a second prize.
    const spin = { id: uid(), index, from, to, startedAt: new Date().toISOString(), settled: false };
    state.spins.push(spin);
    saveState(state);

    spinning = true;
    activeSpin = spin;
    render();

    const duration = reduced ? 400 : Number(cfg().spinDurationMs) || 5200;
    const start = performance.now();
    const step = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      rotation = from + (to - from) * (1 - Math.pow(1 - progress, 3));
      setRotation(rotation);
      if (progress < 1) {
        frameId = requestAnimationFrame(step);
      } else {
        finishSpin();
      }
    };
    frameId = requestAnimationFrame(step);
  }

  function finishSpin() {
    rotation = activeSpin.to;
    setRotation(rotation);
    const id = activeSpin.id;
    activeSpin = null;
    spinning = false;
    frameId = 0;
    const prize = settleSpin(id);
    render();
    if (prize === 'discount' || prize === 'gift') celebrate();
  }

  function celebrate() {
    if (!fxEl || prefersReducedMotion()) return;
    fxEl.innerHTML = '';
    const colors = ['#D74A83', '#F8B553', '#9AB8ED', '#C9CE67', '#E9ACC8', '#F4D77A', '#DAE097'];
    for (let i = 0; i < 40; i += 1) {
      const piece = document.createElement('span');
      piece.className = 'confetti';
      piece.style.left = `${(Math.random() * 100).toFixed(1)}%`;
      piece.style.background = colors[i % colors.length];
      piece.style.animationDelay = `${(Math.random() * 0.5).toFixed(2)}s`;
      piece.style.animationDuration = `${(2.2 + Math.random() * 1.4).toFixed(2)}s`;
      fxEl.appendChild(piece);
    }
    ['✦', '✧', '★', '✦', '✧', '★'].forEach((symbol, i) => {
      const star = document.createElement('span');
      star.className = 'float-star';
      star.textContent = symbol;
      star.style.left = `${(10 + Math.random() * 80).toFixed(1)}%`;
      star.style.top = `${(20 + Math.random() * 60).toFixed(1)}%`;
      star.style.animationDelay = `${(i * 0.25).toFixed(2)}s`;
      fxEl.appendChild(star);
    });
    window.setTimeout(() => { if (fxEl) fxEl.innerHTML = ''; }, 4200);
  }

  /* ---------- Open, close, and actions ---------- */
  function openWheel() {
    ensureUI();
    overlay.hidden = false;
    if (fab) fab.hidden = true;
    render();
    const primary = overlay.querySelector('[data-prize-action]:not([disabled])');
    if (primary) primary.focus({ preventScroll: true });
  }

  function closeWheel() {
    if (!overlay) return;
    if (spinning && activeSpin) {
      // Finish the animation at once so the wheel matches the saved result.
      cancelAnimationFrame(frameId);
      rotation = activeSpin.to;
      setRotation(rotation);
      settleSpin(activeSpin.id);
      activeSpin = null;
      spinning = false;
    }
    const state = loadState();
    state.dismissed = true;
    saveState(state);
    const fx = fxEl;
    if (fx) fx.innerHTML = '';
    overlay.hidden = true;
    if (fab) fab.hidden = false;
  }

  function goStore() {
    closeWheel();
    if (/store\.html$/.test(window.location.pathname)) {
      const section = document.querySelector('.store-category');
      if (section) section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      window.location.href = 'store.html';
    }
  }

  function claimGift(rewardId) {
    const reward = getRewards().find((r) => r.id === rewardId);
    if (!reward || reward.status !== 'available') return;
    updateReward(rewardId, 'claimed');
    render();
  }

  async function copyCode(code, button) {
    let copied = false;
    try {
      await navigator.clipboard.writeText(code);
      copied = true;
    } catch (_) {
      const area = document.createElement('textarea');
      area.value = code;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      copied = document.execCommand('copy');
      area.remove();
    }
    const status = overlay.querySelector('[data-copy-status]');
    if (status) {
      status.textContent = copied
        ? t('تم نسخ الكود. ألصقيه في سلة المتجر.', 'Code copied. Paste it into the store cart.')
        : t('تعذّر النسخ تلقائيًا، انسخيه يدويًا.', 'Automatic copy failed. Please copy it manually.');
    }
    if (button && copied) button.textContent = t('تم النسخ', 'Copied');
  }

  function onClick(event) {
    if (event.target === overlay) {
      if (!spinning) closeWheel();
      return;
    }
    const button = event.target.closest('[data-prize-action]');
    if (!button || button.disabled) return;
    const action = button.dataset.prizeAction;
    if (action === 'spin') startSpin();
    else if (action === 'close') closeWheel();
    else if (action === 'store') goStore();
    else if (action === 'copy') copyCode(button.dataset.code, button);
    else if (action === 'claim') claimGift(button.dataset.rewardId);
  }

  function onLanguageChange() {
    paintFab();
    if (!overlay) return;
    buildWheel();
    render();
  }

  function sessionFlagSet() {
    try {
      if (sessionStorage.getItem(AUTO_FLAG)) return true;
      sessionStorage.setItem(AUTO_FLAG, '1');
    } catch (_) {
      return false;
    }
    return false;
  }

  function boot() {
    settlePendingSpins();
    const last = lastSpin(loadState());
    rotation = last ? last.to : 0;
    createFab();
    document.addEventListener('khams-language-change', onLanguageChange);
    const state = loadState();
    if (!state.dismissed && !sessionFlagSet()) {
      const delay = Number.isFinite(Number(cfg().showDelayMs)) ? Number(cfg().showDelayMs) : 900;
      window.setTimeout(openWheel, delay);
    }
  }

  boot();
})();
