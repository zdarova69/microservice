# Документация: Миграция с FastAPI на Go

## Что было сделано

### Исходное состояние проекта

Проект представлял собой незавершённый микросервис на **Python (FastAPI)** для компании **NURI KHUJAND LLC** (оптовая торговля сельхозпродукцией). Имелись следующие проблемы:

- **`app/main.py`** — единственный эндпоинт `GET /`, который отдавал HTML-файл по жёстко захардкоженному Linux-пути (`/home/asd/Рабочий стол/...`)
- **`consumer.py` / `producer.py`** — скрипты Kafka, не интегрированные с основным приложением, с захардкоженным IP брокера `192.168.1.104:9092`
- **`gunicorn_conf.py`** — конфигурация Gunicorn (WSGI-сервер для Python)
- **`test.py`** — тест-клиент, который обращался к несуществующему эндпоинту `/students/{course}`
- **`ut.py`** — утилиты конвертации JSON, не связанные с основным приложением
- **`students.json`** — тестовые данные студентов (не относятся к сельхозпродукции)
- **`frontend/scr/`** — React-приложение с опечаткой в названии папки (`scr` вместо `src`), без конфигов Vite/Tailwind
- **`templates/`**, **`static/`** — HTML-шаблоны и статика для серверного рендеринга, дублирующие React-фронтенд

Фронтенд ожидал API-эндпоинты `/api/products` и `/api/info`, которых в бэкенде не было.

---

### Что удалено

| Файл/Папка | Причина удаления |
|---|---|
| `app/main.py` | Заменён на Go-бэкенд |
| `consumer.py` | Kafka-скрипт, не интегрирован |
| `producer.py` | Kafka-скрипт, не интегрирован |
| `gunicorn_conf.py` | Python-специфичный сервер |
| `test.py` | Тестировал несуществующие эндпоинты |
| `ut.py` | Утилиты, не связанные с проектом |
| `students.json` | Данные, не относящиеся к сельхозпродукции |
| `templates/` | HTML-шаблоны заменены React SPA |
| `static/` | CSS/JS заменены Tailwind CSS |
| `frontend/scr/` | Опечатка, пересоздано как `frontend/src/` |
| `frontend/dist/` | Старая сборка, будет пересобрана |
| `__pycache__/` | Кеш Python |

---

### Что создано

## Backend: Go + Gin

### Файл: `main.go`

Это единственный файл бэкенда. Содержит всю серверную логику.

#### Модели данных (строки 13-25)

```go
type Product struct {
    ID          int    `json:"id"`
    Name        string `json:"name"`
    Description string `json:"description"`
    Image       string `json:"image"`
    Price       string `json:"price"`
}

type CompanyInfo struct {
    Partners     string `json:"partners"`
    TonsPerMonth string `json:"tons_per_month"`
    Experience   string `json:"experience"`
}
```

- **`Product`** — товар с полями: ID, название, описание, ссылка на изображение, цена
- **`CompanyInfo`** — статистика компании: количество партнёров, тонн в месяц, лет опыта
- Теги `` `json:"..."` `` указывают Go, как именовать поля при сериализации в JSON

#### Данные продуктов (строки 27-70)

Захардкожен массив из 6 продуктов:

| ID | Продукт | Цена |
|---|---|---|
| 1 | Виноград | от 80 сомони/кг |
| 2 | Арбузы | от 15 сомони/кг |
| 3 | Дыни | от 25 сомони/кг |
| 4 | Помидоры | от 12 сомони/кг |
| 5 | Огурцы | от 10 сомони/кг |
| 6 | Лимоны | от 35 сомони/кг |

Каждый продукт имеет изображение с Unsplash.

#### Функция `main()` (строки 78-112)

```go
func main() {
    port := os.Getenv("PORT")  // Читаем порт из переменной окружения
    if port == "" {
        port = "8080"           // По умолчанию 8080
    }

    r := gin.Default()          // Создаём роутер Gin с логгером и recovery middleware
    ...
}
```

**Что происходит при запуске:**

1. **Определение порта** — берётся из переменной окружения `PORT`, по умолчанию `8080`
2. **Создание роутера Gin** — `gin.Default()` включает:
   - `Logger` — логирует каждый HTTP-запрос в консоль
   - `Recovery` — ловит паники и возвращает 500 вместо падения сервера
