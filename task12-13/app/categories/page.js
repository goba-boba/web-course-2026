'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function CategoriesPage() {
    const router = useRouter();
    const [name, setName] = useState('');
    const [type, setType] = useState('expense');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        if (!name.trim()) {
            setError('Введите название категории');
            return;
        }

        try {
            const res = await fetch('/api/categories', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, type })
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.error || 'Ошибка создания');
            }

            setSuccess(`Категория "${name}" успешно создана!`);
            setName('');
            router.refresh(); // Обновляем кэш страницы, чтобы новые категории появились в фильтрах
        } catch (err) {
            setError(err.message);
        }
    };

    return (
        <div>
            <h2>Управление категориями</h2>
            
            {error && <p className="error">{error}</p>}
            {success && <p style={{ color: '#00ff66', marginBottom: '15px', textShadow: '0 0 5px #00ff66' }}>{success}</p>}

            <form className="form" onSubmit={handleSubmit}>
                <div className="form-row">
                    <label>
                        Название категории
                        <input 
                            type="text" 
                            value={name} 
                            onChange={e => setName(e.target.value)} 
                            placeholder="Например: Кафе"
                        />
                    </label>
                    <label>
                        Тип категории
                        <select value={type} onChange={e => setType(e.target.value)}>
                            <option value="expense">Расход</option>
                            <option value="income">Доход</option>
                        </select>
                    </label>
                </div>
                <button type="submit" className="btn" style={{ alignSelf: 'flex-start' }}>
                    Создать категорию
                </button>
            </form>
        </div>
    );
}