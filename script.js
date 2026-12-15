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
    var en = (root.lang || '').indexOf('en') === 0;
    function paint() { if (btn) btn.textContent = root.dataset.theme === 'dark' ? (en ? '☀︎ Light' : '☀︎ فاتح') : (en ? '☾ Dark' : '☾ داكن'); }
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

// تكبير صور المعرض: الضغط على أي صورة يفتحها بحجمها الكامل فوق الصفحة، ويُغلق بالضغط خارجها أو بزر ×، أو بمفتاح Esc.
document.addEventListener('DOMContentLoaded', function () {
  var imgs = document.querySelectorAll('.shots img');
  if (!imgs.length) return;
  var box = document.createElement('div');
  box.className = 'lightbox';
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.setAttribute('aria-label', 'عرض الصورة');
  box.hidden = true;
  box.innerHTML = '<button type="button" class="lightbox-close" aria-label="Close / إغلاق">×</button><img alt="">';
  document.body.appendChild(box);
  var big = box.querySelector('img');
  var closeBtn = box.querySelector('.lightbox-close');
  var lastFocus = null;

  function open(src, alt) {
    lastFocus = document.activeElement;
    big.src = src;
    big.alt = alt || '';
    box.hidden = false;
    document.body.style.overflow = 'hidden';
    closeBtn.focus();
  }
  function close() {
    if (box.hidden) return;
    box.hidden = true;
    big.removeAttribute('src');
    document.body.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  for (var i = 0; i < imgs.length; i++) {
    (function (img) {
      img.tabIndex = 0;
      img.setAttribute('role', 'button');
      img.setAttribute('aria-label', (img.alt || 'صورة') + ' — تكبير / zoom');
      img.addEventListener('click', function () { open(img.currentSrc || img.src, img.alt); });
      img.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(img.currentSrc || img.src, img.alt); }
      });
    })(imgs[i]);
  }
  box.addEventListener('click', function (e) { if (e.target !== big) close(); });
  closeBtn.addEventListener('click', close);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
});
