# 🐾 Pawly: адопція тварин

Фінальний проєкт (лабораторна робота №12). Тема для підгрупи 9: **Pet Adoption**.

Pawly — односторінковий застосунок притулку. У ньому можна:
- переглянути каталог собак і котів;
- знайти тварину за назвою, країною чи характером;
- відфільтрувати й відсортувати каталог;
- зберегти тварин в обране;
- подати заявку на адопцію й керувати своїми заявками.

**Демо:** https://maksimkir.github.io/lab12/

Інтерфейс зроблено **mobile first**:
- на телефоні є нижня панель вкладок, sticky-кнопка «Подати заявку», фото можна гортати свайпом, а фільтри згортаються;
- з планшета навігація переїжджає в header, каталог стає сіткою на 2, 3 або 4 колонки.

---

## Предметна область

| Сутність | Джерело | Опис |
| --- | --- | --- |
| **Pet** (порода собаки або кота) | TheDogAPI `/breeds`, TheCatAPI `/breeds` | Назва, опис, походження, тривалість життя, вага, розмір, характер, оцінки рис (для котів) |
| **PetImage** | `/images/search?breed_ids=` | Галерея фото конкретної породи. Пов'язана з Pet через `breed_ids` |
| **AdoptionApplication** | `POST /posts/add` (DummyJSON) | Заявка на адопцію з контактами, умовами утримання, датою знайомства й мотивацією |
| Обране, профіль заявника, налаштування | Zustand + `localStorage` | Дані, якими володіє клієнт (client-owned) |

Два API порід мають різний формат: у собак `id` числовий, у котів рядковий, і поля відрізняються. Repository нормалізує обидва формати в одну доменну модель `Pet` з id виду `dog-1` або `cat-abys`.

## Технології

- **React 19**, **TypeScript** (strict), **Vite 8**, Node **22.22+**
- **React Router 8**, Data Mode: `createBrowserRouter`, loaders, lazy routes
- **TanStack Query 5** для server state (+ Devtools у dev-режимі)
- **Zustand 5** + `persist` для client state
- **React Hook Form** + **Zod 4** + `@hookform/resolvers` для форм і валідації
- **SCSS + BEM**: CSS-змінні для теми, міксини для breakpoints
- **Vitest** для unit-тестів, **ESLint** (typescript-eslint, react-hooks)

## Запуск

```bash
npm install
npm run dev        # http://localhost:5173
```

Скопіюйте `.env.example` у `.env` і вставте безкоштовні ключі TheDogAPI / TheCatAPI (без них API відповідає 403). Адреси API мають значення за замовчуванням.

| Команда | Що робить |
| --- | --- |
| `npm run dev` | dev-сервер |
| `npm run build` | перевірка типів (`tsc -b`) і production-збірка |
| `npm run lint` | ESLint |
| `npm test` | unit-тести (Vitest) |
| `npm run preview` | перегляд production-збірки |

### Змінні оточення (`.env.example`)

| Змінна | За замовчуванням |
| --- | --- |
| `VITE_DOG_API_URL` | `https://api.thedogapi.com/v1` |
| `VITE_CAT_API_URL` | `https://api.thecatapi.com/v1` |
| `VITE_DOG_API_KEY`, `VITE_CAT_API_KEY` | порожньо. **Потрібні**: без ключа API відповідає 403. Безкоштовний ключ — на https://thedogapi.com і https://thecatapi.com |
| `VITE_ADOPTION_API_URL` | `https://dummyjson.com` |

## Маршрути

| Шлях | Сторінка | Параметри |
| --- | --- | --- |
| `/` | Головна: вступ, швидкі переходи, підбірка «Довгожителі» | — |
| `/pets` | Каталог | query: `species` (all/dog/cat), `q`, `size`, `sort`, `page` |
| `/pets/:petId` | Деталі тварини + галерея | route param `petId` |
| `/adopt/:petId` | Форма заявки на адопцію | route param `petId` |
| `/favorites` | Обране | — |
| `/applications` | Мої заявки | query: `status` (submitted/withdrawn) |
| `/profile` | Профіль заявника | — |
| `*` | 404 | — |

Фільтри каталогу зберігаються в URL. Тому посиланням `/pets?species=cat&size=small&sort=lifespan-desc` можна поділитися, а кнопка «Назад» повертає попередній стан фільтрів.

## Архітектура (feature-first)

