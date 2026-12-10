# ДОСААФ. Зачёт — план реализации

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (native) to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Собрать адаптивный сайт ДОСААФ с программой лояльности: главная, каталог 105 достижений, каталог наград, кабинет с рабочими действиями и профиль.

**Architecture:** SPA на React + TypeScript + Vite, `HashRouter`, состояние в React Context + reducer, персистенция в `localStorage` под версионированным ключом. Данные предметной области (достижения, награды, звания, квиз) — статические TypeScript-модули. Стили — CSS-модули поверх дизайн-токенов. Сборка в статику, деплой на GitHub Pages.

**Tech Stack:** React 18, TypeScript 5, Vite 5, React Router 6, Vitest, Testing Library, sharp (только для подготовки ассетов).

**Spec:** `docs/superpowers/specs/2026-12-10-dosaaf-loyalty-design.md`

## Global Constraints

- Язык интерфейса и кода данных — русский; имена в коде — английские.
- Никаких внешних CDN: шрифты, иконки и фото лежат в репозитории.
- `HashRouter`, а не `BrowserRouter`.
- Стили только на токенах из `src/styles/tokens.css`; Tailwind и UI-библиотеки не используются.
- Шрифт — Golos Text, локальные woff2, веса 400/500/700/900.
- Иконки достижений — WebP 256 и 512 px, суммарно не больше 6 МБ.
- Запрещены: тёмный фон, рамки и свечения у карточек, декоративные градиенты, капслок-надписи, нумерация вне последовательностей.
- Все интерактивные элементы имеют `hover`, `focus-visible`, `active`, `disabled`.
- `npm run build` проходит без ошибок TypeScript; `npm test` зелёный.
- Рабочие ширины: 360, 768, 1280, 1440.
- Папка `data/` в git не попадает.

## Review Focus

1. Длинные названия достижений («Снайпер на диване? Нет, на рубеже», «Пятница-развратница? Нет, тир!») на ширине 360 px не должны ломать карточку и выравнивание сетки.
2. Списание баллов при балансе ровно равном стоимости и при нехватке одного балла: баланс не уходит в минус, кнопка недоступна.
3. Повреждённый или устаревший `localStorage`: приложение стартует со стартового состояния, а не с белого экрана.
4. Неизвестный маршрут и мусорный `?category=`: редирект на главную и сброс фильтра вместо пустой страницы.
5. Модалка при `prefers-reduced-motion`: фокус-трап, закрытие по Esc, возврат фокуса, без анимации.

---

## Файловая структура

```
index.html
vite.config.ts
tsconfig.json
package.json
scripts/
  optimize-icons.mjs      конвертация 105 PNG → WebP 256/512, логотип
  fetch-photos.mjs        загрузка фото и генерация photos.ts
src/
  main.tsx  App.tsx  routes.tsx
  styles/   tokens.css base.css typography.css
  components/ui/          Button, Chip, Card, Stat, Progress, Modal, Toast, Accordion, Field, Badge, EmptyState
  components/layout/      Header, Footer, Container, Section, PageTitle
  components/modules/     AchievementCard, AchievementModal, RewardCard, RewardModal, RankLadder, QrModal, QuizCard, HistoryList
  data/                   types.ts categories.ts achievements.ts ranks.ts rewards.ts quiz.ts directions.ts photos.ts initialState.ts
  lib/                    format.ts plural.ts date.ts storage.ts
  store/                  reducer.ts selectors.ts persistence.ts AppState.tsx
  pages/                  Home.tsx Achievements.tsx Rewards.tsx Cabinet.tsx Profile.tsx Login.tsx
  assets/                 icons/ photos/ fonts/ logo.png
```

---

### Task 1: Каркас проекта и токены

