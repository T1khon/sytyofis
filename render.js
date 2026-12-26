/* ==========================================================================
   render.js — ВЫВОД БЛЮД И ФИЛЬТРАЦИЯ на странице «Собрать ланч» (лаб. 4–8)
   Только функции; запускает их script.js.
   ========================================================================== */

// Какой фильтр включён в каждой категории (null — никакой, показываем все блюда)
const activeKind = { soup: null, main: null, salad: null, drink: null, dessert: null };

// ★ ДОП. ФУНКЦИЯ: строка поиска (в нижнем регистре); пустая строка — показываем все блюда
let searchText = '';

// ★ Перерисовывает ОДНУ категорию: фильтр → сортировка → карточки
function renderCategory(category) {
  const container = document.getElementById(category + '-dishes');
  const kind = activeKind[category];

  const list = dishes
    .filter(function (dish) {
      return dish.category === category &&
        (kind === null || dish.kind === kind) &&
        (searchText === '' || dish.name.toLowerCase().includes(searchText));
    })
    .sort(function (a, b) {
      return a.name.localeCompare(b.name, 'ru');
    });

  const cards = list.map(function (dish) {
    const card = createDishCard(dish, 'Добавить');

    // Выбранное (ранее, в том числе до обновления страницы) блюдо подсвечиваем рамкой
    if (selected[dish.category] === dish.id) {
      card.classList.add('dish-selected');
    }
    return card;
  });

  // если ничего не нашлось — пишем об этом, чтобы категория не выглядела сломанной
  if (cards.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'empty-category';
    empty.textContent = 'Нет подходящих блюд';
    cards.push(empty);
  }

  container.replaceChildren(...cards);
}

function renderAll() {
  CATEGORIES.forEach(renderCategory);
}
