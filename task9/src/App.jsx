import { useState, useEffect, useMemo, useCallback } from 'react';
import TodoForm from './components/TodoForm.jsx';
import TodoList from './components/TodoList.jsx';
import Filters from './components/Filters.jsx';
import SortSelect from './components/SortSelect.jsx';
import Stats from './components/Stats.jsx';
import './App.css';

const STORAGE_KEY = 'react-todo-tasks';
let nextId = 4;

function App() {
    // 1. Инициализация состояния из localStorage (если там что-то есть)
    const [tasks, setTasks] = useState(() => {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
            try {
                return JSON.parse(saved);
            } catch (e) {
                console.error('Ошибка чтения localStorage', e);
            }
        }
        return [
            { id: 1, text: 'Сделать лабу по React', completed: false, createdAt: Date.now() - 3000 },
            { id: 2, text: 'Прочитать документацию', completed: true, createdAt: Date.now() - 2000 },
            { id: 3, text: 'Выпить кофе', completed: false, createdAt: Date.now() - 1000 }
        ];
    });

    const [filter, setFilter] = useState('all');
    const [sortBy, setSortBy] = useState('default');

    // 2. useEffect для сохранения в localStorage при каждом изменении tasks
    useEffect(() => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    }, [tasks]);

    // 3. useCallback для функций (чтобы они не создавались заново при каждом рендере)
    const addTask = useCallback((text) => {
        const trimmed = text.trim();
        if (!trimmed) return;
        setTasks(prev => [
            ...prev,
            { id: nextId++, text: trimmed, completed: false, createdAt: Date.now() }
        ]);
    }, []);

    const toggleTask = useCallback((id) => {
        setTasks(prev => prev.map(t => 
            t.id === id ? { ...t, completed: !t.completed } : t
        ));
    }, []);

    const deleteTask = useCallback((id) => {
        setTasks(prev => prev.filter(t => t.id !== id));
    }, []);

    // 4. useMemo для фильтрации (пересчитывается только при смене filter или tasks)
    const filteredTasks = useMemo(() => {
        return tasks.filter(t => {
            if (filter === 'active') return !t.completed;
            if (filter === 'completed') return t.completed;
            return true;
        });
    }, [tasks, filter]);

    // 5. useMemo для сортировки (пересчитывается только при смене sortBy или filteredTasks)
    const sortedTasks = useMemo(() => {
        return [...filteredTasks].sort((a, b) => {
            switch (sortBy) {
                case 'alpha-asc': return a.text.localeCompare(b.text);
                case 'alpha-desc': return b.text.localeCompare(a.text);
                case 'date-desc': return b.createdAt - a.createdAt;
                case 'date-asc': return a.createdAt - b.createdAt;
                default: return 0;
            }
        });
    }, [filteredTasks, sortBy]);

    return (
        <div className="app">
            <h1>Мои задачи</h1>
            <TodoForm onAdd={addTask} />
            
            <div className="controls">
                <Filters current={filter} onChange={setFilter} />
                <SortSelect current={sortBy} onChange={setSortBy} />
            </div>
            
            <Stats tasks={tasks} />
            
            <TodoList
                tasks={sortedTasks}
                onToggle={toggleTask}
                onDelete={deleteTask}
            />
        </div>
    );
}

export default App;