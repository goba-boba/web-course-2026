'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

function formatCurrency(value) {
    const formattedNumber = new Intl.NumberFormat('ru-RU', {
        minimumFractionDigits: 2, maximumFractionDigits: 2
    }).format(value);
    return `₿ ${formattedNumber}`;
}

export default function Home() {
    const [transactions, setTransactions] = useState([]);
    const [categories, setCategories] = useState([]);
    
    // Состояние фильтров
    const [filterType, setFilterType] = useState('');
    const [filterCat, setFilterCat] = useState('');
    const [filterFrom, setFilterFrom] = useState('');
    const [filterTo, setFilterTo] = useState('');

    // Функция загрузки данных с учетом фильтров
    const fetchData = async () => {
        try {
            // Собираем query string для API
            const params = new URLSearchParams();
            if (filterType) params.append('type', filterType);
            if (filterCat) params.append('category_id', filterCat);
            if (filterFrom) params.append('from', filterFrom);
            if (filterTo) params.append('to', filterTo);

            const resTx = await fetch(`/api/transactions?${params.toString()}`);
            const txs = await resTx.json();
            setTransactions(txs);

            const resCat = await fetch('/api/categories');
            const cats = await resCat.json();
            setCategories(cats);
        } catch (err) {
            console.error('Ошибка загрузки', err);
        }
    };

    // Загружаем при монтировании и при изменении фильтров
    useEffect(() => {
        fetchData();
    }, [filterType, filterCat, filterFrom, filterTo]);

    // Считаем сводку
    let income = 0, expense = 0;
    transactions.forEach(t => {
        if (t.type === 'income') income += t.amount;
        else expense += t.amount;
    });
    const balance = income - expense;

    return (
        <div>
            <div className="summary">
                <div className="summary__item summary__item--income">
                    <span className="summary__label">Доходы</span>
                    <span className="summary__value">{formatCurrency(income)}</span>
                </div>
                <div className="summary__item summary__item--expense">
                    <span className="summary__label">Расходы</span>
                    <span className="summary__value">{formatCurrency(expense)}</span>
                </div>
                <div className="summary__item summary__item--balance">
                    <span className="summary__label">Баланс</span>
                    <span className="summary__value">{formatCurrency(balance)}</span>
                </div>
            </div>

            <h2>Фильтры</h2>
                        <div className="filters">
                <select value={filterType} onChange={e => setFilterType(e.target.value)}>
                    <option value="">Все типы</option>
                    <option value="income">Доходы</option>
                    <option value="expense">Расходы</option>
                </select>
                <select value={filterCat} onChange={e => setFilterCat(e.target.value)}>
                    <option value="">Все категории</option>
                    {categories.map(c => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                </select>
                <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <span style={{ color: '#00f3ff', fontSize: '0.9rem' }}>С:</span>
                    <input type="date" value={filterFrom} onChange={e => setFilterFrom(e.target.value)} />
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <span style={{ color: '#00f3ff', fontSize: '0.9rem' }}>По:</span>
                    <input type="date" value={filterTo} onChange={e => setFilterTo(e.target.value)} />
                </div>
            </div>

            <h2>История операций</h2>
            {transactions.length === 0 ? (
                <p>Нет операций</p>
            ) : (
                <ul className="transactions">
                    {transactions.map(t => (
                        <Link href={`/transaction/${t.id}`} key={t.id} className="transaction">
                            <div className="tx-info">
                                <span className="tx-category">{t.category_name}</span>
                                <span className="tx-date">{t.date} {t.comment ? `— ${t.comment}` : ''}</span>
                            </div>
                            <div>
                                <span className={`tx-amount tx-amount--${t.type}`}>
                                    {t.type === 'income' ? '+' : '−'} {formatCurrency(t.amount)}
                                </span>
                            </div>
                        </Link>
                    ))}
                </ul>
            )}
        </div>
    );
}