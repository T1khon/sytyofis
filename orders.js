/* ==========================================================================
   orders.js — СТРАНИЦА «ЗАКАЗЫ» (лаб. 9)
   Что делает:
     1) загружает заказы пользователя и блюда с сервера;
     2) выводит таблицу: новые заказы сверху;
     3) кнопки в строке открывают окна: «Подробнее», «Редактирование», «Удаление»;
     4) после изменения или удаления список обновляется.
   ========================================================================== */

const ordersBody = document.getElementById('orders-body');
const ordersTable = document.getElementById('orders-table');
const ordersMessage = document.getElementById('orders-message');

document.getElementById('local-note').hidden = !LOCAL_MODE;   // подсказка про локальный режим

let orders = [];   // заказы, пришедшие с сервера

/* ---------- ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ ---------- */

// Поле заказа с id блюда → название поля в ответе сервера
const DISH_FIELDS = ['soup_id', 'main_course_id', 'salad_id', 'drink_id', 'dessert_id'];
// поле заказа → категория блюда (id в разных категориях на сервере могут совпадать)
const FIELD_CATEGORY = { soup_id: 'soup', main_course_id: 'main', salad_id: 'salad', drink_id: 'drink', dessert_id: 'dessert' };

// Блюда заказа (объекты) — только те, что есть в заказе и найдены среди блюд сервера
function orderDishes(order) {
  // локальный заказ хранит названия и цены блюд сам
  if (Array.isArray(order.local_items) && order.local_items.length > 0) {
    return order.local_items;
  }

  return DISH_FIELDS
    .map(function (field) {
      return dishes.find(function (dish) {
        return order[field] && dish.id === Number(order[field]) && dish.category === FIELD_CATEGORY[field];
      });
    })
    .filter(Boolean);
}

// Стоимость заказа — сумма цен его блюд
function orderPrice(order) {
  return orderDishes(order).reduce(function (sum, dish) {
    return sum + dish.price;
  }, 0);
}

// Состав: названия блюд через запятую
function orderComposition(order) {
  return orderDishes(order).map(function (dish) {
    return dish.name;
  }).join(', ');
}

// Дата в виде «26.12.2026 14:05». Если сервер прислал дату без часового пояса — Date поймёт её как местную
function formatDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value || '—';
  }
  const two = function (n) { return String(n).padStart(2, '0'); };
  return two(date.getDate()) + '.' + two(date.getMonth() + 1) + '.' + date.getFullYear() +
    ' ' + two(date.getHours()) + ':' + two(date.getMinutes());
}

// Время доставки: конкретное время или «Как можно скорее (с 7:00 до 23:00)» [ТЗ]
function deliveryText(order) {
  if (order.delivery_type === 'by_time' && order.delivery_time) {
    return String(order.delivery_time).slice(0, 5);   // «14:30:00» → «14:30»
  }
  return 'Как можно скорее (с 7:00 до 23:00)';
}

// Создаёт элемент с текстом (чтобы не писать одно и то же много раз).
// textContent, а не innerHTML — так данные пользователя не превратятся в HTML-код
function makeElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

/* ---------- ТАБЛИЦА ---------- */

function renderOrders() {
  // ★ [ТЗ] сортировка: самые новые заказы сверху (по дате создания, а при равенстве — по id)
  const sorted = orders.slice().sort(function (a, b) {
    return new Date(b.created_at) - new Date(a.created_at) || b.id - a.id;
  });

  ordersBody.replaceChildren();

  if (sorted.length === 0) {
    ordersTable.hidden = true;
    ordersMessage.hidden = false;
    ordersMessage.textContent = 'У вас пока нет заказов.';
    return;
  }

  ordersTable.hidden = false;
  ordersMessage.hidden = true;

  sorted.forEach(function (order, index) {
    const row = document.createElement('tr');
    row.dataset.id = order.id;

    // № — порядковый номер в списке (1 — самый новый)
    row.append(
      makeElement('td', '', String(index + 1)),
      makeElement('td', '', formatDate(order.created_at)),
      makeElement('td', 'cell-composition', orderComposition(order)),
      makeElement('td', '', orderPrice(order) + '₽'),
      makeElement('td', '', deliveryText(order))
    );

    // Кнопки-иконки действий. title — подсказка при наведении, aria-label — для скринридеров
    const actions = makeElement('td', 'cell-actions');
    [
      ['view', '👁', 'Подробнее'],
      ['repeat', '🔁', 'Повторить заказ'],
      ['edit', '✏️', 'Редактирование'],
      ['delete', '🗑', 'Удаление']
    ].forEach(function (item) {
      const button = makeElement('button', 'icon-button', item[1]);
      button.type = 'button';
      button.dataset.action = item[0];
      button.title = item[2];
      button.setAttribute('aria-label', item[2]);
      actions.append(button);
    });
    row.append(actions);

    ordersBody.append(row);
  });
}