**Files:**
- Create: `package.json`, `tsconfig.json`, `tsconfig.node.json`, `vite.config.ts`, `index.html`, `.nvmrc`
- Create: `src/main.tsx`, `src/App.tsx`, `src/routes.tsx`
- Create: `src/styles/tokens.css`, `src/styles/base.css`, `src/styles/typography.css`
- Create: `src/components/layout/Container.tsx`, `Section.tsx`, `Header.tsx`, `Footer.tsx` + их `.module.css`
- Create: заглушки `src/pages/*.tsx` (Home, Achievements, Rewards, Cabinet, Profile, Login) с одним `<h1>`

**Interfaces:**
- Produces: `Container({ children, className? })`, `Section({ id?, title?, lead?, children, tone? })`, `Header()`, `Footer()`, маршруты `/`, `/achievements`, `/rewards`, `/cabinet`, `/profile`, `/login`, маршрут `*` → `<Navigate to="/" replace />`.

- [ ] **Step 1: Создать `package.json`** со скриптами `dev`, `build` (`tsc -b && vite build`), `preview`, `test` (`vitest run`), `icons` (`node scripts/optimize-icons.mjs`), `photos` (`node scripts/fetch-photos.mjs`). Зависимости: `react`, `react-dom`, `react-router-dom`; dev: `vite`, `@vitejs/plugin-react`, `typescript`, `@types/react`, `@types/react-dom`, `vitest`, `jsdom`, `@testing-library/react`, `@testing-library/jest-dom`, `sharp`.
- [ ] **Step 2: Настроить `vite.config.ts`** — плагин React, `base: process.env.GITHUB_REPOSITORY ? \`/${process.env.GITHUB_REPOSITORY.split('/')[1]}/\` : '/'`, `test: { environment: 'jsdom', setupFiles: './src/test/setup.ts' }`. Создать `src/test/setup.ts` с импортом `@testing-library/jest-dom`.
- [ ] **Step 3: Написать `tokens.css`** — значения из спеки, раздел 5.2, плюс `--radius-pill: 999px`, `--radius-btn: 8px`, `--radius-modal: 4px`, `--shadow-modal: 0 24px 64px rgba(20,22,26,.18)`, `--max-w: 1280px`, `--gutter: 24px`, `--section-y: 120px`.
- [ ] **Step 4: Написать `base.css`** — reset, `body` на `--bg`/`--ink`, `:focus-visible` кольцо 2 px `--red` с отступом 2 px, `@media (prefers-reduced-motion: reduce)` отключает transition/animation, `.skip` ссылка «К содержимому», `img { display:block; max-width:100% }`, `html { scroll-behavior: smooth }` с отключением при reduced motion.
- [ ] **Step 5: Написать `typography.css`** — `@font-face` для Golos Text (файлы появятся в Task 2, до тех пор `font-family` с fallback), шкала 12/14/16/18/24/32/44/64/96, `.display` (900, −0.02em, 1.05), `.h2`, `.h3`, `.lead`, `.mono-nums` (`font-variant-numeric: tabular-nums`).
- [ ] **Step 6: Собрать каркас** — `Header` с логотипом, навигацией «Направления / Достижения / Награды» и кнопкой «Войти» (пока ведёт на `/login`), `Footer` с описанием, ссылками и пометкой «Демо-проект, данные хранятся в браузере», `routes.tsx` со всеми маршрутами и `*`.
- [ ] **Step 7: Установить и собрать.** Run: `npm install && npm run build`. Ожидается: сборка без ошибок TS, `dist/` создан.
- [ ] **Step 8: Commit.** `git add -A && git commit -m "feat: каркас проекта и дизайн-токены"`

### Task 2: Ассеты — шрифты, иконки, логотип, фото

**Files:**
- Create: `scripts/optimize-icons.mjs`, `scripts/fetch-photos.mjs`
- Create: `src/assets/fonts/*.woff2`, `src/assets/icons/*.webp`, `src/assets/logo.png`, `public/favicon.svg`
- Create: `src/data/photos.ts`

**Interfaces:**
- Produces: файлы `src/assets/icons/<slug>-256.webp` и `-512.webp`; `photos.ts` экспортирует `PHOTOS: Photo[]`, где `Photo = { id: string; src: string; alt: string; author: string; license: string; sourceUrl: string }`; логотип `src/assets/logo.png` 160×160 с прозрачностью.

