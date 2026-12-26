/* ==========================================================================
   storage.js — СОХРАНЕНИЕ ВЫБРАННЫХ БЛЮД В localStorage (лаб. 8)
   localStorage — хранилище браузера «ключ → строка». Данные живут, пока их не удалят
   (после обновления страницы и даже после закрытия браузера).

   ★ ФОРМАТ ХРАНЕНИЯ (на усмотрение студента) [ТЗ]: храним ТОЛЬКО идентификаторы блюд,
     по одному на категорию. Пример того, что лежит в localStorage под ключом 'lunchOrder':
       {"soup":12,"main":null,"salad":25,"drink":7,"dessert":null}
   ========================================================================== */

const STORAGE_KEY = 'lunchOrder';
const CATEGORIES = ['soup', 'main', 'salad', 'drink', 'dessert'];

// Пустой выбор: ни одного блюда
function emptySelection() {
  return { soup: null, main: null, salad: null, drink: null, dessert: null };
}

// Читает выбор из localStorage. Если там пусто или данные повреждены — возвращает пустой выбор
function loadSelection() {
  const selection = emptySelection();

  try {
    // getItem возвращает строку (или null), JSON.parse превращает её обратно в объект.
    // Если в localStorage пусто — смотрим в sessionStorage (запасной вариант, см. saveSelection)
    const text = getStorages().map(readStored).find(Boolean);
    const saved = JSON.parse(text);

    CATEGORIES.forEach(function (category) {
      if (saved && Number.isInteger(saved[category])) {
        selection[category] = saved[category];
      }
    });
  } catch (error) {
    // повреждённые данные — начинаем с пустого выбора
  }

  return selection;
}

// Список доступных хранилищ: localStorage и запасное sessionStorage.
// Само обращение к заблокированному хранилищу бросает ошибку, поэтому берём каждое в try
function getStorages() {
  const list = [];
  ['localStorage', 'sessionStorage'].forEach(function (name) {
    try {
      list.push(window[name]);
    } catch (error) {
      // это хранилище заблокировано — пропускаем
    }
  });
  return list;
}

// Читает строку из хранилища; если хранилище заблокировано — возвращает null (а не падает)
function readStored(storage) {
  try {
    return storage.getItem(STORAGE_KEY);
  } catch (error) {
    return null;
  }
}

// Сохраняет выбор: объект превращаем в строку через JSON.stringify
function saveSelection(selection) {
  const text = JSON.stringify(selection);

  // ★ Пишем и в localStorage (основное хранилище [ТЗ]), и в sessionStorage (запасное:
  //   пригодится, если расширение браузера или настройки блокируют localStorage)
  getStorages().forEach(function (storage) {
    try {
      storage.setItem(STORAGE_KEY, text);
    } catch (error) {
      console.warn('Не удалось сохранить выбор в хранилище браузера:', error);
    }
  });
}

// Удаляет сохранённый заказ целиком (после успешного оформления)
function clearSelection() {
  getStorages().forEach(function (storage) {
    try {
      storage.removeItem(STORAGE_KEY);
    } catch (error) {
      // ничего страшного
    }
  });
}

// Сумма цен выбранных блюд. Нужен массив dishes (из api.js)
function selectionTotal(selection, allDishes) {
  return CATEGORIES.reduce(function (sum, category) {
    // ищем по id И категории: на сервере id в разных категориях могут повторяться
    const dish = selection[category] === null ? null : allDishes.find(function (item) {
      return item.id === selection[category] && item.category === category;
    });
    return sum + (dish ? dish.price : 0);
  }, 0);
}

// Убирает из выбора идентификаторы, которых нет среди блюд сервера (например, блюдо убрали с сервера)
function cleanSelection(selection, allDishes) {
  CATEGORIES.forEach(function (category) {
    const exists = allDishes.some(function (dish) {
      return dish.id === selection[category] && dish.category === category;
    });
    if (!exists) {
      selection[category] = null;
    }
  });
  saveSelection(selection);
}
