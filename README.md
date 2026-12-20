# Webster — портал онлайн-курсов по веб-разработке

Лабораторная работа №4 по дисциплине «Проектирование и разработка Web-приложений».
Выполнила: Сарсимбаева Сабрина, группа 26-ВТТ-2.

Клиент сделан по макету Webster из Figma (ЛР1). Он берёт курсы с REST API (ЛР3) и отправляет заявки, которые сохраняются в базе данных.

## Ссылки

- Сайт (GitHub Pages): https://USERNAME.github.io/webster/
- API (Render): https://webster-api.onrender.com/api/courses

## Структура проекта

```
webster/
├── docs/                 клиент (публикуется на GitHub Pages)
│   ├── index.html        семантическая разметка: header, main, section, article, footer
│   ├── css/style.css     стили по UI-kit, адаптив до 375 px
│   ├── js/config.js      адрес API (локальный или публичный)
│   ├── js/app.js         fetch, async/await, отрисовка карточек, форма, тосты
│   └── images/           иконка сайта
├── server/               REST API на Express + SQLite
│   ├── server.js
│   ├── db.js
│   ├── schema.sql
│   ├── package.json
│   └── .env.example
└── README.md
```

## API

Базовый адрес: `https://webster-api.onrender.com/api`

| Метод | Путь | Описание |
|-------|------|----------|
| GET | /courses | список всех курсов |
| GET | /courses/:id | один курс |
| POST | /courses | добавить курс (нужен заголовок `x-api-key`) |
| DELETE | /courses/:id | удалить курс (нужен заголовок `x-api-key`) |
| GET | /categories | список категорий |
| POST | /applications | заявка на курс: `{ name, email, message, course_id }` |
| GET | /applications/count | количество заявок в базе |

Пример заявки:

```
POST /api/applications
Content-Type: application/json

{ "name": "Анна", "email": "anna@mail.ru", "message": "Хочу учиться", "course_id": 2 }
```

Ответ `201 Created`: `{ "id": 1, "name": "Анна", "course": "JavaScript" }`.
Ошибки приходят в виде `{ "error": "текст" }` с кодом 400 или 404.

## Как запустить локально

Нужен Node.js 22.13 или новее.

```
cd server
npm install
copy .env.example .env
npm start
```

Сервер запустится на http://localhost:3000. Клиент можно открыть через Live Server или командой `npx serve docs -l 5500`, тогда он сам обратится к локальному API.

## Деплой

- **Клиент** — GitHub Pages: Settings → Pages → Branch `main`, папка `/docs`.
- **Сервер** — Render (Web Service): Root Directory `server`, Build Command `npm install`, Start Command `npm start`.
  Переменные окружения: `API_KEY` и `CORS_ORIGIN=https://USERNAME.github.io`.

На бесплатном тарифе Render сервер засыпает, если к нему долго не обращались. Первый запрос может идти до минуты, пока на сайте крутится лоадер.