- [ ] **Step 1: Скачать Golos Text** — woff2 с Google Fonts (кириллица), веса 400, 500, 700, 900 → `src/assets/fonts/`. Проверить, что каждый файл < 40 КБ.
- [ ] **Step 2: Написать `optimize-icons.mjs`** — обойти `data/Лояльность к ДОСААФ/ачивки/**/*.png`, для каждого файла сделать slug (транслит + нижний регистр, `ё→e`, пробелы → `-`), выдать WebP 256 и 512 px, качество 82, папки `src/assets/icons/`. Скрипт печатает таблицу `folder | file | slug` для ручной сверки и суммарный размер.
- [ ] **Step 3: Вырезать логотип** — из `data/Лояльность к ДОСААФ/Главный экран.png` взять область эмблемы (квадрат, верхний левый угол примерно 30..155 px), обрезать, применить круглую альфа-маску, сохранить `src/assets/logo.png` 160×160.
- [ ] **Step 4: Сделать `public/favicon.svg`** — красная пятиконечная звезда на прозрачном фоне, `viewBox="0 0 32 32"`.
- [ ] **Step 5: Написать `fetch-photos.mjs`** — загрузить 10 фото по фиксированному списку запросов (автошкола, тир, парашют, картинг, аэроклуб, кинология, радиоспорт, тактическая медицина, дрон, страйкбол) из Wikimedia Commons через API, сохранить в `src/assets/photos/` шириной 1600 px WebP, сгенерировать `src/data/photos.ts` с автором, лицензией и ссылкой на источник.
- [ ] **Step 6: Проверить бюджет.** Run: PowerShell-однострочник суммы размеров `src/assets/icons`, `src/assets/photos`, `src/assets/fonts`. Ожидается: иконки ≤ 6 МБ, фото ≤ 6 МБ, шрифты ≤ 200 КБ.
- [ ] **Step 7: Commit.** `git add src/assets src/data/photos.ts scripts public/favicon.svg && git commit -m "feat: ассеты — шрифты, иконки достижений, логотип, фото"`

### Task 3: UI-кит

**Files:**
- Create: `src/components/ui/Button.tsx`, `Chip.tsx`, `Card.tsx`, `Stat.tsx`, `Progress.tsx`, `Modal.tsx`, `Toast.tsx`, `Accordion.tsx`, `Field.tsx`, `Badge.tsx`, `EmptyState.tsx` + `.module.css`
- Create: `src/components/ui/Modal.test.tsx`
- Create: `src/store/ToastProvider.tsx`

**Interfaces:**
- Produces: `Button({ variant: 'primary'|'secondary'|'ghost'|'danger'; size?: 'sm'|'md'|'lg'; as?: 'button'|'link'; ... })`, `Chip({ active?, onClick, children })`, `Card({ as?, children, className? })`, `Stat({ value, label })`, `Progress({ value: number; label?: string })`, `Modal({ open, title, onClose, children, footer? })`, `useToast()` → `{ show(message: string): void }`, `ToastProvider`, `Accordion({ items: { id, title, content }[] })`, `Field({ label, error?, ...inputProps })`, `Badge({ tone: 'red'|'gold'|'ok'|'muted' })`, `EmptyState({ title, hint, action? })`.

