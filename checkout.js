/* ==========================================================================
   checkout.js — СТРАНИЦА «ОФОРМИТЬ ЗАКАЗ» (лаб. 8)
   Что делает:
     1) берёт id блюд из localStorage и данные блюд с сервера → рисует «Состав заказа»;
     2) кнопка «Удалить» убирает блюдо из localStorage и со страницы;
     3) показывает в форме блюда с ценами и пересчитывает стоимость;
     4) при отправке проверяет комбо, адрес и время, шлёт заказ на сервер (POST);
     5) при успехе очищает localStorage, при ошибке — НЕ очищает.
   ========================================================================== */

const selected = loadSelection();     // { soup: id|null, main: ..., ... } из localStorage

const orderDishes = document.getElementById('order-dishes');
const emptyOrder = document.getElementById('empty-order');
const form = document.getElementById('order-form');
const submitButton = form.querySelector('button[type="submit"]');
const statusLine = document.getElementById('form-status');
const addressInput = document.getElementById('address');
const addressError = document.getElementById('address-error');
const timeInput = document.getElementById('delivery-time');

// Подписи в блоке «Ваш заказ»: категория → [id абзаца, текст «не выбрано»]
const SLOTS = {
  soup: ['summary-soup', 'Не выбран'],
  main: ['summary-main', 'Не выбрано'],
  salad: ['summary-salad', 'Не выбран'],
  drink: ['summary-drink', 'Не выбран'],
  dessert: ['summary-dessert', 'Не выбран']
};

// Находит блюдо по id среди загруженных с сервера
function findDish(category, id) {
  return dishes.find(function (dish) {
    return dish.id === id && dish.category === category;
  });
}

/* ---------- ДОП. ФУНКЦИЯ: ЗАПОМИНАНИЕ ДАННЫХ КЛИЕНТА ---------- */

const CUSTOMER_KEY = 'lunchCustomer';

// При открытии страницы подставляем сохранённые имя, email, телефон и адрес
function fillCustomer() {
  try {
    const saved = JSON.parse(localStorage.getItem(CUSTOMER_KEY));
    if (!saved) return;
    ['full_name', 'email', 'phone', 'delivery_address'].forEach(function (name) {
      if (saved[name]) form.elements[name].value = saved[name];
    });
    form.elements.subscribe.checked = saved.subscribe !== 0;
  } catch (error) {
    // повреждённые данные — просто не подставляем
  }
}

// После успешного заказа сохраняем данные (если стоит галочка) или стираем (если сняли)
function saveCustomer(payload) {
  try {
    if (!document.getElementById('remember').checked) {
      localStorage.removeItem(CUSTOMER_KEY);
      return;
    }
    localStorage.setItem(CUSTOMER_KEY, JSON.stringify({
      full_name: payload.full_name,
      email: payload.email,
      phone: payload.phone,
      delivery_address: payload.delivery_address,
      subscribe: payload.subscribe
    }));
  } catch (error) {
    // хранилище недоступно — не страшно
  }
}

/* ---------- 1. «СОСТАВ ЗАКАЗА»: карточки + «Удалить» ---------- */

function renderComposition() {
  // порядок карточек: суп, главное, салат, напиток, десерт
  const cards = CATEGORIES
    .filter(function (category) {
      return selected[category] !== null;
    })
    .map(function (category) {
      return createDishCard(findDish(category, selected[category]), 'Удалить');
    });

  orderDishes.replaceChildren(...cards);

  // ★ [ТЗ] нет блюд → вместо карточек показываем текст со ссылкой на «Собрать ланч»
  emptyOrder.hidden = cards.length > 0;
}

// Один обработчик на контейнер: ловит клик по любой кнопке «Удалить» (делегирование)
orderDishes.addEventListener('click', function (event) {
  const button = event.target.closest('.dish-button');
  if (!button) {
    return;
  }

  const card = button.closest('.dish');
  const category = card.dataset.category;

  selected[category] = null;   // убираем блюдо из выбора
  saveSelection(selected);          // ...и из localStorage [ТЗ]
  updateBadge();                    // ...и счётчик в меню
  renderComposition();              // ...и со страницы (карточка исчезает)
  renderSummary();                  // ...и пересчитываем форму
});

/* ---------- 2. БЛОК «ВАШ ЗАКАЗ» В ФОРМЕ ---------- */

function renderSummary() {
  CATEGORIES.forEach(function (category) {
    const slot = SLOTS[category];
    const dish = selected[category] === null ? null : findDish(category, selected[category]);

    document.getElementById(slot[0]).textContent = dish
      ? dish.name + ' ' + dish.price + '₽'
      : slot[1];
  });

  document.getElementById('summary-total').textContent = selectionTotal(selected, dishes) + '₽';
}

/* ---------- 3. ВРЕМЯ ДОСТАВКИ ---------- */

// Поле времени доступно только при «К указанному времени»
function updateTimeField() {
  const scheduled = form.elements.delivery_type.value === 'by_time';
  timeInput.disabled = !scheduled;
  timeInput.required = scheduled;
  if (!scheduled) {
    timeInput.value = '';
    timeInput.setCustomValidity('');
  }
}

form.addEventListener('change', function (event) {
  if (event.target.name === 'delivery_type') {
    updateTimeField();
  }
});
timeInput.addEventListener('input', function () {
  timeInput.setCustomValidity('');
});

