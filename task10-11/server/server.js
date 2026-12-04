const express = require('express');
const cors = require('cors');
const db = require('./db');

const app = express();
const PORT = 3001;

// Middleware
app.use(cors());
app.use(express.json());

// ==========================================
// 1. РОУТЫ ДЛЯ КАТЕГОРИЙ
// ==========================================

app.get('/categories', (req, res) => {
    try {
        const categories = db.prepare('SELECT * FROM categories').all();
        res.json(categories);
    } catch (error) {
        res.status(500).json({ error: 'Ошибка сервера при получении категорий' });
    }
});

app.post('/categories', (req, res) => {
    try {
        const { name, type } = req.body;
        
        if (!name || !['income', 'expense'].includes(type)) {
            return res.status(400).json({ error: 'Некорректное имя или тип категории (должен быть income/expense)' });
        }

        const insert = db.prepare('INSERT INTO categories (name, type) VALUES (?, ?)');
        const info = insert.run(name, type);
        
        res.status(201).json({ id: info.lastInsertRowid, name, type });
    } catch (error) {
        res.status(500).json({ error: 'Ошибка сервера при создании категории' });
    }
});
app.delete('/categories/:id', (req, res) => {
    try {
        const { id } = req.params;
        
        // Проверяем, используется ли категория в транзакциях (внешний ключ)
        const isUsed = db.prepare('SELECT id FROM transactions WHERE category_id = ?').get(id);
        if (isUsed) {
            return res.status(400).json({ error: 'Нельзя удалить категорию, к которой привязаны операции' });
        }

        const deleteStmt = db.prepare('DELETE FROM categories WHERE id = ?');
        const info = deleteStmt.run(id);

        if (info.changes === 0) {
            return res.status(404).json({ error: 'Категория не найдена' });
        }
        res.json({ message: 'Категория удалена' });
    } catch (error) {
        res.status(500).json({ error: 'Ошибка сервера при удалении категории' });
    }
});

// ==========================================
// 2. РОУТЫ ДЛЯ ТРАНЗАКЦИЙ
// ==========================================

app.get('/transactions', (req, res) => {
    try {
        const { category_id, type, from, to } = req.query;
        
        // Используем JOIN, чтобы сразу получить тип категории (доход/расход)
        let query = `
            SELECT t.*, c.type 
            FROM transactions t
            JOIN categories c ON t.category_id = c.id
            WHERE 1=1
        `;
        const params = [];

        if (category_id) {
            query += ' AND t.category_id = ?';
            params.push(category_id);
        }
        if (type) {
            query += ' AND c.type = ?';
            params.push(type);
        }
        if (from) {
            query += ' AND t.date >= ?';
            params.push(from);
        }
        if (to) {
            query += ' AND t.date <= ?';
            params.push(to);
        }

        query += ' ORDER BY t.date DESC, t.id DESC';

        const transactions = db.prepare(query).all(...params);
        res.json(transactions);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Ошибка при получении транзакций' });
    }
});

app.post('/transactions', (req, res) => {
    try {
        const { amount, category_id, date, comment } = req.body;

        // Валидация на сервере (не доверяем клиенту)
        if (!amount || typeof amount !== 'number' || amount <= 0) {
            return res.status(400).json({ error: 'Сумма должна быть положительным числом' });
        }
        if (!category_id || !date) {
            return res.status(400).json({ error: 'Категория и дата обязательны' });
        }

        // Проверка, существует ли такая категория
        const categoryExists = db.prepare('SELECT id FROM categories WHERE id = ?').get(category_id);
        if (!categoryExists) {
            return res.status(400).json({ error: 'Указанная категория не существует' });
        }

        const insert = db.prepare('INSERT INTO transactions (amount, category_id, date, comment) VALUES (?, ?, ?, ?)');
        const info = insert.run(amount, category_id, date, comment || null);

        res.status(201).json({ 
            id: info.lastInsertRowid, 
            amount, 
            category_id, 
            date, 
            comment: comment || null 
        });
    } catch (error) {
        res.status(500).json({ error: 'Ошибка сервера при создании транзакции' });
    }
});

app.put('/transactions/:id', (req, res) => {
    try {
        const { id } = req.params;
        const { amount, category_id, date, comment } = req.body;

        // Проверка существования транзакции
        const txExists = db.prepare('SELECT id FROM transactions WHERE id = ?').get(id);
        if (!txExists) {
            return res.status(404).json({ error: 'Транзакция не найдена' });
        }

        // Простая валидация
        if (amount !== undefined && amount <= 0) {
            return res.status(400).json({ error: 'Сумма должна быть больше 0' });
        }

        const update = db.prepare(`
            UPDATE transactions 
            SET amount = COALESCE(?, amount), 
                category_id = COALESCE(?, category_id), 
                date = COALESCE(?, date), 
                comment = COALESCE(?, comment) 
            WHERE id = ?
        `);
        update.run(amount, category_id, date, comment, id);

        res.json({ id, amount, category_id, date, comment });
    } catch (error) {
        res.status(500).json({ error: 'Ошибка сервера при обновлении транзакции' });
    }
});

app.delete('/transactions/:id', (req, res) => {
    try {
        const { id } = req.params;
        
        const deleteStmt = db.prepare('DELETE FROM transactions WHERE id = ?');
        const info = deleteStmt.run(id);

        if (info.changes === 0) {
            return res.status(404).json({ error: 'Транзакция не найдена' });
        }

        res.json({ message: 'Транзакция удалена' });
    } catch (error) {
        res.status(500).json({ error: 'Ошибка сервера при удалении транзакции' });
    }
});

// Запуск сервера
app.listen(PORT, () => {
    console.log(`Сервер запущен на http://localhost:${PORT}`);
});