- [ ] **Step 1: Написать тест модалки** (`Modal.test.tsx`): рендер с `open`, проверка `role="dialog"` и `aria-modal`, фокус уходит внутрь, Tab не выходит за пределы, Esc вызывает `onClose`, после закрытия фокус возвращается на кнопку-триггер.
- [ ] **Step 2: Запустить тест и убедиться, что падает.** Run: `npm test -- Modal` — Expected: FAIL, модуль не найден.
- [ ] **Step 3: Реализовать `Modal`** — портал в `document.body`, фокус-трап, `aria-labelledby`, блокировка скролла `body`, закрытие по клику на подложку и Esc, анимация появления отключается через `@media (prefers-reduced-motion: reduce)`.
- [ ] **Step 4: Запустить тест.** Run: `npm test -- Modal` — Expected: PASS.
- [ ] **Step 5: Реализовать остальные компоненты** с состояниями hover/focus-visible/active/disabled и стилями на токенах. Карточки — без рамок и теней, радиус 0; кнопки и чипы — пилюли/8 px.
- [ ] **Step 6: Собрать.** Run: `npm run build` — Expected: без ошибок.
- [ ] **Step 7: Commit.** `git add src/components/ui src/store/ToastProvider.tsx && git commit -m "feat: UI-кит с доступной модалкой и тостами"`

### Task 4: Данные, состояние, персистенция

**Files:**
- Create: `src/data/types.ts`, `categories.ts`, `achievements.ts`, `ranks.ts`, `rewards.ts`, `quiz.ts`, `directions.ts`, `initialState.ts`
- Create: `src/lib/format.ts`, `plural.ts`, `date.ts`, `storage.ts`
- Create: `src/store/reducer.ts`, `selectors.ts`, `persistence.ts`, `AppState.tsx`
- Test: `src/lib/plural.test.ts`, `src/store/reducer.test.ts`, `src/store/persistence.test.ts`, `src/data/achievements.test.ts`

**Interfaces:**
- Produces:
  - `type CategoryId = 'driving'|'shooting'|'sky'|'sport'|'medical'|'cyno'|'social'|'app'|'secret'`
  - `type Achievement = { id: string; title: string; condition: string; hint: string; category: CategoryId; points: number; tier: 'common'|'rare'|'secret'; secret?: boolean; icon: string }`
  - `type Rank = { level: number; title: string; min: number; max: number | null }`
  - `type Reward = { id: string; title: string; description: string; category: 'impressions'|'training'|'merch'; cost: number; maxPercent: 100|30; photoId: string }`
  - `type HistoryEntry = { id: string; date: string; title: string; place: string; amount: number; type: 'earn'|'spend' }`
  - `type AppState = { user: { name: string; email: string } | null; points: number; promo: { amount: number; expiresAt: string } | null; streak: number; unlocked: Record<string, string>; history: HistoryEntry[]; quiz: { date: string; correct: boolean | null }; interests: string[] }`
  - `type Action = { type: 'LOGIN'; name: string; email: string } | { type: 'LOGOUT' } | { type: 'EARN'; title: string; place: string; amount: number; achievementId?: string } | { type: 'SPEND'; title: string; place: string; amount: number } | { type: 'CONFIRM_VISIT'; category: CategoryId; amount: number; place: string; achievementId: string } | { type: 'ANSWER_QUIZ'; correct: boolean; amount: number } | { type: 'SET_INTERESTS'; interests: string[] } | { type: 'RESET' }`
  - `reducer(state, action): AppState`, `initialState: AppState`, `todayISO(): string`, `formatPoints(n): string`, `formatDate(iso): string`, `plural(n, one, few, many): string`, `rankByCount(count): Rank`, `nextRank(count): Rank | null`, `unlockedCount(state): number`, `canAfford(state, cost): boolean`, `nextLockedForCategory(state, categoryId): Achievement | null`, `quizForDate(iso: string): QuizQuestion`, `loadState(): AppState`, `saveState(state): void`, `useApp(): { state, dispatch }`, `AppProvider`.