// Возвращает текст ошибки времени или null. Время «HH:MM» сравниваем с текущим по минутам
function checkTime() {
  if (form.elements.delivery_type.value !== 'by_time') {
    return null;
  }
  if (!timeInput.value) {
    return 'Укажите время доставки.';
  }

  const parts = timeInput.value.split(':');
  const minutes = Number(parts[0]) * 60 + Number(parts[1]);
  const now = new Date();
  const nowMinutes = now.getHours() * 60 + now.getMinutes();

  if (minutes < 7 * 60 || minutes > 23 * 60) {
    return 'Доставка работает с 7:00 до 23:00.';
  }
  if (minutes < nowMinutes) {
    return 'Время доставки не может быть раньше текущего времени.';
  }
  return null;
}

/* ---------- 4. АДРЕС: сообщения об ошибке ---------- */

function showAddressError(message) {
  addressError.textContent = message;
  addressError.hidden = false;
  addressInput.setCustomValidity(message);
  addressInput.reportValidity();
  addressInput.focus();
}

function clearAddressError() {
  addressError.textContent = '';
  addressError.hidden = true;
  addressInput.setCustomValidity('');
}
addressInput.addEventListener('input', clearAddressError);

function setBusy(isBusy, message) {
  submitButton.disabled = isBusy;
  submitButton.textContent = isBusy ? 'Отправляем…' : 'Отправить';
  statusLine.textContent = message || '';
}

/* ---------- 5. ОТПРАВКА ЗАКАЗА ---------- */

// Собираем тело запроса в формате API (названия полей — из ТЗ)
function buildPayload() {
  const type = form.elements.delivery_type.value;
  const payload = {
    full_name: form.elements.full_name.value.trim(),
    email: form.elements.email.value.trim(),
    subscribe: form.elements.subscribe.checked ? 1 : 0,
    phone: form.elements.phone.value.trim(),
    delivery_address: form.elements.delivery_address.value.trim(),
    delivery_type: type,
    comment: form.elements.comment.value.trim(),
    soup_id: selected.soup,
    main_course_id: selected.main,
    salad_id: selected.salad,
    drink_id: selected.drink,
    dessert_id: selected.dessert
  };

  if (type === 'by_time') {
    payload.delivery_time = timeInput.value;
  }

  // Необязательные блюда, которых нет, не отправляем вовсе
  Object.keys(payload).forEach(function (key) {
    if (payload[key] === null) {
      delete payload[key];
    }
  });

  return payload;
}

form.addEventListener('submit', async function (event) {
  event.preventDefault();   // свою отправку делаем через fetch

  // ★ [ТЗ] перед отправкой — проверка состава (комбо). Блюда в форме уже не «выбраны», если их удалили
  const comboError = checkCombo(selected);
  if (comboError) {
    showNotification(comboError);
    return;
  }

  // ★ время доставки
  const timeError = checkTime();
  if (timeError) {
    timeInput.setCustomValidity(timeError);
    timeInput.reportValidity();
    return;
  }

  // ★ адрес должен существовать в Москве (лаб. 3)
  if (CHECK_ADDRESS) {
    setBusy(true, 'Проверяем адрес…');
    const result = await checkAddress(addressInput.value);
    if (!result.ok) {
      setBusy(false);
      showAddressError(result.message);
      return;
    }
  }

  // ★ отправка на сервер
  setBusy(true, 'Отправляем заказ…');
  try {
    const payload = buildPayload();
    await createOrder(payload);
    saveCustomer(payload);   // ★ запоминаем данные клиента

    // успех: очищаем localStorage [ТЗ], форму и состав заказа
    clearSelection();
    updateBadge();
    CATEGORIES.forEach(function (category) {
      selected[category] = null;
    });
    form.reset();
    updateTimeField();
    renderComposition();
    renderSummary();
    setBusy(false);
    showNotification(LOCAL_MODE
      ? 'Заказ сохранён в этом браузере (режим без API-ключа). Посмотреть его можно на странице «Заказы».'
      : 'Заказ успешно оформлен! Мы скоро свяжемся с вами.');
  } catch (error) {
    // ошибка: localStorage НЕ трогаем — человек сможет повторить отправку [ТЗ]
    setBusy(false);
    showNotification('Не удалось отправить заказ: ' + error.message);
  }
});

// Кнопка «Сбросить» очищает только поля формы (выбранные блюда остаются)
form.addEventListener('reset', function () {
  clearAddressError();
  setTimeout(updateTimeField, 0);   // после сброса обновляем доступность поля времени
});

/* ---------- ПЕРВЫЙ ЗАПУСК ---------- */

fillCustomer();
updateTimeField();

if (API_KEY === '') {
  console.warn('В config.js не указан API_KEY — сервер может отклонять запросы.');
}

loadDishes()
  .then(function () {
    // чистим выбор от неизвестных id только если меню пришло с сервера (иначе можно потерять выбор зря)
    if (menuFromServer) {
      cleanSelection(selected, dishes);
    }
    renderComposition();
    renderSummary();
  })
  .catch(function () {
    showNotification('Не удалось загрузить данные заказа. Проверьте интернет и обновите страницу.');
  });
