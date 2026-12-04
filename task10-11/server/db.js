const Database = require('better-sqlite3');
const path = require('path');

// База данных будет создана в файле database.sqlite рядом с db.js
const dbPath = path.join(__dirname, 'database.sqlite');
const db = new Database(dbPath);

// Включаем внешние ключи (чтобы нельзя было добавить транзакцию с несуществующей категорией)
db.pragma('foreign_keys = ON');

// 1. Создание таблиц
db.exec(`
  CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    type TEXT NOT NULL CHECK(type IN ('income', 'expense'))
  );

  CREATE TABLE IF NOT EXISTS transactions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    amount REAL NOT NULL,
    category_id INTEGER NOT NULL,
    date TEXT NOT NULL,
    comment TEXT,
    FOREIGN KEY (category_id) REFERENCES categories(id)
  );
`);

// 2. Добавление стартовых категорий, если таблица пуста
const countCategories = db.prepare('SELECT COUNT(*) AS count FROM categories').get();
if (countCategories.count === 0) {
    const insertCategory = db.prepare('INSERT INTO categories (name, type) VALUES (?, ?)');
    insertCategory.run('Еда', 'expense');
    insertCategory.run('Зарплата', 'income');
    insertCategory.run('Транспорт', 'expense');
    console.log('Стартовые категории добавлены в базу.');
}

module.exports = db;