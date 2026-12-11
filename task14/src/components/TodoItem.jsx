import React from 'react';

/**
 * @param {{
 *   task: { id: number, text: string, completed: boolean },
 *   onToggle: (id: number) => void,
 *   onDelete: (id: number) => void
 * }} props
 */
const TodoItem = React.memo(function TodoItem({ task, onToggle, onDelete }) {
    // Для наглядности в консоли можно раскомментировать строку ниже:
    // console.log('Рендер задачи:', task.text);
    
    return (
        <li className={task.completed ? 'todo-item completed' : 'todo-item'}>
            <input
                type="checkbox"
                checked={task.completed}
                onChange={() => onToggle(task.id)}
            />
            <span className="todo-text">{task.text}</span>
            <button
                className="delete-btn"
                onClick={() => onDelete(task.id)}
            >
            </button>
        </li>
    );
});

export default TodoItem;