- [ ] **Step 1: Написать тесты reducer** — (а) `SPEND` при балансе ровно равном сумме обнуляет баланс и добавляет запись; (б) `SPEND` больше баланса возвращает то же состояние и не уходит в минус; (в) `CONFIRM_VISIT` добавляет баллы, разблокирует переданное достижение и пишет историю; (г) `ANSWER_QUIZ` второй раз за день не начисляет; (д) первое `SPEND` разблокирует достижение `tranzhira`; (е) `RESET` возвращает `initialState`.
- [ ] **Step 2: Написать тесты персистенции** — (а) битый JSON → `initialState`; (б) объект другой версии схемы → `initialState`; (в) запись и чтение сохраняют состояние.
- [ ] **Step 3: Написать тест данных** — ровно 105 достижений, все `id` уникальны, у каждого `category` существует в `CATEGORIES`, у каждого `icon` есть файл `src/assets/icons/<icon>-256.webp`, ровно 9 категорий, 10 званий без дыр в диапазонах.
- [ ] **Step 4: Запустить тесты, убедиться в падении.** Run: `npm test` — Expected: FAIL.
- [ ] **Step 5: Заполнить `achievements.ts`** — перенести 105 достижений из `Список 105 ачивок.docx`, вручную сопоставить каждому `icon` slug из вывода скрипта Task 2; для «Критик» указать общий slug `sekretnoe-dostizhenie`; секретным поставить `secret: true`; баллы: `common` 100, `rare` 250, `secret` 500.
- [ ] **Step 6: Заполнить `ranks.ts`, `rewards.ts`, `quiz.ts`, `directions.ts`, `categories.ts`, `initialState.ts`** по спеке, разделы 6.2–6.6: 12 наград с 9 фото-ссылками (часть повторяется), 6 вопросов квиза, стартовое состояние 3450 баллов, 50 промо с датой +6 дней, серия 5, 12 открытых достижений (11 обычных + «Счастливчик»).
- [ ] **Step 7: Реализовать `lib/*` и `store/*`** — чистые функции без побочных эффектов, `persistence.ts` с проверкой `schemaVersion`.
- [ ] **Step 8: Запустить тесты.** Run: `npm test` — Expected: PASS.
- [ ] **Step 9: Commit.** `git add src/data src/lib src/store && git commit -m "feat: данные предметной области, reducer и персистенция"`

### Task 5: Главная

**Files:**
- Modify: `src/pages/Home.tsx`
- Create: `src/components/modules/RankLadder.tsx` + css, `src/components/modules/AchievementCard.tsx` + css
- Create: `src/pages/Home.module.css`
- Modify: `src/components/layout/Header.tsx` (баланс и состояние входа)

**Interfaces:**
- Consumes: `useApp()`, `ACHIEVEMENTS`, `REWARDS`, `RANKS`, `DIRECTIONS`, `PHOTOS`, `unlockedCount`, `rankByCount`.
- Produces: `AchievementCard({ achievement, unlockedAt?, size?: 'sm'|'md' })`, `RankLadder({ currentLevel, count })`.

- [ ] **Step 1: Собрать первый экран** — две колонки 7/5, заголовок, подзаголовок и кнопки из спеки 4.1, фото и три стикера с наклоном; на ширине < 900 px колонки складываются, стикеры уходят под текст в один ряд.
- [ ] **Step 2: Собрать полосу цифр** и блок «Как это работает» с нумерованными шагами.
- [ ] **Step 3: Собрать направления** — шесть карточек с фото, ссылка `/achievements?category=<id>`, ховер без «прыжка» (только смена фона и подчёркивание).
- [ ] **Step 4: Собрать шкалу званий** — 10 ступеней, текущая выделена; на мобильном горизонтальный скролл с `scroll-snap` и видимым краем следующей ступени.
- [ ] **Step 5: Собрать витрину достижений** — 8 стикеров из спеки 4.1 (4 открытых, 4 закрытых) и ссылка «Все 105».
- [ ] **Step 6: Собрать FAQ** через `Accordion` и подвал с модалкой «Источники фото».
- [ ] **Step 7: Проверить визуально.** Run: `npm run build && npm run preview` — открыть `/`, сверить с чек-листом: нет пустых ссылок, кнопка «Как это работает» скроллит, стикеры не обрезаны на 360 px.
- [ ] **Step 8: Commit.** `git add src && git commit -m "feat: главная страница"`

### Task 6: Достижения