// Один обработчик на всю таблицу (делегирование): определяем, какая кнопка и в какой строке
ordersBody.addEventListener('click', function (event) {
  const button = event.target.closest('.icon-button');
  if (!button) {
    return;
  }

  const id = Number(button.closest('tr').dataset.id);
  const order = orders.find(function (item) {
    return item.id === id;
  });

  if (button.dataset.action === 'view') openViewModal(order);
  if (button.dataset.action === 'repeat') repeatOrder(order);
  if (button.dataset.action === 'edit') openEditModal(order);
  if (button.dataset.action === 'delete') openDeleteModal(order);
});

/* ---------- ДОП. ФУНКЦИЯ: ПОВТОРИТЬ ЗАКАЗ ---------- */

// Кладёт блюда старого заказа в localStorage и открывает страницу оформления.
// Блюд, которых уже нет в меню, пропускаем
function repeatOrder(order) {
  const selection = emptySelection();

  DISH_FIELDS.forEach(function (field) {
    const dish = orderDishes(order).find(function (item) {
      return item.category === FIELD_CATEGORY[field];
    });
    if (dish) {
      selection[dish.category] = dish.id;
    }
  });

  if (CATEGORIES.every(function (category) { return selection[category] === null; })) {
    showNotification('Блюд из этого заказа больше нет в меню.');
    return;
  }

  saveSelection(selection);
  window.location.href = 'checkout.html';
}

/* ---------- ОКНА (МОДАЛКИ) ---------- */

// Создаёт окно: заголовок, крестик в правом верхнем углу [ТЗ], содержимое и ряд кнопок.
// Возвращает { overlay, close, body, footer }
function createModal(title) {
  const overlay = makeElement('div', 'modal-overlay');
  const box = makeElement('div', 'modal');
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.setAttribute('aria-label', title);

  const close = function () {
    overlay.remove();
    document.removeEventListener('keydown', onKey);
  };
  // Esc тоже закрывает окно
  const onKey = function (event) {
    if (event.key === 'Escape') close();
  };
  document.addEventListener('keydown', onKey);

  const cross = makeElement('button', 'modal-close', '×');   // ★ крестик
  cross.type = 'button';
  cross.setAttribute('aria-label', 'Закрыть');
  cross.addEventListener('click', close);

  const heading = makeElement('h3', 'modal-title', title);
  const body = makeElement('div', 'modal-body');
  const footer = makeElement('div', 'modal-footer');

  box.append(cross, heading, body, footer);
  overlay.append(box);
  document.body.append(overlay);

  return { close: close, body: body, footer: footer };
}

// Строка «название: значение» для окна просмотра
function addInfoRow(container, label, value) {
  const row = makeElement('p', 'modal-row');
  row.append(makeElement('strong', '', label + ': '), document.createTextNode(value));
  container.append(row);
}

// ★ ОКНО «ПОДРОБНЕЕ» [ТЗ]: вся информация о заказе и кнопка «Ок»
function openViewModal(order) {
  const modal = createModal('Просмотр заказа');

  addInfoRow(modal.body, 'Дата оформления', formatDate(order.created_at));
  addInfoRow(modal.body, 'Имя', order.full_name);
  addInfoRow(modal.body, 'Адрес доставки', order.delivery_address);
  addInfoRow(modal.body, 'Время доставки', deliveryText(order));
  addInfoRow(modal.body, 'Телефон', order.phone);
  addInfoRow(modal.body, 'Email', order.email);
  addInfoRow(modal.body, 'Комментарий', order.comment || '—');

  // Состав: каждое блюдо с ценой
  modal.body.append(makeElement('p', 'modal-row modal-subtitle', 'Состав заказа:'));
  const list = makeElement('ul', 'modal-list');
  orderDishes(order).forEach(function (dish) {
    list.append(makeElement('li', '', dish.name + ' (' + dish.price + '₽)'));
  });
  modal.body.append(list);
  addInfoRow(modal.body, 'Стоимость', orderPrice(order) + '₽');

  const again = makeElement('button', 'form-button', 'Повторить заказ');
  again.type = 'button';
  again.addEventListener('click', function () {
    repeatOrder(order);
  });

  const ok = makeElement('button', 'form-button', 'Ок');
  ok.type = 'button';
  ok.addEventListener('click', modal.close);
  modal.footer.append(again, ok);
}

// Поле формы «подпись + input» для окна редактирования
function addField(container, id, label, input) {
  const wrap = makeElement('div', 'field');
  const labelElement = makeElement('label', 'label', label);
  labelElement.htmlFor = id;
  input.id = id;
  input.classList.add('control');
  wrap.append(labelElement, input);
  container.append(wrap);
}

function makeInput(type, name, value) {
  const input = document.createElement('input');
  input.type = type;
  input.name = name;
  input.value = value || '';
  return input;
}

