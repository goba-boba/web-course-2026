'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';

function formatCurrency(value) {
    return `₿ ${new Intl.NumberFormat('ru-RU', { minimumFractionDigits: 2 }).format(value)}`;
}

export default function TransactionDetail() {
    const { id } = useParams(); // Получаем ID из URL
    const [tx, setTx] = useState(null);
    const [error, setError] = useState('');

    useEffect(() => {
        fetch(`/api/transactions/${id}`)
            .then(res => {
                if (!res.ok) throw new Error('Операция не найдена');
                return res.json();
            })
            .then(data => setTx(data))
            .catch(err => setError(err.message));
    }, [id]);

    if (error) return <div className="error">{error} <Link href="/">Назад</Link></div>;
    if (!tx) return <p>Загрузка...</p>;

    const isIncome = tx.type === 'income';

    return (
        <div>
            <h2>Детали операции #{tx.id}</h2>
            <div style={{ background: '#fff', padding: '15px', border: '1px solid #808080' }}>
                <p style={{ marginBottom: '10px' }}>
                    <strong>Сумма:</strong> 
                    <span className={`tx-amount tx-amount--${tx.type}`} style={{marginLeft: '10px'}}>
                        {isIncome ? '+' : '−'} {formatCurrency(tx.amount)}
                    </span>
                </p>
                <p style={{ marginBottom: '10px' }}><strong>Категория:</strong> {tx.category_name}</p>
                <p style={{ marginBottom: '10px' }}><strong>Дата:</strong> {tx.date}</p>
                <p style={{ marginBottom: '20px' }}><strong>Комментарий:</strong> {tx.comment || 'Нет'}</p>
                
                <Link href="/" className="btn">← Назад к списку</Link>
            </div>
        </div>
    );
}