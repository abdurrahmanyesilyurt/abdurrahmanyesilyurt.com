// Sayfanın <head> kısmında, boyamadan önce çalışır.
// Satır içi script yerine harici dosya: sıkı CSP (script-src 'self') ile uyumlu.
(() => {
  const root = document.documentElement;
  root.classList.add('js');

  // Açılış yalnızca ana sayfaya dışarıdan gelince ya da sayfa yenilenince oynar (src/scripts/acilis.ts).
  // Site içinden dönüşte, bir bölüme inen linkte ve hareketi azaltan cihazda atlanır.
  const home = location.pathname === '/' || location.pathname === '/en/';
  const [entry] = performance.getEntriesByType('navigation');
  const inside = document.referrer.startsWith(`${location.origin}/`) && entry?.type !== 'reload';
  if (home && !location.hash && !inside && entry?.type !== 'back_forward' && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    root.dataset.intro = '';
    // Sahnenin dosyası inmezse sayfa boş kalmasın
    setTimeout(() => delete root.dataset.intro, 6000);
  }

  // Dar ekrandaki bölüm menüsü
  const closeMenus = (except) => {
    for (const menu of document.querySelectorAll('details[data-menu][open]')) if (menu !== except) menu.open = false;
  };

  document.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;

    // Menü dışına ya da menüdeki bir linke veya düğmeye tıklanınca menü kapanır
    const menu = target.closest('details[data-menu]');
    closeMenus(menu && !target.closest('a, button') ? menu : null);

    if (target.closest('[data-print]')) window.print();
  });

  // Esc açık menüyü kapatır, odak menü düğmesine döner
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    const menu = document.querySelector('details[data-menu][open]');
    if (!menu) return;
    menu.open = false;
    menu.querySelector('summary')?.focus();
  });

  // Baskıda kapalı ayrıntılar da açık çıksın, sonra eski hâline dönsün
  window.addEventListener('beforeprint', () => {
    for (const item of document.querySelectorAll('details[data-expandable]:not([open])')) {
      item.dataset.printOpened = '';
      item.open = true;
    }
  });
  window.addEventListener('afterprint', () => {
    for (const item of document.querySelectorAll('details[data-print-opened]')) {
      item.open = false;
      delete item.dataset.printOpened;
    }
  });
})();