3. **Настройка CORS** — разрешает запросы с `localhost:5173` (Vite dev server) и `localhost:3000`
4. **Регистрация API-маршрутов** — три эндпоинта в группе `/api`
5. **Раздача фронтенда** — если существует папка `frontend/dist/`, сервер отдаёт статику из неё
6. **Запуск сервера** — слушает на указанном порту

#### CORS Middleware (строки 86-91)

```go
r.Use(cors.New(cors.Config{
    AllowOrigins:     []string{"http://localhost:5173", "http://localhost:3000"},
    AllowMethods:     []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"},
    AllowHeaders:     []string{"Origin", "Content-Type", "Authorization"},
    AllowCredentials: true,
}))
```

**Зачем нужен CORS:** В режиме разработки фронтенд (порт 5173) и бэкенд (порт 8080) — это разные origins. Браузер по умолчанию блокирует cross-origin запросы. CORS middleware добавляет нужные заголовки, чтобы браузер разрешал эти запросы.

#### API-эндпоинты (строки 93-98, 115-140)

**`GET /api/products`** — возвращает список всех продуктов:

```json
{
  "products": [
    {"id": 1, "name": "Виноград", "description": "...", "image": "...", "price": "..."},
    ...
  ]
}
```

**`GET /api/products/:id`** — возвращает один продукт по ID:

- Парсит `:id` из URL с помощью `strconv.Atoi`
- Если ID некорректный — возвращает `400 Bad Request`
- Если продукт не найден — возвращает `404 Not Found`
- Если найден — возвращает JSON продукта

**`GET /api/info`** — возвращает информацию о компании:

```json
{
  "partners": "100+",
  "tons_per_month": "1000+",
  "experience": "15+"
}
```

#### Раздача фронтенда (строки 100-107)

```go
if _, err := os.Stat("./frontend/dist"); err == nil {
    r.Static("/assets", "./frontend/dist/assets")
    r.StaticFile("/favicon.ico", "./frontend/dist/favicon.ico")
    r.NoRoute(func(c *gin.Context) {
        c.File("./frontend/dist/index.html")
    })
}
```

**Как работает:**
1. Проверяет, существует ли папка `frontend/dist/` (создаётся после `npm run build`)
2. Если да — раздаёт JS/CSS бандлы из `/assets`
3. `NoRoute` — любой неизвестный маршрут (кроме `/api/*`) отдаёт `index.html` — это нужно для client-side роутинга React

### Файл: `go.mod`

```
module nuri-khujand
go 1.21
```

Зависимости:
- **`github.com/gin-gonic/gin`** — веб-фреймворк (аналог FastAPI для Go)
- **`github.com/gin-contrib/cors`** — CORS middleware для Gin

---

## Frontend: React + Vite + Tailwind CSS

### Файл: `frontend/src/main.jsx`

Точка входа React-приложения:

```jsx
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
```

Рендерит компонент `<App />` в DOM-элемент с `id="root"` (из `index.html`).

### Файл: `frontend/src/App.jsx`

Главный и единственный компонент. Содержит весь UI.

#### State (состояние)

```jsx
const [products, setProducts] = useState([]);           // Массив продуктов
const [companyInfo, setCompanyInfo] = useState({...});   // Инфо о компании
const [scrolled, setScrolled] = useState(false);         // Прокрутка страницы
```

#### useEffect — загрузка данных (строки 13-27)

При первом рендере выполняются два запроса к Go-бэкенду:

```jsx
fetch('/api/products')    // Получаем список продуктов
fetch('/api/info')        // Получаем информацию о компании
```

Также устанавливается слушатель прокрутки — когда пользователь прокрутил > 50px, навбар меняет стиль (из прозрачного на белый).

#### Секции страницы

| Секция | Описание |
|---|---|
| **Navigation** | Фиксированный навбар с логотипом (иконка Leaf) и ссылками. Становится белым при прокрутке |
| **Hero** | Полноэкранная секция с фоновым изображением поля (Unsplash), затемнением, названием компании и кнопкой CTA |
| **About** | Описание компании + 3 карточки статистики (партнёры, тонны/месяц, опыт) — данные с бэкенда |
| **Products** | Сетка карточек продуктов (3 колонки на десктопе). Каждая карточка: фото, название, описание, цена, кнопка |
| **Contact** | Зелёный фон, 3 блока: телефон, email, адрес — с иконками Lucide |
| **Footer** | Копирайт |

#### Hover-эффекты

