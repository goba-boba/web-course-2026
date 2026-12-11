'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function AddTransaction() {
    const router = useRouter();
    const [categories, setCategories] = useState([]);
    const [formData, setFormData] = useState({
        amount: '',
        category_id: '',
        date: new Date().toISOString().split('T')[0],
        comment: ''
    });
    const [error, setError] = useState('');

    useEffect(() => {
        fetch('/api/categories')
            .then(res => res.json())
            .then(data => {
                setCategories(data);
                if (data.length > 0) setFormData(prev => ({ ...prev, category_id: data[0].id }));
            });
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        
        try {
            const res = await fetch('/api/transactions', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...formData,
                    amount: Number(formData.amount)
                })
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.error || 'Ошибка сохранения');
            }

            router.push('/'); // Переход на главную после сохранения
            router.refresh();
        } catch (err) {
            setError(err.message);
        }
    };

    return (
        <div>
            <h2>Новая операция</h2>
            {error && <p className="error">{error}</p>}
            
            <form className="form" onSubmit={handleSubmit}>
                <div className="form-row">
                    <label>
                        Сумма
                        <input 
                            type="number" step="0.01" min="0" required
                            value={formData.amount} 
                            onChange={e => setFormData({...formData, amount: e.target.value})} 
                        />
                    </label>
                    <label>
                        Категория
                        <select 
                            value={formData.category_id} 
                            onChange={e => setFormData({...formData, category_id: e.target.value})}
                        >
                            {categories.map(c => (
                                <option key={c.id} value={c.id}>{c.name} ({c.type === 'income' ? 'Доход' : 'Расход'})</option>
                            ))}
                        </select>
                    </label>
                </div>
                <div className="form-row">
                    <label>
                        Дата
                        <input 
                            type="date" required
                            value={formData.date} 
                            onChange={e => setFormData({...formData, date: e.target.value})} 
                        />
                    </label>
                    <label>
                        Комментарий
                        <input 
                            type="text" 
                            value={formData.comment} 
                            onChange={e => setFormData({...formData, comment: e.target.value})} 
                        />
                    </label>
                </div>
                <button type="submit" className="btn" style={{ alignSelf: 'flex-start' }}>Сохранить</button>
            </form>
        </div>
    );
}