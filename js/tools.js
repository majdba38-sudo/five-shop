(function () {
  'use strict';
  window.KhamsTools = {
    wizardMarkup(total, current) {
      return `<div class="wizard-steps" aria-label="مؤشر التقدم">${Array.from({ length: total }, (_, i) => `<span class="wizard-step ${i < current ? 'done' : ''} ${i === current - 1 ? 'current' : ''}"></span>`).join('')}</div>`;
    },
    save(key, data) { localStorage.setItem(`khams-${key}`, JSON.stringify(data)); },
    load(key, fallback) {
      try { return JSON.parse(localStorage.getItem(`khams-${key}`)) || fallback; } catch (_) { return fallback; }
    },
    printBlock(title, html) {
      const win = window.open('', '_blank', 'noopener,noreferrer');
      if (!win) { window.print(); return; }
      win.document.write(`<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>${title}</title><style>body{font-family:Arial,sans-serif;line-height:1.8;padding:35px;color:#3f3c2a}h1,h2{color:#6D3A52}table{border-collapse:collapse;width:100%}td,th{border:1px solid #aaa;padding:8px;text-align:right}</style></head><body><h1>${title}</h1>${html}</body></html>`);
      win.document.close(); win.focus(); win.print();
    }
  };
})();
