/* ==========================================================================
   api.js — РАБОТА С СЕРВЕРОМ: блюда и заказы (лаб. 7–8)
   Используется: fetch, async/await, JSON, URLSearchParams, Promise.
   Адрес сервера и ключ берутся из config.js.
   ========================================================================== */

// Массив с блюдами. Заполняется после запроса к серверу (let, потому что значение присваивается позже)
let dishes = [];

// ★ Откуда взято меню: true — с сервера, false — запасное/сохранённое.
//   От этого зависит, можно ли «чистить» выбор от неизвестных id (см. storage.js)
let menuFromServer = false;

const MENU_CACHE_KEY = 'lunchMenuCache';

// Запоминаем последнее меню с сервера: если на другой странице сервер не ответит,
// покажем то же самое меню, и сохранённые id блюд не «потеряются»
function saveMenuCache(list) {
  try {
    localStorage.setItem(MENU_CACHE_KEY, JSON.stringify(list));
  } catch (error) {
    // хранилище недоступно — обойдёмся без кеша
  }
}

// Меню, когда сервер недоступен: сначала последнее сохранённое, иначе запасное из dishes.js
function fallbackMenu() {
  menuFromServer = false;
  try {
    const cached = JSON.parse(localStorage.getItem(MENU_CACHE_KEY));
    if (Array.isArray(cached) && cached.length > 0) {
      return cached;
    }
  } catch (error) {
    // повреждённый кеш — игнорируем
  }
  return localDishes.map(function (dish) {
    return Object.assign({}, dish);
  });
}

// Приводит название категории от сервера к нашим: soup, main, salad, drink, dessert
function normalizeCategory(raw) {
  const value = String(raw).toLowerCase();

  if (value.includes('soup')) return 'soup';
  if (value.includes('main')) return 'main';
  if (value.includes('salad') || value.includes('starter')) return 'salad';
  if (value.includes('drink')) return 'drink';
  if (value.includes('dessert')) return 'dessert';
  return value;
}

// Приводит значение kind к тем, что записаны в data-kind кнопок-фильтров
function normalizeKind(raw) {
  const value = String(raw).toLowerCase();

  if (value.startsWith('veg')) return 'veg';
  if (value.startsWith('med') || value === 'middle') return 'medium';
  if (value.startsWith('large') || value === 'big') return 'large';
  return value;
}

// Адрес запроса: путь на сервере + (если ключ указан) параметр api_key в строке запроса [ТЗ]
function apiUrl(path) {
  const query = API_KEY ? '?' + new URLSearchParams({ api_key: API_KEY }) : '';
  return API_BASE + path + query;
}

// ★ Загружает все блюда с сервера [лаб. 7]
async function loadDishes() {
  let fromServer = [];

  try {
    // ★ таймаут 6 секунд: если сервер «молчит», не ждём бесконечно, а показываем запасное меню
    const controller = new AbortController();
    const timer = setTimeout(function () { controller.abort(); }, 6000);
    let response;
    try {
      response = await fetch(apiUrl('/labs/api/dishes'), { signal: controller.signal });
    } finally {
      clearTimeout(timer);
    }
    if (!response.ok) {
      throw new Error('Сервер ответил с кодом ' + response.status);
    }
    const data = await response.json();
    if (Array.isArray(data)) {
      fromServer = data;
    }
  } catch (error) {
    fromServer = [];   // сервер недоступен — ниже подставим запасное меню
  }

  // ★ ЗАПАСНОЕ МЕНЮ: если с сервера ничего не пришло, показываем то же меню, что было в лабах 4–6
  //   (массив localDishes из dishes.js)
  if (fromServer.length === 0) {
    dishes = fallbackMenu();
    return dishes;
  }

  dishes = fromServer.map(function (dish) {
    const merged = Object.assign({}, dish, {
      category: normalizeCategory(dish.category),
      kind: normalizeKind(dish.kind)
    });

    // ★ Если блюдо с сервера есть в нашем меню (совпал keyword), берём наши фото, название и вес —
    //   сайт выглядит так же, как раньше; id, цена и остальное остаются от сервера
    const own = localDishes.find(function (item) {
      return item.keyword === dish.keyword;
    });
    if (own) {
      merged.image = own.image;
      merged.name = own.name;
      merged.count = own.count;
    }
    return merged;
  });

  // ★ ИДЕНТИФИКАТОРЫ: гарантируем, что у каждого блюда есть числовой id.
  //   Сервер может прислать id строкой ("5"), а то и вовсе без id — тогда берём id запасного меню или номер по порядку
  dishes.forEach(function (dish, index) {
    const number = Number(dish.id);
    if (dish.id !== undefined && dish.id !== null && dish.id !== '' && Number.isFinite(number)) {
      dish.id = number;
      return;
    }
    const own = localDishes.find(function (item) {
      return item.keyword === dish.keyword;
    });
    dish.id = own ? own.id : index + 1;
  });

  // ★ Если ни одно блюдо с сервера не подошло ни под одну из наших 5 категорий (сервер прислал
  //   что-то неожиданное) — тоже показываем запасное меню, а не пустую страницу
  const known = ['soup', 'main', 'salad', 'drink', 'dessert'];
  const usable = dishes.filter(function (dish) {
    return known.includes(dish.category);
  });
  if (usable.length === 0) {
    dishes = fallbackMenu();
  } else {
    menuFromServer = true;
    saveMenuCache(dishes);
  }

  return dishes;
}


