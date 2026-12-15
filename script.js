// المظهر: يتبع سمة النظام افتراضيًا، وإن اختار الزائر بزر التبديل يُحفظ اختياره على جهازه فقط.
(function () {
  var root = document.documentElement;
  var mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  var saved = null;
  try { saved = localStorage.getItem('theme'); } catch (e) {}
  function system() { return mq && mq.matches ? 'dark' : 'light'; }
  root.dataset.theme = (saved === 'dark' || saved === 'light') ? saved : system();

  document.addEventListener('DOMContentLoaded', function () {
    // سنة الحقوق تتحدّث تلقائيًا
    var yrs = document.querySelectorAll('.yr');
    for (var i = 0; i < yrs.length; i++) yrs[i].textContent = new Date().getFullYear();
    var btn = document.getElementById('theme-toggle');
    function paint() {
      var en = (root.lang || '').indexOf('en') === 0;
      if (btn) btn.textContent = root.dataset.theme === 'dark' ? (en ? '☀︎ Light' : '☀︎ فاتح') : (en ? '☾ Dark' : '☾ داكن');
    }
    paint();
    if (btn) btn.addEventListener('click', function () {
      root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem('theme', root.dataset.theme); } catch (e) {}
      paint();
    });
    // إن لم يختر الزائر بنفسه، نتبع تغيّر سمة النظام مباشرة.
    if (mq && mq.addEventListener) mq.addEventListener('change', function () {
      var chosen = null;
      try { chosen = localStorage.getItem('theme'); } catch (e) {}
      if (!chosen) { root.dataset.theme = system(); paint(); }
    });
  });
})();


