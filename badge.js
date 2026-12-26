/* ==========================================================================
   badge.js — СЧЁТЧИК БЛЮД В МЕНЮ (лаб. 10, дополнительная функция)
   Рядом со ссылкой «Оформить заказ» показывает кружок с числом выбранных блюд.
   Подключается после storage.js. updateBadge() вызывают другие скрипты после изменения выбора.
   ========================================================================== */

function updateBadge() {
  const saved = loadSelection();
  const count = CATEGORIES.filter(function (category) {
    return saved[category] !== null;
  }).length;

  document.querySelectorAll('a.nav-link[href="checkout.html"]').forEach(function (link) {
    let badge = link.querySelector('.nav-badge');

    if (count === 0) {
      if (badge) badge.remove();
      return;
    }
    if (!badge) {
      badge = document.createElement('span');
      badge.className = 'nav-badge';
      link.append(badge);
    }
    badge.textContent = count;
  });
}

updateBadge();