**Files:**
- Modify: `src/pages/Achievements.tsx`
- Create: `src/components/modules/AchievementModal.tsx` + css
- Create: `src/pages/Achievements.module.css`
- Test: `src/pages/Achievements.test.tsx`

**Interfaces:**
- Consumes: `ACHIEVEMENTS`, `CATEGORIES`, `useSearchParams`, `useApp()`.
- Produces: `AchievementModal({ achievement, unlockedAt, onClose })`.

- [ ] **Step 1: Написать тест фильтра** — при `?category=shooting` в списке только достижения категории `shooting`; при `?category=мусор` фильтр сбрасывается на «Все» и страница не падает; при поиске «тир» находятся соответствующие записи.
- [ ] **Step 2: Запустить тест, убедиться в падении.** Run: `npm test -- Achievements` — Expected: FAIL.
- [ ] **Step 3: Реализовать страницу** — счётчик «Открыто N из 105», поиск, чипы категорий, переключатель секретных, сетка карточек, `EmptyState` с кнопкой сброса.
- [ ] **Step 4: Реализовать модалку достижения** — стикер 512 px, условие, подсказка, награда, дата получения; для секретных без открытия — «Условие скрыто».
- [ ] **Step 5: Запустить тест.** Run: `npm test -- Achievements` — Expected: PASS.
- [ ] **Step 6: Проверить длинные названия.** На 360 px карточки в сетке 1 колонка, заголовок переносится, кнопка «Подробнее» не уезжает; проверить «Снайпер на диване? Нет, на рубеже».
- [ ] **Step 7: Commit.** `git add src && git commit -m "feat: каталог достижений с фильтрами и поиском"`

### Task 7: Награды и списание

**Files:**
- Modify: `src/pages/Rewards.tsx`
- Create: `src/components/modules/RewardCard.tsx`, `RewardModal.tsx` + css
- Create: `src/pages/Rewards.module.css`
- Test: `src/pages/Rewards.test.tsx`

**Interfaces:**
- Consumes: `REWARDS`, `PHOTOS`, `useApp()`, `canAfford`.
- Produces: `RewardCard({ reward, points, onOpen })`, `RewardModal({ reward, points, onConfirm, onClose })`.

- [ ] **Step 1: Написать тест состояний кнопки** — при балансе меньше цены кнопка `disabled` и содержит «Не хватает N баллов»; при балансе ровно равном цене — активна; после подтверждения баланс уменьшился ровно на цену, в истории появилась запись типа `spend`.
- [ ] **Step 2: Запустить тест, убедиться в падении.** Run: `npm test -- Rewards` — Expected: FAIL.
- [ ] **Step 3: Реализовать страницу** — фильтр по трём категориям, сортировка «Сначала те, на которые хватает», карточки с бейджем процента.
- [ ] **Step 4: Реализовать модалку списания** — подтверждение с ценой и остатком, тост «Списано N баллов», при первом списании — открытие «Транжиры» с анимацией.
- [ ] **Step 5: Запустить тест.** Run: `npm test -- Rewards` — Expected: PASS.
- [ ] **Step 6: Commit.** `git add src && git commit -m "feat: каталог наград и списание баллов"`

### Task 8: Вход и защита маршрутов

**Files:**
- Modify: `src/pages/Login.tsx`, `src/routes.tsx`
- Create: `src/features/auth/RequireAuth.tsx`
- Create: `src/pages/Login.module.css`
- Test: `src/features/auth/RequireAuth.test.tsx`

**Interfaces:**
- Consumes: `useApp()`, `useLocation`, `useNavigate`.
- Produces: `RequireAuth({ children })` — при `user === null` рендерит `<Navigate to="/login" state={{ from: location.pathname }} />`; `Login` после успеха возвращает на `state.from ?? '/cabinet'`.

