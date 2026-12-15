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
