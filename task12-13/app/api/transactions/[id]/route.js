import db from '../../../../lib/db';
import { NextResponse } from 'next/server';

// Получить одну транзакцию (понадобится для Лабы 13)
export async function GET(request, { params }) {
    try {
        const { id } = await params;
        const tx = db.prepare(`
            SELECT t.*, c.type, c.name as category_name 
            FROM transactions t 
            JOIN categories c ON t.category_id = c.id 
            WHERE t.id = ?
        `).get(id);

        if (!tx) return NextResponse.json({ error: 'Не найдено' }, { status: 404 });
        return NextResponse.json(tx);
    } catch (error) {
        return NextResponse.json({ error: 'Ошибка сервера' }, { status: 500 });
    }
}

// Обновить
export async function PUT(request, { params }) {
    try {
        const { id } = await params;
        const { amount, category_id, date, comment } = await request.json();

        const update = db.prepare(`
            UPDATE transactions 
            SET amount = COALESCE(?, amount), category_id = COALESCE(?, category_id), 
                date = COALESCE(?, date), comment = COALESCE(?, comment) 
            WHERE id = ?
        `);
        update.run(amount, category_id, date, comment, id);

        return NextResponse.json({ message: 'Обновлено' });
    } catch (error) {
        return NextResponse.json({ error: 'Ошибка сервера' }, { status: 500 });
    }
}

// Удалить
export async function DELETE(request, { params }) {
    try {
        const { id } = await params;
        const del = db.prepare('DELETE FROM transactions WHERE id = ?');
        const info = del.run(id);

        if (info.changes === 0) return NextResponse.json({ error: 'Не найдено' }, { status: 404 });
        return NextResponse.json({ message: 'Удалено' });
    } catch (error) {
        return NextResponse.json({ error: 'Ошибка сервера' }, { status: 500 });
    }
}