```
src/
├── app/                       # збирання застосунку
│   ├── router.tsx             # маршрути, loaders (prefetch), lazy routes
│   ├── queryClient.ts         # QueryClient і глобальна політика retry/staleTime
│   ├── AppProviders.tsx       # QueryClientProvider + Devtools
│   └── layout/AppLayout.tsx   # header, нижня навігація, toasts, progress
├── features/
│   ├── pets/                  # каталог (server state)
│   │   ├── api/               # dto.ts, mappers.ts, petRepository.ts
│   │   ├── model/             # types, catalog.ts (filter/sort/paginate), petQueries.ts, usePets, usePet, useCatalogParams
│   │   ├── ui/                # PetCard, PetGrid, CatalogFilters, PetGallery, TraitBars
│   │   └── pages/             # PetsPage, PetDetailsPage
│   ├── adoption/              # заявки: mutation + client-owned історія
│   │   ├── api/adoptionRepository.ts
│   │   ├── model/             # schema (Zod), applicationsStore, useSubmitApplication
│   │   ├── ui/                # AdoptionForm, ApplicationCard
│   │   └── pages/             # AdoptPage, ApplicationsPage
│   ├── favorites/             # favoritesStore, FavoriteButton, FavoritesPage
│   ├── profile/               # profileStore, schema, ProfilePage
│   └── preferences/           # тема й вигляд каталогу (persist), ThemeToggle
├── pages/                     # сторінки без власної фічі: Home, NotFound, RouteError
└── shared/                    # не залежить від фіч
    ├── api/                   # httpClient (фабрика), errors (ApiError), config
    ├── model/                 # toastStore, налаштування persist
    ├── ui/                    # StatusMessage, Pagination, ConfirmDialog, FormField, Chip, SmartImage, ToastContainer
    ├── hooks/ lib/            # useDebouncedValue, format, pagination
    └── styles/                # токени теми, міксини, BEM-блоки button/field
```

Правило залежностей: `shared` не імпортує з `features`. Фічі можуть використовувати одна одну лише через публічні хуки й компоненти: наприклад, `adoption` бере `usePet` з `pets`.

### Потік даних (API → UI)

```
TheDogAPI / TheCatAPI
   │  fetch (httpClient: URL, заголовки, x-api-key, ApiError)
   ▼
petRepository        DTO → Pet (mappers): нормалізація, розбір "10 - 12 years", id dog-1/cat-abys
   │
   ▼
petQueries           query keys + queryOptions (staleTime, initialData)
   │
   ▼
usePets / usePet     useQueries / useQuery → кеш TanStack Query
   │
   ▼
catalog.ts           filter → sort → paginate (чисті функції, параметри з URL)
   │
   ▼
PetsPage / PetGrid / PetCard
```

Компоненти не викликають `fetch` і не знають endpoint-ів та формату DTO. HTTP-логіка живе в `shared/api/httpClient.ts`, доменна логіка запитів — у repository.

## Server state і client state

| Дані | Де живуть | Чому |
| --- | --- | --- |
| Список порід, деталі, галерея | **TanStack Query** | Належать серверу, потребують кешу, станів loading/error, retry, prefetch |
| Подання заявки | **TanStack Query `useMutation`** | Серверна операція зі станами pending/error/success |
| Фільтри, сортування, сторінка каталогу | **URL (query params)** | Мають бути у посиланні й працювати з кнопкою «Назад» |
| Обране (лише id) | **Zustand + persist** | Належить клієнту. Дані тварин не дублюються: їх беремо з кешу Query за id |
| Мої заявки | **Zustand + persist** | Сервер підтверджує подання й видає номер, але не повертає заявки назад, тож історія належить клієнту |
| Профіль заявника | **Zustand + persist** | Автозаповнення форми заявки |
| Тема, вигляд каталогу (сітка/список) | **Zustand + persist** (`partialize`) | UI-налаштування користувача |
| Відкрита панель фільтрів, toasts | **Zustand без persist** | Тимчасовий UI state |
| Значення полів форм | **React Hook Form** | Локальний стан форми |

Чому server state не в Zustand: TanStack Query сам вирішує, коли дані застаріли, дедуплікує запити, скасовує їх через `AbortSignal`, повторює після помилки й ділиться кешем між сторінками. Якби копія даних лежала в Zustand, її довелося б синхронізувати вручну.

### Організація запитів

