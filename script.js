// تبديل المظهر: فاتح افتراضيًا، ويُحفظ اختيار الزائر على جهازه فقط.
(function () {
  var root = document.documentElement;
  var saved = null;
  try { saved = localStorage.getItem('theme'); } catch (e) {}
  root.dataset.theme = saved === 'dark' ? 'dark' : 'light';
  document.addEventListener('DOMContentLoaded', function () {
    var btn = document.getElementById('theme-toggle');
    if (!btn) return;
    function paint() { btn.textContent = root.dataset.theme === 'dark' ? '☀︎ فاتح' : '☾ داكن'; }
    paint();
    btn.addEventListener('click', function () {
      root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem('theme', root.dataset.theme); } catch (e) {}
      paint();
    });
  });
})();