- [ ] **Step 1: Написать тест гарда** — без пользователя `/cabinet` уводит на `/login`; с пользователем рендерит дочерний элемент.
- [ ] **Step 2: Запустить тест, убедиться в падении.** Run: `npm test -- RequireAuth` — Expected: FAIL.
- [ ] **Step 3: Реализовать `RequireAuth` и форму входа** — e-mail, пароль, кнопка «Войти», кнопка «Войти как демо-участник», ошибка «Введи e-mail и пароль» при пустых полях, после входа — возврат по `state.from`.
- [ ] **Step 4: Подключить гард к `/cabinet` и `/profile`.**
- [ ] **Step 5: Запустить тест.** Run: `npm test -- RequireAuth` — Expected: PASS.
- [ ] **Step 6: Commit.** `git add src && git commit -m "feat: вход и защита личных маршрутов"`

### Task 9: Кабинет

**Files:**
- Modify: `src/pages/Cabinet.tsx`
- Create: `src/components/modules/QrModal.tsx`, `QuizCard.tsx`, `HistoryList.tsx` + css
- Create: `src/pages/Cabinet.module.css`

**Interfaces:**
- Consumes: `useApp()`, `rankByCount`, `nextRank`, `unlockedCount`, `quizForDate`, `DIRECTIONS`, `unlockedAchievementForCategory(state, categoryId)`.
- Produces: `QuizCard({ question, answered, correct, onAnswer })`, `QrModal({ onConfirm, onClose })`, `HistoryList({ entries, limit? })`.

- [ ] **Step 1: Собрать шапку профиля** — имя, звание, прогресс до следующего звания, баланс крупными цифрами с анимацией счёта 600 мс (отключается при reduced motion).
- [ ] **Step 2: Собрать плашку сгорания, серию из семи точек и список истории.**
- [ ] **Step 3: Собрать `QuizCard`** — вопрос дня, четыре варианта, после ответа показывается правильный и начисление 25 баллов через `ANSWER_QUIZ`; повторный ответ за день заблокирован.
- [ ] **Step 4: Собрать `QrModal`** — QR-заглушка (SVG-паттерн, без библиотеки), выбор направления, кнопка «Подтвердить визит (демо)» → `CONFIRM_VISIT` с `amount: 250` и первым закрытым достижением выбранной категории; тост об открытии; если достижений не осталось — тост «Все достижения направления уже собраны».
- [ ] **Step 5: Собрать мини-сетку ближайших достижений и быстрые ссылки.**
- [ ] **Step 6: Проверить сценарий.** Run: `npm run dev` — ответ на квиз, QR-визит, перезагрузка: баллы и достижение сохранились.
- [ ] **Step 7: Commit.** `git add src && git commit -m "feat: личный кабинет с квизом, QR-визитом и историей"`

### Task 10: Профиль

**Files:**
- Modify: `src/pages/Profile.tsx`
- Create: `src/pages/Profile.module.css`

**Interfaces:**
- Consumes: `useApp()`, `SET_INTERESTS`, `RESET`, `LOGOUT`.

- [ ] **Step 1: Собрать форму** — имя (readonly), e-mail (readonly), дата рождения, чипы интересов, сохранение через `SET_INTERESTS`.
- [ ] **Step 2: Собрать реферальный блок** — ссылка вида `https://<host>/#/login?ref=<id>`, кнопка «Скопировать» с тостом «Ссылка скопирована».
- [ ] **Step 3: Добавить сброс и выход** — «Сбросить демо» с подтверждением, «Выйти» очищает только `user`, прогресс сохраняется.
- [ ] **Step 4: Проверить.** Run: `npm run dev` — интересы сохраняются после перезагрузки и меняют порядок карточек направлений на главной.
- [ ] **Step 5: Commit.** `git add src && git commit -m "feat: профиль, интересы и реферальная ссылка"`

### Task 11: Полировка, адаптив, доступность, метаданные

**Files:**
- Modify: `src/styles/*`, `src/pages/*`, `src/components/*`
- Create: `src/hooks/usePageMeta.ts`
- Create: `src/components/layout/PhotoCreditsModal.tsx`

**Interfaces:**
- Produces: `usePageMeta({ title, description })` — ставит `<title>` и `meta[name=description]`, OG-теги.

