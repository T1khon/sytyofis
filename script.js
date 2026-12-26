/* ==========================================================================
   script.js — страница «Собрать ланч»: выбор блюд, фильтры, панель перехода к оформлению (лаб. 4–8)
   Порядок скриптов (lunch.html): config → storage → notify → combo → api → cards → render → script.

   ★ ЛАБ. 8: выбор блюд хранится в localStorage (только идентификаторы), поэтому
     после обновления страницы он не сбрасывается и доступен на странице «Оформить заказ».
   ========================================================================== */

// ★ Выбор пользователя: читаем из localStorage при загрузке страницы
const selected = loadSelection();

const panel = document.getElementById('order-panel');
const panelTotal = document.getElementById('panel-total');
const panelLink = document.getElementById('panel-link');
const panelHint = document.getElementById('panel-hint');

// ★ ПАНЕЛЬ ПЕРЕХОДА К ОФОРМЛЕНИЮ [ТЗ]
function updatePanel() {
  const total = selectionTotal(selected, dishes);
  const count = CATEGORIES.filter(function (category) {
    return selected[category] !== null;
  }).length;

  panelTotal.textContent = total + '₽';

  // Панель скрыта, пока не добавлено ни одного блюда
  panel.hidden = count === 0;

  // Ссылка недоступна, пока состав заказа не подходит ни под одно комбо
  const isCombo = checkCombo(selected) === null;
  panelLink.classList.toggle('disabled', !isCombo);
  panelLink.setAttribute('aria-disabled', String(!isCombo));

  // ★ под кнопкой пишем, чего не хватает (например, «Выберите напиток»)
  panelHint.textContent = isCombo ? '' : checkCombo(selected);
}

// Подсветка карточек, которые сейчас на странице
function highlightCards() {
  document.querySelectorAll('.dish').forEach(function (card) {
    const category = card.dataset.category;
    card.classList.toggle('dish-selected', selected[category] === Number(card.dataset.id));
  });
}

// Один обработчик кликов на весь блок меню (делегирование событий)
document.querySelector('.main').addEventListener('click', function (event) {

  // --- Кнопка-ФИЛЬТР [лаб. 5] ---
  const filterButton = event.target.closest('.filter-button');
  if (filterButton) {
    const section = filterButton.closest('.section');
    const category = section.dataset.category;
    const kind = filterButton.dataset.kind;

    // повторный клик по включённому фильтру снимает его
    activeKind[category] = activeKind[category] === kind ? null : kind;

    section.querySelectorAll('.filter-button').forEach(function (button) {
      button.classList.toggle('active', button.dataset.kind === activeKind[category]);
    });

    renderCategory(category);
    return;
  }

  // --- Кнопка «Добавить» ---
  const addButton = event.target.closest('.dish-button');
  if (addButton) {
    const card = addButton.closest('.dish');
    const dish = dishes.find(function (d) {
      return d.id === Number(card.dataset.id) && d.category === card.dataset.category;   // dataset — строка → в число
    });

    selected[dish.category] = dish.id;   // запоминаем только ИДЕНТИФИКАТОР
    saveSelection(selected);             // ★ и сохраняем в localStorage
    updateBadge();                       // ★ число блюд в меню (badge.js)
    highlightCards();
    updatePanel();
  }
});

// ★ ДОП. ФУНКЦИЯ: поиск. На каждый ввод символа пересобираем все категории
document.getElementById('dish-search').addEventListener('input', function (event) {
  searchText = event.target.value.trim().toLowerCase();
  renderAll();
});

// Ссылка «Перейти к оформлению», пока комбо не собрано, не должна работать
panelLink.addEventListener('click', function (event) {
  if (panelLink.classList.contains('disabled')) {
    event.preventDefault();
    // ★ объясняем, почему ссылка не работает: чего не хватает в заказе
    showNotification(checkCombo(selected));
  }
});

// ★ ПЕРВЫЙ ЗАПУСК: загружаем блюда с сервера, чистим сохранённый выбор от лишних id,
//   выводим меню (с уже выбранными блюдами) и панель
loadDishes()
  .then(function () {
    // чистим выбор от неизвестных id только если меню пришло с сервера (иначе можно потерять выбор зря)
    if (menuFromServer) {
      cleanSelection(selected, dishes);
    }
    renderAll();
    updatePanel();
  })
  .catch(function () {
    showNotification('Не удалось загрузить меню. Проверьте интернет и обновите страницу.');
  });
