const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');

const dbFile = path.join(__dirname, process.env.DB_FILE || 'webster.db');
const db = new DatabaseSync(dbFile);

const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
db.exec(schema);
db.exec('PRAGMA foreign_keys = ON;');

const count = db.prepare('SELECT COUNT(*) AS n FROM courses').get().n;
if (count === 0) {
    const addCategory = db.prepare('INSERT INTO categories (name) VALUES (?)');
    ['Вёрстка', 'Программирование', 'Дизайн'].forEach(function (name) {
        addCategory.run(name);
    });

    const addCourse = db.prepare(
        'INSERT INTO courses (title, description, weeks, price, level, category_id) VALUES (?, ?, ?, ?, ?, ?)'
    );
    const courses = [
        ['HTML и CSS', 'Семантика, Flexbox, Grid и адаптивная вёрстка с нуля', 8, 45000, 'С нуля', 1],
        ['JavaScript', 'Синтаксис, DOM, события и валидация форм', 10, 55000, 'С нуля', 2],
        ['UX/UI в Figma', 'Макеты, UI-kit, Auto Layout и кликабельные прототипы', 6, 40000, 'С нуля', 3],
        ['Адаптивная вёрстка', 'Медиазапросы, mobile first, сетки для смартфонов', 4, 30000, 'Базовый', 1],
        ['Git и GitHub', 'Контроль версий, ветки, pull request и командная работа', 3, 20000, 'С нуля', 2],
        ['React', 'Компоненты, состояние, хуки и маршрутизация', 10, 70000, 'Средний', 2],
        ['Node.js и Express', 'Серверная часть, REST API и работа с базой данных', 8, 65000, 'Средний', 2],
        ['TypeScript', 'Типизация JavaScript для больших проектов', 5, 45000, 'Средний', 2],
        ['Дизайн-системы', 'Компоненты, токены и стили для команды', 5, 50000, 'Средний', 3],
        ['Веб-доступность', 'Доступные формы, контраст и работа с клавиатуры', 3, 25000, 'Базовый', 1]
    ];
    courses.forEach(function (c) {
        addCourse.run(c[0], c[1], c[2], c[3], c[4], c[5]);
    });
    console.log('База данных заполнена тестовыми данными: ' + courses.length + ' курсов');
}

module.exports = db;
