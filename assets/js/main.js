/* ヘッダーのメニュー（タブレット・スマホ） */
(function () {
  var header = document.getElementById('site-header');
  if (!header) return;
  var btn = header.querySelector('.menu-btn');
  var menu = document.getElementById('header-menu');
  function setOpen(open) {
    header.classList.toggle('nav-open', open);
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    btn.setAttribute('aria-label', open ? 'メニューを閉じる' : 'メニューを開く');
  }
  btn.addEventListener('click', function () {
    setOpen(!header.classList.contains('nav-open'));
  });
  menu.addEventListener('click', function (e) {
    if (e.target.closest('a')) setOpen(false);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && header.classList.contains('nav-open')) {
      setOpen(false);
      btn.focus();
    }
  });
  document.addEventListener('click', function (e) {
    if (header.classList.contains('nav-open') && !header.contains(e.target)) setOpen(false);
  });
})();

/* ページを開き終わってから、ページ内リンクのなめらかなスクロールを有効にする */
window.addEventListener('load', function () {
  setTimeout(function () { document.documentElement.classList.add('smooth'); }, 0);
});
