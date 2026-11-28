(function () {
  'use strict';

  const navMarkup = `
    <header class="site-header">
      <div class="nav-wrap">
        <a class="brand" href="index.html" aria-label="العودة إلى الرئيسية">
          <img src="assets/images/logo.png" width="431" height="463" alt="شعار متجر خمس">
          <span class="brand-name">خمس</span>
        </a>
        <nav aria-label="التنقل الرئيسي">
          <button class="menu-toggle" type="button" aria-label="فتح القائمة" aria-expanded="false">☰</button>
          <ul class="nav-links">
            <li><a data-page-link="home" href="index.html" data-i18n="الرئيسية|Home">الرئيسية</a></li>
            <li><a data-page-link="store" href="store.html" data-i18n="المتجر|Store">المتجر</a></li>
            <li><a data-page-link="register" href="register.html" data-i18n="التسجيل|Register">التسجيل</a></li>
            <li><a data-page-link="about" href="about.html" data-i18n="من نحن|About">من نحن</a></li>
            <li><a data-page-link="contact" href="contact.html" data-i18n="تواصل معنا|Contact">تواصل معنا</a></li>
            <li><a data-page-link="videos" href="videos.html" data-i18n="الفيديوهات|Videos">الفيديوهات</a></li>
            <li><a data-page-link="life-wheel" href="life-wheel.html" data-i18n="عجلة الحياة|Life Wheel">عجلة الحياة</a></li>
          </ul>
        </nav>
        <div class="nav-actions"><button class="language-switcher" type="button" data-language-toggle aria-label="التبديل إلى الإنجليزية">EN</button></div>
      </div>
    </header>`;

  const footerMarkup = `
    <footer class="site-footer">
      <div class="container">
        <div class="footer-grid">
          <div><a class="brand" href="index.html"><img src="assets/images/logo.png" width="431" height="463" alt="شعار متجر خمس"><span class="brand-name">خمس</span></a><p style="margin-top:14px" data-i18n="اربحي ما لا يُشترى|Earn what money cannot buy">اربحي ما لا يُشترى</p><p class="muted" data-i18n="مساحة صغيرة لوقت أكبر، وصحة ألطف، وأثر أبقى.|A small space for more intentional time, gentler wellness, and lasting impact.">مساحة صغيرة لوقت أكبر، وصحة ألطف، وأثر أبقى.</p></div>
          <div><h3 data-i18n="روابط خمس|Khams links">روابط خمس</h3><ul class="footer-links"><li><a href="store.html" data-i18n="المتجر|Store">المتجر</a></li><li><a href="life-wheel.html" data-i18n="عجلة الحياة|Life Wheel">عجلة الحياة</a></li><li><a href="videos.html" data-i18n="شاهدي خمس|Watch Khams">شاهدي خمس</a></li><li><a href="register.html" data-i18n="التسجيل|Register">التسجيل</a></li></ul></div>
          <div><h3 data-i18n="تواصلي معنا|Contact us">تواصلي معنا</h3><ul class="footer-links"><li><a href="mailto:majdba.38@gmail.com">majdba.38@gmail.com</a></li><li><a href="https://wa.me/966509359142" target="_blank" rel="noopener noreferrer" data-i18n="واتساب: 966509359142|WhatsApp: 966509359142">واتساب: 966509359142</a></li></ul></div>
        </div>
        <div class="audio-card"><strong data-i18n="صوت هادئ في نهاية الرحلة|A quiet sound at the end of the journey">صوت هادئ في نهاية الرحلة</strong><p class="small muted" data-i18n="شغّليه حين تختارين، بلا تشغيل تلقائي.|Play it whenever you choose; it never starts automatically.">شغّليه حين تختارين، بلا تشغيل تلقائي.</p><audio controls preload="metadata" src="assets/audio/quran.mp3">متصفحك لا يدعم مشغل الصوت.</audio></div>
        <div class="copyright" data-i18n="© خمس — اربحي ما لا يُشترى|© Khams — Earn what money cannot buy">© خمس — اربحي ما لا يُشترى</div>
      </div>
    </footer>`;

  document.querySelectorAll('[data-include-header]').forEach((el) => { el.outerHTML = navMarkup; });
  document.querySelectorAll('[data-include-footer]').forEach((el) => { el.outerHTML = footerMarkup; });

  const page = document.body.dataset.page;
  document.querySelectorAll('[data-page-link]').forEach((link) => {
    link.classList.toggle('active', link.dataset.pageLink === page);
    if (link.dataset.pageLink === page) link.setAttribute('aria-current', 'page');
  });

  const menu = document.querySelector('.menu-toggle');
  const links = document.querySelector('.nav-links');
  if (menu && links) {
    menu.addEventListener('click', () => {
      const open = links.classList.toggle('open');
      menu.setAttribute('aria-expanded', String(open));
    });
    links.addEventListener('click', (event) => {
      if (event.target.closest('a')) links.classList.remove('open');
    });
  }

  function setLanguage(language) {
    document.documentElement.lang = language === 'en' ? 'en' : 'ar';
    document.documentElement.dir = language === 'en' ? 'ltr' : 'rtl';
    document.querySelectorAll('[data-i18n]').forEach((node) => {
      const [ar, en] = node.dataset.i18n.split('|');
      node.innerHTML = language === 'en' ? en : ar;
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach((node) => {
      const [ar, en] = node.dataset.i18nPlaceholder.split('|');
      node.placeholder = language === 'en' ? en : ar;
    });
    document.querySelectorAll('[data-language-toggle]').forEach((button) => {
      button.textContent = language === 'en' ? 'عربي' : 'EN';
      button.setAttribute('aria-label', language === 'en' ? 'Switch to Arabic' : 'التبديل إلى الإنجليزية');
    });
    const titles = {
      home: ['خمس | اربحي ما لا يُشترى', 'Khams | Earn what money cannot buy'],
      store: ['المتجر | خمس', 'Store | Khams'],
      register: ['التسجيل | خمس', 'Register | Khams'],
      about: ['من نحن | خمس', 'About | Khams'],
      contact: ['تواصل معنا | خمس', 'Contact | Khams'],
      videos: ['شاهدي خمس | الفيديوهات', 'Watch Khams | Videos'],
      'life-wheel': ['عجلة الحياة | خمس', 'Life Wheel | Khams']
    };
    if (titles[page]) document.title = titles[page][language === 'en' ? 1 : 0];
    localStorage.setItem('khams-language', language);
    document.dispatchEvent(new CustomEvent('khams-language-change', { detail: language }));
  }
  const savedLanguage = localStorage.getItem('khams-language') || 'ar';
  document.querySelectorAll('[data-language-toggle]').forEach((button) => {
    button.addEventListener('click', () => setLanguage(document.documentElement.lang === 'en' ? 'ar' : 'en'));
  });
  if (document.querySelector('[data-i18n]')) setLanguage(savedLanguage);

  window.Khams = {
    escape(value) {
      return String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[char]));
    },
    formatNumber(value) {
      return new Intl.NumberFormat('ar-SA', { maximumFractionDigits: 2 }).format(Number(value) || 0);
    },
    print() { window.print(); },
    download(filename, content, type = 'text/plain;charset=utf-8') {
      const blob = new Blob([content], { type });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url; link.download = filename; link.click();
      setTimeout(() => URL.revokeObjectURL(url), 500);
    }
  };
})();
