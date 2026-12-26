/* ==========================================================================
   combo.js — ПРОВЕРКА СОСТАВА ЗАКАЗА (лаб. 6, 8)
   Доступные комбо (десерт можно добавить к любому):
     1) суп + главное + салат + напиток      2) суп + главное + напиток
     3) суп + салат + напиток                4) главное + салат + напиток
     5) главное + напиток
   Все пять вариантов вместе описываются двумя правилами:
     • напиток обязателен;
     • нужно главное блюдо ИЛИ (суп И салат).
   ========================================================================== */

// Принимает выбор вида { soup: id|null, main: ..., ... }.
// Возвращает текст уведомления, если комбо не собрано, и null, если всё в порядке
function checkCombo(selection) {
  const hasSoup = Boolean(selection.soup);
  const hasMain = Boolean(selection.main);
  const hasSalad = Boolean(selection.salad);
  const hasDrink = Boolean(selection.drink);
  const hasDessert = Boolean(selection.dessert);

  if (!hasSoup && !hasMain && !hasSalad && !hasDrink && !hasDessert) {
    return 'Ничего не выбрано. Выберите блюда для заказа';
  }

  const mainPartReady = hasMain || (hasSoup && hasSalad);

  if (mainPartReady && !hasDrink) {
    return 'Выберите напиток';
  }

  if (hasSoup && !hasMain && !hasSalad) {
    return 'Выберите главное блюдо/салат/стартер';
  }

  if (hasSalad && !hasSoup && !hasMain) {
    return 'Выберите суп или главное блюдо';
  }

  if (!mainPartReady) {
    return 'Выберите главное блюдо';
  }

  return null;
}