- **Ключі** (`petKeys`): `['pets','list',species]`, `['pets','detail',id]`, `['pets','detail',id,'images']`. Ієрархія дозволяє інвалідувати все одразу (`['pets']`) або точково.
- **`staleTime`**: 1 год для порід (майже не змінюються), 10 хв для фото, 5 хв за замовчуванням.
- **`retry`**: автоматично повторюються лише мережеві помилки, 5xx і 429, з експоненційною затримкою. 404 не повторюється. Mutation не повторюється автоматично, щоб не створити дублікат заявки. Для повтору є кнопка «Надіслати ще раз», вона бере ті самі `variables`.
- **`initialData`**: сторінка деталей бере тварину з уже завантаженого списку, тож перехід миттєвий і без запиту.
- **`useQueries` + `combine`**: для «Усі» паралельно йдуть два запити. Якщо впав один вид, показуються дані іншого й компактна помилка з повтором лише запиту, що впав.

## Стани UI

Кожен асинхронний блок має окремі стани:
- **loading**: скелетони карток, спінер, прогрес-бар навігації;
- **error**: зрозуміле повідомлення з `getErrorMessage` і кнопка «Спробувати ще»;
- **empty**: «Нікого не знайдено» з кнопкою «Скинути фільтри», порожнє обране, немає заявок;
- **success**: toast після дії, позначка «Заявку вже подано».

Під час подання заявки поля форми й кнопка заблоковані, а на кнопці спінер і текст «Надсилаємо заявку…». Неіснуючий `petId` показує окремий стан «Тварину не знайдено», а не загальну помилку.

## Форми та валідація

1. **Заявка на адопцію** (`/adopt/:petId`) — доменна операція (POST). Zod-схема перевіряє:
   - ім'я: лише літери;
   - email і телефон: формат, ≥10 цифр;
   - дату знайомства: не в минулому і не пізніше ніж через 60 днів;
   - мотивацію: 30–1000 символів;
   - обов'язкову згоду з умовами;
   - **залежне поле**: якщо є інші тварини, потрібен їх опис (`superRefine`).
2. **Профіль заявника** (`/profile`) з тими самими правилами для контактів. Схеми полів спільні.

Помилки показуються біля полів і зв'язані з ними через `aria-describedby` та `aria-invalid`.

## Розширення (понад мінімум)

1. **Lazy routes**: кожна сторінка, крім головної, завантажується окремим chunk.
2. **Prefetch**:
   - loaders маршрутів неблокуюче запускають `prefetchQuery`;
   - картка префетчить галерею при наведенні, фокусі чи дотику.
3. **Dependent query**: галерея вмикається (`enabled`) лише після отримання даних тварини.
4. **Persist UI-налаштувань**: тема (світла / темна / системна) і вигляд каталогу. Через `partialize` тимчасовий стан не зберігається.
5. **Unit-тести** (Vitest): фільтрація, сортування, пагінація, маппери DTO, Zod-схема заявки — 19 тестів.
6. **CI/CD**: GitHub Actions запускає lint, тести й build, потім деплоїть на GitHub Pages.
7. **Доступність**:
   - skip-link, `aria-live` для toasts і лічильників;
   - нативний `<dialog>` замість `confirm`;
   - зони дотику ≥44px, `prefers-reduced-motion`.

## Деплой

GitHub Actions (`.github/workflows/deploy.yml`) на кожен push у `main`:
1. Встановлює залежності, запускає `lint`, `test`, `build`. Під час збірки `BASE_PATH=/<repo>/`, і router бере `basename` з `import.meta.env.BASE_URL`.
2. Копіює `index.html` у `404.html`, щоб пряме відкриття `/lab12/pets/dog-1` працювало на GitHub Pages.
3. Публікує `dist` через `actions/deploy-pages`.

Одноразове налаштування:
- **Settings → Pages → Source: GitHub Actions**;
- **Settings → Secrets and variables → Actions**: секрети `VITE_DOG_API_KEY` і `VITE_CAT_API_KEY` (підставляються під час збірки). Ключ потрапляє в клієнтський бандл, як і будь-який ключ фронтенд-застосунку, тому використовуються безкоштовні ключі без доступу до платних функцій.

## Обмеження навчальних API

- TheDogAPI і TheCatAPI віддають каталог **порід**, тож у застосунку «тварина» — це порода. Пошук, фільтрація, сортування й пагінація працюють на клієнті над кешованим списком: API не підтримує їх на сервері, а повний список невеликий (~240 записів).
- DummyJSON лише симулює створення запису. Тому історію заявок застосунок зберігає сам, а сервер видає номер заявки.
