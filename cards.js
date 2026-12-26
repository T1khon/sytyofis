/* ==========================================================================
   cards.js — СОЗДАНИЕ КАРТОЧКИ БЛЮДА (используется на страницах «Собрать ланч» и «Оформить заказ»)
   Карточка везде выглядит одинаково [ТЗ]; отличается только текст кнопки: «Добавить» или «Удалить».
   ========================================================================== */

function createDishCard(dish, buttonText) {
  const card = document.createElement('div');
  card.className = 'dish';
  card.dataset.category = dish.category;   // категория нужна, чтобы отличить блюда с одинаковым id
  card.dataset.id = dish.id;            // data-id: по нему скрипт находит блюдо при клике

  const img = document.createElement('img');
  img.className = 'dish-img';
  img.src = dish.image;
  img.alt = dish.name;

  const price = document.createElement('p');
  price.className = 'dish-price';
  price.textContent = dish.price + '₽';

  const name = document.createElement('p');
  name.className = 'dish-name';
  name.textContent = dish.name;

  const weight = document.createElement('p');
  weight.className = 'dish-weight';
  weight.textContent = dish.count;

  const button = document.createElement('button');
  button.className = 'dish-button';
  button.type = 'button';
  button.textContent = buttonText;

  card.append(img, price, name, weight, button);
  return card;
}
