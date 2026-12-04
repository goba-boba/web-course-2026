import { useState } from 'react';

/**
 * @param {{ onAdd: (text: string, isCompleted: boolean) => void }} props
 */
function TodoForm({ onAdd }) {
    const [value, setValue] = useState('');
    const [isCompleted, setIsCompleted] = useState(false);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!value.trim()) return;
        onAdd(value, isCompleted);
        setValue('');
        setIsCompleted(false);
    };

    return (
        <form className="todo-form" onSubmit={handleSubmit}>
            <input
                type="text"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder="Что нужно сделать?"
            />
            <label className="todo-form__check">
                <input
                    type="checkbox"
                    checked={isCompleted}
                    onChange={(e) => setIsCompleted(e.target.checked)}
                />
                Выполнено
            </label>
            <button type="submit">Добавить</button>
        </form>
    );
}

export default TodoForm;