- Карточки продуктов: при наведении изображение увеличивается на 10% (`group-hover:scale-110`)
- Навигационные ссылки: меняют цвет при наведении
- Карточки статистики: усиливается тень (`hover:shadow-xl`)

### Файл: `frontend/vite.config.js`

```js
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
    },
  },
});
```

**Proxy** — ключевая настройка для разработки. Когда фронтенд делает запрос к `/api/products`, Vite перенаправляет его на `http://localhost:8080/api/products` (Go-бэкенд). Это позволяет:
- Фронтенду и бэкенду работать на разных портах
- Избежать проблем с CORS в dev-режиме
- Использовать одинаковые пути в dev и prod

### Файл: `frontend/tailwind.config.js`

Конфигурация Tailwind CSS:
- **`content`** — указывает, где искать CSS-классы для tree-shaking (удаления неиспользуемых стилей)
- **`animation.fade-in`** — кастомная анимация для заголовка Hero-секции (плавное появление снизу)

### Файл: `frontend/postcss.config.js`

PostCSS-плагины:
- **`tailwindcss`** — преобразует директивы `@tailwind` в реальный CSS
- **`autoprefixer`** — добавляет вендорные префиксы (`-webkit-`, `-moz-`) для кроссбраузерности

### Файл: `frontend/src/index.css`

```css
@tailwind base;        /* Нормализация стилей (reset) */
@tailwind components;  /* Компонентные классы Tailwind */
@tailwind utilities;   /* Утилитарные классы (text-lg, bg-green-600 и т.д.) */

html { scroll-behavior: smooth; }  /* Плавная прокрутка по якорным ссылкам */
```

---

## Как всё работает вместе

### Режим разработки (Development)

```
┌─────────────┐    proxy /api/*    ┌──────────────┐
│  Vite Dev   │ ──────────────────→│  Go Backend  │
│  :5173      │                    │  :8080       │
│  (React)    │←───────────────────│  (Gin)       │
└─────────────┘    JSON response   └──────────────┘
      ↑
   Браузер
```

1. Запускаете Go-бэкенд: `go run main.go` — слушает на порту 8080
2. Запускаете Vite: `cd frontend && npm run dev` — слушает на порту 5173
3. Открываете `http://localhost:5173` в браузере
4. Vite отдаёт HTML/JS/CSS с горячей перезагрузкой (HMR)
5. Запросы к `/api/*` проксируются на Go-бэкенд через Vite proxy

### Режим продакшена (Production)

```
┌──────────────────────────────┐
│       Go Backend :8080       │
│                              │
│  /api/*  → JSON responses    │
│  /*      → frontend/dist/    │
└──────────────────────────────┘
         ↑
      Браузер
```

1. Собираете фронтенд: `cd frontend && npm run build` — создаёт `frontend/dist/`
2. Запускаете Go: `go run main.go`
3. Go-сервер сам раздаёт и API, и фронтенд с одного порта

---

## Структура файлов проекта

```
microservice/
├── main.go                    # Go-бэкенд: модели, хендлеры, роутинг, сервер
├── go.mod                     # Зависимости Go (gin, cors)
├── go.sum                     # Контрольные суммы зависимостей
├── frontend/
│   ├── src/
│   │   ├── App.jsx            # Главный React-компонент (весь UI)
│   │   ├── main.jsx           # Точка входа React
│   │   └── index.css          # Tailwind CSS директивы
│   ├── index.html             # HTML-шаблон (корневой div#root)
│   ├── package.json           # npm-зависимости
│   ├── package-lock.json      # Lock-файл npm
│   ├── vite.config.js         # Конфигурация Vite (proxy, plugins)
│   ├── tailwind.config.js     # Конфигурация Tailwind (content, animations)
│   └── postcss.config.js      # PostCSS плагины
└── README.md                  # Краткая документация и инструкции запуска
```

---

## Технологии

| Слой | Было (Python) | Стало (Go) |
|---|---|---|
| **Веб-фреймворк** | FastAPI | Gin |
| **HTTP-сервер** | Uvicorn + Gunicorn | Встроенный в Go (net/http) |
| **Сериализация** | Pydantic | Struct tags (`json:"..."`) |
| **Фронтенд** | React (сломанная структура) | React (исправленная структура) |
| **Стили** | Inline CSS + Tailwind (не работал) | Tailwind CSS (настроен) |
| **Сборка** | Vite (без конфигов) | Vite (с proxy и конфигами) |
| **Dev proxy** | Не было | Vite proxy → Go |
