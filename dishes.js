/* ==========================================================================
   dishes.js — МАССИВ С БЛЮДАМИ (лаб. 4–5) [ТЗ: массив хранится в отдельном js-файле]
   Каждое блюдо — объект со свойствами:
     keyword  — название на латинице, УНИКАЛЬНОЕ для каждого блюда
     name     — название для людей
     price    — цена в рублях (число)
     category — категория: 'soup' | 'main' | 'salad' | 'drink' | 'dessert'
     count    — вес или объём (строка с единицей измерения)
     image    — ссылка на фото
     kind     — ★ ЛАБ. 5: значение для фильтра. Совпадает с data-kind кнопки-фильтра в lunch.html:
                суп / главное / салат: fish (рыбное), meat (мясное), veg (вегетарианское)
                напиток: cold (холодный), hot (горячий)
                десерт: small / medium / large (размер порции)
   По ТЗ в каждой категории 6 блюд, и представлены все kind в нужном количестве
   (например, у супов 2 fish + 2 meat + 2 veg; у салатов 1 fish + 1 meat + 4 veg).
   Блюда НАРОЧНО записаны не по алфавиту: порядок наводит render.js командой sort().
   ========================================================================== */

const localDishes = [

  /* ---------- СУПЫ ---------- */
  {
    id: 1,
    keyword: 'pumpkin-cream-soup',
    name: 'Крем-суп из тыквы',
    price: 210,
    category: 'soup',
    count: '300 г',
    image: 'https://images.unsplash.com/photo-1605034997426-399051e3f7ae?auto=format&fit=crop&w=600&h=530&q=70',
    kind: 'veg'
  },
  {
    id: 2,
    keyword: 'vegetable-puree-soup',
    name: 'Овощной суп-пюре',
    price: 180,
    category: 'soup',
    count: '320 г',
    image: 'https://images.unsplash.com/photo-1544681280-d25a782adc9b?auto=format&fit=crop&w=600&h=530&q=70',
    kind: 'veg'
  },
  {
    id: 3,
    keyword: 'seafood-soup',
    name: 'Суп с морепродуктами',
    price: 340,
    category: 'soup',
    count: '330 г',
    image: 'https://images.unsplash.com/photo-1571167366136-b57e07761625?auto=format&fit=crop&w=600&h=530&q=70',
    kind: 'fish'
  },
  {
    id: 4,
    keyword: 'crab-cream-soup',
    name: 'Крем-суп с крабом',
    price: 360,
    category: 'soup',
    count: '300 г',
    image: 'https://images.unsplash.com/photo-1571809839227-b2ac3d261257?auto=format&fit=crop&w=600&h=530&q=70',
    kind: 'fish'
  },
  {
    id: 5,
    keyword: 'chicken-noodle-soup',
    name: 'Куриный суп с лапшой',
    price: 230,
    category: 'soup',
    count: '350 г',
    image: 'https://images.unsplash.com/photo-1470324161839-ce2bb6fa6bc3?auto=format&fit=crop&w=600&h=530&q=70',
    kind: 'meat'
  },
  {
    id: 6,
    keyword: 'beef-soup',
    name: 'Домашний суп с говядиной',
    price: 260,
    category: 'soup',
    count: '350 г',
    image: 'https://images.unsplash.com/photo-1608500218987-0f2b3be34b47?auto=format&fit=crop&w=600&h=530&q=70',
    kind: 'meat'
  },

  /* ---------- ГЛАВНЫЕ БЛЮДА ---------- */
  {
    id: 7,
    keyword: 'salmon-with-tomato-salsa',
    name: 'Филе лосося с томатной сальсой',
    price: 420,
    category: 'main',
    count: '260 г',
    image: 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&w=600&h=530&q=70',
    kind: 'fish'
  },
  {
    id: 8,
    keyword: 'baked-trout',
    name: 'Запечённая форель',
    price: 390,
    category: 'main',
    count: '250 г',
    image: 'https://images.unsplash.com/photo-1510130387422-82bed34b37e9?auto=format&fit=crop&w=600&h=530&q=70',
    kind: 'fish'
  },
  {
    id: 9,
    keyword: 'cutlets-with-mashed-potatoes',
    name: 'Котлеты с картофельным пюре',
    price: 310,
    category: 'main',
    count: '300 г',
    image: 'https://images.unsplash.com/photo-1652690772758-45df96e11c50?auto=format&fit=crop&w=600&h=530&q=70',
    kind: 'meat'
  },
  {
    id: 10,
    keyword: 'grilled-beef-steak',
    name: 'Стейк из говядины гриль',
    price: 560,
    category: 'main',
    count: '250 г',
    image: 'https://images.unsplash.com/photo-1594041680534-e8c8cdebd659?auto=format&fit=crop&w=600&h=530&q=70',
    kind: 'meat'
  },
  {
    id: 11,
    keyword: 'homemade-pasta',
    name: 'Паста по-домашнему',
    price: 295,
    category: 'main',
    count: '280 г',
    image: 'https://images.unsplash.com/photo-1551892374-ecf8754cf8b0?auto=format&fit=crop&w=600&h=530&q=70',
    kind: 'veg'
  },
  {
    id: 12,
    keyword: 'mac-and-cheese',
    name: 'Макароны с сыром',
    price: 240,
    category: 'main',
    count: '300 г',
    image: 'https://images.unsplash.com/photo-1667499989723-c4ab9549d63c?auto=format&fit=crop&w=600&h=530&q=70',
    kind: 'veg'
  },

  /* ---------- САЛАТЫ И СТАРТЕРЫ ---------- */
  {
    id: 13,
    keyword: 'shrimp-salad',
    name: 'Салат с креветками',
    price: 380,
    category: 'salad',
    count: '220 г',
    image: 'https://images.unsplash.com/photo-1551248429-40975aa4de74?auto=format&fit=crop&w=600&h=530&q=70',
    kind: 'fish'
  },
  {
    id: 14,
    keyword: 'chicken-lettuce-salad',
    name: 'Салат с курицей и листьями',
    price: 290,
    category: 'salad',
    count: '240 г',
    image: 'https://images.unsplash.com/photo-1512852939750-1305098529bf?auto=format&fit=crop&w=600&h=530&q=70',
    kind: 'meat'
  },
  {
    id: 15,
    keyword: 'greek-salad',
    name: 'Греческий салат',
    price: 250,
    category: 'salad',
    count: '230 г',
    image: 'https://images.unsplash.com/photo-1607532941433-304659e8198a?auto=format&fit=crop&w=600&h=530&q=70',
    kind: 'veg'
  },
  {
    id: 16,
    keyword: 'caprese-salad',
    name: 'Салат «Капрезе»',
    price: 270,
    category: 'salad',
    count: '200 г',
    image: 'https://images.unsplash.com/photo-1769458313937-b5ad8f84942e?auto=format&fit=crop&w=600&h=530&q=70',
    kind: 'veg'
  },
  {
    id: 17,
    keyword: 'green-vegetable-salad',
    name: 'Овощной салат с зеленью',
    price: 190,
    category: 'salad',
    count: '220 г',
    image: 'https://images.unsplash.com/photo-1546793665-c74683f339c1?auto=format&fit=crop&w=600&h=530&q=70',
    kind: 'veg'
  },
  {
    id: 18,
    keyword: 'tomato-cucumber-salad',
    name: 'Салат из томатов и огурцов',
    price: 180,
    category: 'salad',
    count: '210 г',
    image: 'https://images.unsplash.com/photo-1606735584785-1848fdcaea57?auto=format&fit=crop&w=600&h=530&q=70',
    kind: 'veg'
  },

  /* ---------- НАПИТКИ ---------- */
  {
    id: 19,
    keyword: 'grapefruit-soda',
    name: 'Грейпфрутовая содовая',
    price: 120,
    category: 'drink',
    count: '300 мл',
    image: 'https://images.unsplash.com/photo-1583073600538-f219abfb20bc?auto=format&fit=crop&w=600&h=530&q=70',
    kind: 'cold'
  },
  {
    id: 20,
    keyword: 'green-smoothie',
    name: 'Зелёный смузи',
    price: 160,
    category: 'drink',
    count: '300 мл',
    image: 'https://images.unsplash.com/photo-1588465967258-636b1c445f4e?auto=format&fit=crop&w=600&h=530&q=70',
    kind: 'cold'
  },
  {
    id: 21,
    keyword: 'homemade-lemonade',
    name: 'Домашний лимонад',
    price: 110,
    category: 'drink',
    count: '300 мл',
    image: 'https://images.unsplash.com/photo-1606943932434-2f21e1c54ef2?auto=format&fit=crop&w=600&h=530&q=70',
    kind: 'cold'
  },
  {
    id: 22,
    keyword: 'tea-in-glass-cup',
    name: 'Чай в стеклянной чашке',
    price: 90,
    category: 'drink',
    count: '250 мл',
    image: 'https://images.unsplash.com/photo-1573784540576-21ddeff9479b?auto=format&fit=crop&w=600&h=530&q=70',
    kind: 'hot'
  },
  {
    id: 23,
    keyword: 'latte',
    name: 'Латте',
    price: 160,
    category: 'drink',
    count: '250 мл',
    image: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=600&h=530&q=70',
    kind: 'hot'
  },
  {
    id: 24,
    keyword: 'hot-chocolate',
    name: 'Горячий шоколад',
    price: 140,
    category: 'drink',
    count: '250 мл',
    image: 'https://images.unsplash.com/photo-1637572815755-c4b80092dce1?auto=format&fit=crop&w=600&h=530&q=70',
    kind: 'hot'
  },

  /* ---------- ДЕСЕРТЫ ---------- */
  {
    id: 25,
    keyword: 'macarons',
    name: 'Макаронс (3 шт.)',
    price: 190,
    category: 'dessert',
    count: '60 г',
    image: 'https://images.unsplash.com/photo-1558024920-b41e1887dc32?auto=format&fit=crop&w=600&h=530&q=70',
    kind: 'small'
  },
  {
    id: 26,
    keyword: 'panna-cotta',
    name: 'Панна-котта с клубникой',
    price: 170,
    category: 'dessert',
    count: '120 г',
    image: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=600&h=530&q=70',
    kind: 'small'
  },
  {
    id: 27,
    keyword: 'tiramisu',
    name: 'Тирамису в стакане',
    price: 210,
    category: 'dessert',
    count: '130 г',
    image: 'https://images.unsplash.com/photo-1766232333746-b0a2697d6d0d?auto=format&fit=crop&w=600&h=530&q=70',
    kind: 'small'
  },
  {
    id: 28,
    keyword: 'blueberry-cheesecake',
    name: 'Чизкейк с черникой',
    price: 260,
    category: 'dessert',
    count: '150 г',
    image: 'https://images.unsplash.com/photo-1702925614886-50ad13c88d3f?auto=format&fit=crop&w=600&h=530&q=70',
    kind: 'medium'
  },
  {
    id: 29,
    keyword: 'chocolate-brownie',
    name: 'Брауни с шоколадом',
    price: 220,
    category: 'dessert',
    count: '140 г',
    image: 'https://images.unsplash.com/photo-1636743715220-d8f8dd900b87?auto=format&fit=crop&w=600&h=530&q=70',
    kind: 'medium'
  },
  {
    id: 30,
    keyword: 'chocolate-cake',
    name: 'Шоколадный торт с вишней',
    price: 520,
    category: 'dessert',
    count: '450 г',
    image: 'https://images.unsplash.com/photo-1606890737304-57a1ca8a5b62?auto=format&fit=crop&w=600&h=530&q=70',
    kind: 'large'
  }
];
