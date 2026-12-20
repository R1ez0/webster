const express = require('express');
const cors = require('cors');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;
const API_KEY = process.env.API_KEY;

const allowedOrigins = (process.env.CORS_ORIGIN || '').split(',').map(function (s) {
    return s.trim();
});
app.use(cors({
    origin: allowedOrigins,
    methods: ['GET', 'POST', 'DELETE'],
    allowedHeaders: ['Content-Type', 'x-api-key']
}));

app.use(express.json());

function checkApiKey(req, res, next) {
    if (req.get('x-api-key') !== API_KEY) {
        return res.status(401).json({ error: 'Неверный или отсутствующий API-ключ' });
    }
    next();
}

const selectCourses =
    'SELECT c.id, c.title, c.description, c.weeks, c.price, c.level, c.is_published, ' +
    'c.category_id, k.name AS category, c.created_at ' +
    'FROM courses c JOIN categories k ON k.id = c.category_id';

app.get('/', function (req, res) {
    res.json({ message: 'API портала «Webster» работает', endpoints: '/api/courses' });
});

app.get('/api/courses', function (req, res) {
    const rows = db.prepare(selectCourses + ' ORDER BY c.id').all();
    res.json(rows);
});

app.get('/api/courses/:id', function (req, res) {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: 'ID должен быть положительным целым числом' });
    }
    const row = db.prepare(selectCourses + ' WHERE c.id = ?').get(id);
    if (!row) {
        return res.status(404).json({ error: 'Курс с ID ' + id + ' не найден' });
    }
    res.json(row);
});

app.post('/api/courses', checkApiKey, function (req, res) {
    const body = req.body || {};
    if (!body.title || !body.weeks || !body.price || !body.category_id) {
        return res.status(400).json({ error: 'Обязательные поля: title, weeks, price, category_id' });
    }
    const weeks = Number(body.weeks);
    const price = Number(body.price);
    if (!Number.isInteger(weeks) || weeks <= 0 || !Number.isInteger(price) || price <= 0) {
        return res.status(400).json({ error: 'Длительность и цена должны быть положительными целыми числами' });
    }
    const category = db.prepare('SELECT id FROM categories WHERE id = ?').get(Number(body.category_id));
    if (!category) {
        return res.status(400).json({ error: 'Направление с ID ' + body.category_id + ' не существует' });
    }
    let level = 'С нуля';
    if (body.level) {
        level = body.level;
    }
    const result = db.prepare(
        'INSERT INTO courses (title, description, weeks, price, level, category_id) VALUES (?, ?, ?, ?, ?, ?)'
    ).run(body.title, body.description || null, weeks, price, level, category.id);
    const created = db.prepare(selectCourses + ' WHERE c.id = ?').get(Number(result.lastInsertRowid));
    res.status(201).json(created);
});

app.delete('/api/courses/:id', checkApiKey, function (req, res) {
    const id = Number(req.params.id);
    const result = db.prepare('DELETE FROM courses WHERE id = ?').run(id);
    if (result.changes === 0) {
        return res.status(404).json({ error: 'Курс с ID ' + req.params.id + ' не найден' });
    }
    res.json({ message: 'Курс с ID ' + id + ' удалён' });
});

app.post('/api/applications', function (req, res) {
    const body = req.body || {};
    const name = String(body.name || '').trim();
    const email = String(body.email || '').trim();
    const message = String(body.message || '').trim();
    const courseId = Number(body.course_id);
    if (name.length < 2) {
        return res.status(400).json({ error: 'Введите имя' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return res.status(400).json({ error: 'Нужен адрес вида anna@mail.ru' });
    }
    const course = db.prepare('SELECT id, title FROM courses WHERE id = ?').get(courseId);
    if (!course) {
        return res.status(400).json({ error: 'Выберите курс из списка' });
    }
    const result = db.prepare(
        'INSERT INTO applications (name, email, message, course_id) VALUES (?, ?, ?, ?)'
    ).run(name, email, message || null, course.id);
    res.status(201).json({
        id: Number(result.lastInsertRowid),
        name: name,
        course: course.title
    });
});

app.get('/api/applications/count', function (req, res) {
    res.json(db.prepare('SELECT COUNT(*) AS count FROM applications').get());
});

app.get('/api/categories', function (req, res) {
    res.json(db.prepare('SELECT id, name FROM categories ORDER BY id').all());
});

app.use(function (req, res) {
    res.status(404).json({ error: 'Маршрут не найден' });
});

app.listen(PORT, function () {
    console.log('Сервер запущен: http://localhost:' + PORT);
    console.log('Разрешённые источники CORS: ' + allowedOrigins.join(', '));
});
