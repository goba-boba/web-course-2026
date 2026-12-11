import db from '../../../lib/db';
import { NextResponse } from 'next/server';

export async function GET() {
    try {
        const categories = db.prepare('SELECT * FROM categories').all();
        return NextResponse.json(categories);
    } catch (error) {
        return NextResponse.json({ error: 'Ошибка сервера' }, { status: 500 });
    }
}

export async function POST(request) {
    try {
        const { name, type } = await request.json();
        
        if (!name || !['income', 'expense'].includes(type)) {
            return NextResponse.json({ error: 'Некорректные данные' }, { status: 400 });
        }

        const insert = db.prepare('INSERT INTO categories (name, type) VALUES (?, ?)');
        const info = insert.run(name, type);
        
        return NextResponse.json({ id: info.lastInsertRowid, name, type }, { status: 201 });
    } catch (error) {
        return NextResponse.json({ error: 'Ошибка сервера' }, { status: 500 });
    }
}