// تكبير صور المعرض: الضغط على أي صورة يفتحها بحجمها الكامل، وتتنقل بين صور المعرض نفسه بالأزرار أو مفاتيح الأسهم أو بالسحب على الجوال.
// يُغلق بزر ×، أو بالضغط خارج الصورة، أو بمفتاح Esc.
document.addEventListener('DOMContentLoaded', function () {
  var groups = document.querySelectorAll('.shots');
  if (!groups.length) return;
  var rtl = (document.documentElement.dir || '').toLowerCase() === 'rtl';
  var en = (document.documentElement.lang || '').indexOf('en') === 0;
  var L = en
    ? { close: 'Close', prev: 'Previous image', next: 'Next image', zoom: 'zoom' }
    : { close: 'إغلاق', prev: 'الصورة السابقة', next: 'الصورة التالية', zoom: 'تكبير' };

  var box = document.createElement('div');
  box.className = 'lightbox' + (rtl ? ' rtl' : '');
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.setAttribute('aria-label', en ? 'Image viewer' : 'عرض الصورة');
  box.hidden = true;
  box.innerHTML =
    '<button type="button" class="lightbox-close" aria-label="' + L.close + '">×</button>' +
    '<button type="button" class="lightbox-nav lightbox-prev" aria-label="' + L.prev + '">‹</button>' +
    '<figure class="lightbox-fig"><img alt=""><figcaption></figcaption></figure>' +
    '<button type="button" class="lightbox-nav lightbox-next" aria-label="' + L.next + '">›</button>' +
    '<p class="lightbox-count" aria-live="polite"></p>';
  document.body.appendChild(box);
  var big = box.querySelector('img');
  var cap = box.querySelector('figcaption');
  var count = box.querySelector('.lightbox-count');
  var closeBtn = box.querySelector('.lightbox-close');
  var prevBtn = box.querySelector('.lightbox-prev');
  var nextBtn = box.querySelector('.lightbox-next');
  var items = [], cur = 0, lastFocus = null;

  // صور كل معرض على حدة
  for (var g = 0; g < groups.length; g++) {
    (function (imgs) {
      for (var k = 0; k < imgs.length; k++) {
        (function (idx) {
          var img = imgs[idx];
          img.tabIndex = 0;
          img.setAttribute('role', 'button');
          img.setAttribute('aria-label', (img.alt || '') + ' — ' + L.zoom);
          var open = function () { show(imgs, idx); };
          img.addEventListener('click', open);
          img.addEventListener('keydown', function (e) {
            if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
          });
        })(k);
      }
    })(groups[g].querySelectorAll('img'));
  }

  function render() {
    var it = items[cur];
    big.src = it.src;
    big.alt = it.alt;
    cap.textContent = it.alt;
    count.textContent = (cur + 1) + ' / ' + items.length;
    var multi = items.length > 1;
    prevBtn.hidden = !multi;
    nextBtn.hidden = !multi;
    count.hidden = !multi;
    // في العربية يكون «التالي» على اليسار لأن المعرض يسير من اليمين
    prevBtn.style.visibility = multi ? '' : 'hidden';
    nextBtn.style.visibility = multi ? '' : 'hidden';
  }
  function show(imgs, idx) {
    lastFocus = document.activeElement;
    items = [];
    for (var j = 0; j < imgs.length; j++) items.push({ src: imgs[j].currentSrc || imgs[j].src, alt: imgs[j].alt });
    cur = idx;
    render();
    box.hidden = false;
    document.body.style.overflow = 'hidden';
    closeBtn.focus();
  }
  function step(d) {
    if (items.length < 2) return;
    cur = (cur + d + items.length) % items.length;
    render();
  }
  function close() {
    if (box.hidden) return;
    box.hidden = true;
    big.removeAttribute('src');
    document.body.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  closeBtn.addEventListener('click', close);
  prevBtn.addEventListener('click', function () { step(-1); });
  nextBtn.addEventListener('click', function () { step(1); });
  box.addEventListener('click', function (e) { if (e.target === box || e.target.classList.contains('lightbox-fig')) close(); });

  document.addEventListener('keydown', function (e) {
    if (box.hidden) return;
    if (e.key === 'Escape') { close(); return; }
    if (e.key === 'ArrowRight') { step(rtl ? -1 : 1); e.preventDefault(); return; }
    if (e.key === 'ArrowLeft') { step(rtl ? 1 : -1); e.preventDefault(); return; }
    if (e.key === 'Home') { cur = 0; render(); e.preventDefault(); return; }
    if (e.key === 'End') { cur = items.length - 1; render(); e.preventDefault(); return; }
    if (e.key === 'Tab') {
      // حصر التركيز داخل المعرض
      var f = [closeBtn, prevBtn, nextBtn].filter(function (b) { return !b.hidden && b.style.visibility !== 'hidden'; });
      if (!f.length) return;
      var i = f.indexOf(document.activeElement);
      var n = e.shiftKey ? (i <= 0 ? f.length - 1 : i - 1) : (i === -1 || i === f.length - 1 ? 0 : i + 1);
      f[n].focus();
      e.preventDefault();
    }
  });

  // السحب على الجوال
  var sx = null;
  box.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
  box.addEventListener('touchend', function (e) {
    if (sx === null) return;
    var dx = e.changedTouches[0].clientX - sx;
    sx = null;
    if (Math.abs(dx) > 40) step((dx < 0) === rtl ? -1 : 1);
  });
});

// سياسة الخصوصية: نسخة عربية وإنجليزية في صفحة واحدة، يُعرض منها لغة واحدة فقط.
// الافتراضي عربي. تتغير اللغة برابط اللغة في الأعلى أو الروابط داخل النص، أو بالرابط (#ar / #en)، وتتذكر آخر اختيار للزائر.
document.addEventListener('DOMContentLoaded', function () {
  var ar = document.getElementById('ar');
  var en = document.getElementById('en');
  if (!ar || !en) return;
  var KEY = 'misk-privacy-lang';

  function current() {
    var h = (location.hash || '').replace('#', '');
    if (h === 'ar' || h === 'en') return h;
    var saved = null;
    try { saved = localStorage.getItem(KEY); } catch (e) {}
    if (saved === 'ar' || saved === 'en') return saved;
    return 'ar';
  }

  function apply(lang, push) {
    var isEn = lang === 'en';
    ar.hidden = isEn;
    en.hidden = !isEn;
    var root = document.documentElement;
    root.lang = isEn ? 'en' : 'ar';
    root.dir = isEn ? 'ltr' : 'rtl';
    document.title = isEn ? 'Privacy policy — Misk wa Midad' : document.title;
    var other = isEn ? 'ar' : 'en';
    var label = isEn ? 'العربية' : 'English';
    var langlink = document.querySelector('.langlink');
    if (langlink) {
      langlink.textContent = label;
      langlink.setAttribute('href', '#' + other);
      langlink.setAttribute('lang', other);
      langlink.setAttribute('hreflang', other);
    }
    var themeBtn = document.getElementById('theme-toggle');
    if (themeBtn) {
      var dark = root.dataset.theme === 'dark';
      themeBtn.textContent = dark ? (isEn ? '☀︎ Light' : '☀︎ فاتح') : (isEn ? '☾ Dark' : '☾ داكن');
    }
    var links = document.querySelectorAll('a[href="#ar"], a[href="#en"]');
    for (var i = 0; i < links.length; i++) links[i].setAttribute('data-lang-switch', '');
    try { localStorage.setItem(KEY, lang); } catch (e) {}
    if (push) history.replaceState(null, '', '#' + lang);
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href="#ar"], a[href="#en"]');
    if (!a) return;
    e.preventDefault();
    apply(a.getAttribute('href').slice(1), true);
  });
  window.addEventListener('hashchange', function () { apply(current(), false); });
  apply(current(), false);
  // الرابط مع #en يفتح الصفحة من أعلاها، بدل النزول لقسم مخفي
  if (location.hash) {
    var top = function () { window.scrollTo({ top: 0, left: 0, behavior: 'instant' }); };
    top();
    window.addEventListener('load', top);
    setTimeout(top, 50);
    setTimeout(top, 300);
  }
});