- [ ] **Step 1: Пройти ширины 360/768/1280/1440** — убрать горизонтальный скролл (`document.documentElement.scrollWidth === clientWidth`), проверить сетки, отступы секций 48/72/120.
- [ ] **Step 2: Проверить клавиатуру** — Tab по шапке, фильтрам, карточкам; Esc закрывает все модалки; фокус возвращается на триггер.
- [ ] **Step 3: Проверить reduced motion** — при эмуляции `prefers-reduced-motion: reduce` нет анимации счёта, переходов и скролла.
- [ ] **Step 4: Подключить `usePageMeta`** на все шесть маршрутов, добавить OG-теги и `theme-color` в `index.html`.
- [ ] **Step 5: Проверить контраст** ключевых пар: `--ink` на `--bg`, `--ink-2` на `--surface`, белый на `--red`, `--gold` на `--bg`.
- [ ] **Step 6: Проверить сборку.** Run: `npm run build` — Expected: без ошибок и без предупреждений TS.
- [ ] **Step 7: Commit.** `git add src index.html && git commit -m "polish: адаптив, доступность и метаданные"`

### Task 12: Деплой и README

**Files:**
- Create: `.github/workflows/deploy.yml`, `README.md`, `.nojekyll` (в `public/`)

**Interfaces:**
- Produces: workflow, который на push в `main` собирает проект и публикует `dist` на GitHub Pages.

- [ ] **Step 1: Написать workflow** — `actions/checkout@v4`, `actions/setup-node@v4` с кэшем npm, `npm ci`, `npm run build`, `actions/upload-pages-artifact@v3`, `actions/deploy-pages@v4`, права `pages: write`, `id-token: write`, `concurrency: pages`.
- [ ] **Step 2: Написать README** — что это, стек, запуск (`npm install`, `npm run dev`), сборка, структура, откуда данные и фото, как работает демо, ограничения (данные в браузере), ссылка на спеку.
- [ ] **Step 3: Проверить сборку с base.** Run: `$env:GITHUB_REPOSITORY="user/dosaaf"; npm run build` — Expected: в `dist/index.html` пути начинаются с `/dosaaf/`.
- [ ] **Step 4: Commit.** `git add .github README.md public && git commit -m "chore: деплой на GitHub Pages и README"`

### Task 13: Финальная проверка

**Files:**
- Create: `docs/qa/2026-12-10-check.md`

- [ ] **Step 1: Прогнать тесты.** Run: `npm test` — Expected: все зелёные.
- [ ] **Step 2: Прогнать сборку.** Run: `npm run build` — Expected: успех, размер JS-gzip < 300 КБ.
- [ ] **Step 3: Снять скриншоты** на 360, 768, 1280, 1440 для главной, достижений, наград, кабинета (Playwright или ручной просмотр), сохранить в `docs/qa/` и глазами проверить вёрстку.
- [ ] **Step 4: Пройти сценарий демонстрации** из спеки 9.1 целиком, отметить каждый пункт в `docs/qa/2026-12-10-check.md`.
- [ ] **Step 5: Проверить обновление страницы** на каждом маршруте (`#/cabinet`, `#/achievements`) — 404 нет.
- [ ] **Step 6: Commit.** `git add docs/qa && git commit -m "docs: отчёт финальной проверки"`

---

## Самопроверка плана

- Покрытие спеки: все разделы 4.1–4.6 закрыты задачами 5–10; дизайн-система — 1 и 3; данные — 4; ассеты и бюджет — 2; доступность и метаданные — 11; деплой — 12; проверки — 13.
- Неопределённостей не осталось: у каждого файла, типа, действия reducer и теста есть точное имя.
- Типы согласованы: `Achievement`, `Reward`, `Rank`, `AppState`, `Action` определены в Task 4 и используются во всех последующих задачах без переименований.
- Review Focus: пункты 1–5 привязаны к тестам Task 6, 4, 4, 6, 3.
- Объём: план короче кода, который описывает; тела функций не переписаны.
