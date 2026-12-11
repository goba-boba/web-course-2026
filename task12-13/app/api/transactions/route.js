import db from '../../../lib/db';
import { NextResponse } from 'next/server';

export async function GET(request) {
    try {
        const { searchParams } = new URL(request.url);
        const category_id = searchParams.get('category_id');
        const type = searchParams.get('type');
        const from = searchParams.get('from');
        const to = searchParams.get('to');
        
        let query = `
            SELECT t.*, c.type, c.name as category_name
            FROM transactions t
            JOIN categories c ON t.category_id = c.id
            WHERE 1=1
        `;
        const params = [];

        if (category_id) { query += ' AND t.category_id = ?'; params.push(category_id); }
        if (type) { query += ' AND c.type = ?'; params.push(type); }
        if (from) { query += ' AND t.date >= ?'; params.push(from); }
        if (to) { query += ' AND t.date <= ?'; params.push(to); }

        query += ' ORDER BY t.date DESC, t.id DESC';

        const transactions = db.prepare(query).all(...params);
        return NextResponse.json(transactions);
    } catch (error) {
        return NextResponse.json({ error: 'Ошибка сервера' }, { status: 500 });
    }
}

export async function POST(request) {
    try {
        const { amount, category_id, date, comment } = await request.json();

        if (!amount || amount <= 0) {
            return NextResponse.json({ error: 'Сумма должна быть больше 0' }, { status: 400 });
        }

        const insert = db.prepare('INSERT INTO transactions (amount, category_id, date, comment) VALUES (?, ?, ?, ?)');
        const info = insert.run(amount, category_id, date, comment || null);

        return NextResponse.json({ id: info.lastInsertRowid, amount, category_id, date, comment }, { status: 201 });
    } catch (error) {
        return NextResponse.json({ error: 'Ошибка сервера' }, { status: 500 });
    }
}