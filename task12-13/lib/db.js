import Database from 'better-sqlite3';
import path from 'path';

// Проверяем, запущены ли мы на Vercel (там файловая система только для чтения)
// Если да — пишем базу во временную папку /tmp.
// Если локально — создаем файл прямо в папке проекта.
const isVercel = process.env.VERCEL === '1';
const dbPath = isVercel 
    ? path.join('/tmp', 'database.sqlite') 
    : path.join(process.cwd(), 'database.sqlite');

const db = new Database(dbPath);

db.pragma('foreign_keys = ON');

// Создание таблиц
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

// Добавление стартовых категорий, если база пуста
const countCategories = db.prepare('SELECT COUNT(*) AS count FROM categories').get();
if (countCategories.count === 0) {
    const insertCategory = db.prepare('INSERT INTO categories (name, type) VALUES (?, ?)');
    insertCategory.run('Еда', 'expense');
    insertCategory.run('Зарплата', 'income');
    insertCategory.run('Транспорт', 'expense');
    console.log('Стартовые категории добавлены в базу.');
}

export default db;