/* ==========================================================================
   ЛОКАЛЬНЫЙ РЕЖИМ (дополнительная функция лаб. 10)
   Если в config.js не указан API_KEY, заказы не отправляются на сервер, а сохраняются
   в localStorage этого браузера. Страница «Заказы» читает их оттуда и умеет
   просматривать, изменять и удалять. Как только ключ появится — сайт сам перейдёт на сервер.
   ========================================================================== */

const LOCAL_MODE = API_KEY === '';
const LOCAL_ORDERS_KEY = 'lunchLocalOrders';

// Читает список локальных заказов (пустой массив, если ничего нет или данные повреждены)
function readLocalOrders() {
  try {
    const list = JSON.parse(localStorage.getItem(LOCAL_ORDERS_KEY));
    return Array.isArray(list) ? list : [];
  } catch (error) {
    return [];
  }
}

function writeLocalOrders(list) {
  localStorage.setItem(LOCAL_ORDERS_KEY, JSON.stringify(list));
}

// Новый локальный заказ: добавляем номер и дату, как это сделал бы сервер
function createLocalOrder(payload) {
  const list = readLocalOrders();
  const nextId = list.reduce(function (max, order) {
    return Math.max(max, order.id);
  }, 0) + 1;

  // ★ Вместе с заказом запоминаем названия и цены блюд: список заказов покажет состав и стоимость,
  //   даже если меню с сервера в этот момент не загрузилось
  const items = [
    ['soup_id', 'soup'], ['main_course_id', 'main'], ['salad_id', 'salad'],
    ['drink_id', 'drink'], ['dessert_id', 'dessert']
  ].map(function (pair) {
    return dishes.find(function (dish) {
      return payload[pair[0]] && dish.id === payload[pair[0]] && dish.category === pair[1];
    });
  }).filter(Boolean).map(function (dish) {
    return { id: dish.id, category: dish.category, name: dish.name, price: dish.price };
  });

  const order = Object.assign({ delivery_time: null, comment: '' }, payload, {
    id: nextId,
    created_at: new Date().toISOString(),
    local_items: items
  });

  list.push(order);
  writeLocalOrders(list);
  return order;
}

// ★ Отправляет новый заказ на сервер [лаб. 8]: POST /labs/api/orders.
//   Данные уходят в теле запроса в формате JSON, поэтому вручную: JSON.stringify + заголовок Content-Type [ТЗ]
async function createOrder(payload) {
  // локальный режим: без ключа сохраняем заказ в браузере
  if (LOCAL_MODE) {
    return createLocalOrder(payload);
  }

  const response = await fetch(apiUrl('/labs/api/orders'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });

  // Сервер при ошибке присылает JSON с полем error — достаём текст ошибки, если он есть
  let data = null;
  try {
    data = await response.json();
  } catch (error) {
    data = null;
  }

  if (!response.ok) {
    throw new Error((data && data.error) || 'Сервер ответил с кодом ' + response.status);
  }

  return data;
}

/* ==========================================================================
   ЛАБ. 9: ЗАПРОСЫ К ЗАКАЗАМ (получить список, изменить, удалить)
   ========================================================================== */

// Общая функция для запросов к заказам: отправляет запрос и разбирает ответ.
// При ошибке (код 4xx/5xx) выбрасывает исключение с текстом ошибки от сервера.
async function ordersRequest(path, options) {
  const response = await fetch(apiUrl(path), options);

  let data = null;
  try {
    data = await response.json();
  } catch (error) {
    data = null;   // у некоторых ответов (например, на DELETE) тела может не быть
  }

  if (!response.ok) {
    throw new Error((data && data.error) || 'Сервер ответил с кодом ' + response.status);
  }
  return data;
}

// GET /labs/api/orders — все заказы текущего пользователя (определяется по api_key)
function loadOrders() {
  if (LOCAL_MODE) {
    return Promise.resolve(readLocalOrders());
  }
  return ordersRequest('/labs/api/orders');
}

// PUT /labs/api/orders/{id} — изменить заказ (отправляем только изменённые поля)
function updateOrder(id, changes) {
  if (LOCAL_MODE) {
    const list = readLocalOrders().map(function (order) {
      return order.id === id ? Object.assign({}, order, changes) : order;
    });
    writeLocalOrders(list);
    return Promise.resolve({ id: id });
  }
  return ordersRequest('/labs/api/orders/' + id, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(changes)
  });
}

// DELETE /labs/api/orders/{id} — удалить заказ
function deleteOrder(id) {
  if (LOCAL_MODE) {
    writeLocalOrders(readLocalOrders().filter(function (order) {
      return order.id !== id;
    }));
    return Promise.resolve({ id: id });
  }
  return ordersRequest('/labs/api/orders/' + id, { method: 'DELETE' });
}