// ★ ОКНО «РЕДАКТИРОВАНИЕ» [ТЗ]: можно менять имя, email, телефон, адрес, тип и время доставки, комментарий
function openEditModal(order) {
  const modal = createModal('Редактирование заказа');

  const form = document.createElement('form');
  form.className = 'modal-form';

  // Поля сразу заполнены текущими значениями заказа
  const fields = {
    full_name: makeInput('text', 'full_name', order.full_name),
    email: makeInput('email', 'email', order.email),
    phone: makeInput('tel', 'phone', order.phone),
    delivery_address: makeInput('text', 'delivery_address', order.delivery_address),
    delivery_time: makeInput('time', 'delivery_time', order.delivery_time ? String(order.delivery_time).slice(0, 5) : '')
  };
  fields.full_name.required = true;
  fields.email.required = true;
  fields.phone.required = true;
  fields.delivery_address.required = true;
  fields.delivery_time.min = '07:00';
  fields.delivery_time.max = '23:00';
  fields.delivery_time.step = '300';

  const typeSelect = document.createElement('select');
  typeSelect.name = 'delivery_type';
  [['now', 'Как можно скорее'], ['by_time', 'К указанному времени']].forEach(function (item) {
    const option = makeElement('option', '', item[1]);
    option.value = item[0];
    typeSelect.append(option);
  });
  typeSelect.value = order.delivery_type === 'by_time' ? 'by_time' : 'now';

  const comment = document.createElement('textarea');
  comment.name = 'comment';
  comment.value = order.comment || '';
  comment.classList.add('control-textarea');

  addField(form, 'edit-name', 'Имя', fields.full_name);
  addField(form, 'edit-email', 'Email', fields.email);
  addField(form, 'edit-phone', 'Телефон', fields.phone);
  addField(form, 'edit-address', 'Адрес доставки', fields.delivery_address);
  addField(form, 'edit-type', 'Тип доставки', typeSelect);
  addField(form, 'edit-time', 'Время доставки', fields.delivery_time);
  addField(form, 'edit-comment', 'Комментарий', comment);

  // Время нужно только при «К указанному времени»
  const syncTime = function () {
    const scheduled = typeSelect.value === 'by_time';
    fields.delivery_time.disabled = !scheduled;
    fields.delivery_time.required = scheduled;
  };
  typeSelect.addEventListener('change', syncTime);
  syncTime();

  modal.body.append(form);

  const save = makeElement('button', 'form-button', 'Сохранить');
  save.type = 'submit';
  save.setAttribute('form', 'edit-form');
  form.id = 'edit-form';

  const cancel = makeElement('button', 'form-button', 'Отмена');
  cancel.type = 'button';
  cancel.addEventListener('click', modal.close);
  modal.footer.append(cancel, save);

  // ★ Сохранение: отправляем на сервер ТОЛЬКО то, что изменилось
  form.addEventListener('submit', async function (event) {
    event.preventDefault();

    const values = {
      full_name: fields.full_name.value.trim(),
      email: fields.email.value.trim(),
      phone: fields.phone.value.trim(),
      delivery_address: fields.delivery_address.value.trim(),
      delivery_type: typeSelect.value,
      comment: comment.value.trim()
    };
    if (typeSelect.value === 'by_time') {
      values.delivery_time = fields.delivery_time.value;
    }

    const changes = {};
    Object.keys(values).forEach(function (key) {
      const old = key === 'delivery_time' ? String(order[key] || '').slice(0, 5) : (order[key] || '');
      if (values[key] !== old) {
        changes[key] = values[key];
      }
    });

    if (Object.keys(changes).length === 0) {
      modal.close();
      return;
    }

    save.disabled = true;
    try {
      await updateOrder(order.id, changes);
      modal.close();
      await refreshOrders();                       // список обновляется [ТЗ]
      showNotification('Заказ успешно изменён');   // ★ уведомление об успехе [ТЗ]
    } catch (error) {
      save.disabled = false;
      showNotification('Не удалось изменить заказ: ' + error.message);   // ★ уведомление об ошибке
    }
  });
}

// ★ ОКНО «УДАЛЕНИЕ» [ТЗ]: вопрос и кнопки «Да» / «Отмена»
function openDeleteModal(order) {
  const modal = createModal('Удаление заказа');
  modal.body.append(makeElement('p', '', 'Вы уверены, что хотите удалить заказ от ' + formatDate(order.created_at) + '?'));

  const yes = makeElement('button', 'form-button', 'Да');
  yes.type = 'button';
  const no = makeElement('button', 'form-button', 'Отмена');
  no.type = 'button';
  no.addEventListener('click', modal.close);
  modal.footer.append(no, yes);

  yes.addEventListener('click', async function () {
    yes.disabled = true;
    try {
      await deleteOrder(order.id);
      modal.close();
      await refreshOrders();
      showNotification('Заказ успешно удалён');
    } catch (error) {
      yes.disabled = false;
      showNotification('Не удалось удалить заказ: ' + error.message);
    }
  });
}

/* ---------- ЗАГРУЗКА ---------- */

// Заново получает заказы с сервера и перерисовывает таблицу
async function refreshOrders() {
  const data = await loadOrders();
  orders = Array.isArray(data) ? data : [];
  renderOrders();
}

// Блюда нужны, чтобы по id показать названия и посчитать стоимость
// Заказы и блюда грузятся независимо: как только придут блюда — таблица перерисуется с названиями и ценами
loadDishes().then(renderOrders);

refreshOrders().catch(function (error) {
  ordersMessage.hidden = false;
  ordersMessage.textContent = 'Не удалось загрузить заказы.';
  showNotification('Не удалось загрузить заказы: ' + error.message);
});
