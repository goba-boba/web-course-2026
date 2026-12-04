import { useState } from 'react';
import TodoForm from './components/TodoForm.jsx';
import TodoList from './components/TodoList.jsx';
import Filters from './components/Filters.jsx';
import SortSelect from './components/SortSelect.jsx';
import Stats from './components/Stats.jsx';
import './App.css';

let nextId = 4;
const STUDY_EMOJIS = ['📚', '📝', '🎓', '✏️', '💡', '📖', '💻', '🧠', '🧮', '📌', '📎', '🗂️'];

function App() {
    const [tasks, setTasks] = useState([
        { id: 1, text: 'Сделать лабу по React', completed: false, createdAt: Date.now() - 3000 },
        { id: 2, text: 'Прочитать документацию', completed: true, createdAt: Date.now() - 2000 },
        { id: 3, text: 'Выпить кофе', completed: false, createdAt: Date.now() - 1000 }
    ]);

    const [filter, setFilter] = useState('all');
    const [sortBy, setSortBy] = useState('default');

    const addTask = (text) => {
        const trimmed = text.trim();
        if (!trimmed) return;
        setTasks(prev => [
            ...prev,
            { id: nextId++, text: trimmed, completed: false, createdAt: Date.now() }
        ]);
    };

    const toggleTask = (id) => {
        setTasks(prev => prev.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
    };

    const deleteTask = (id) => {
        setTasks(prev => prev.filter(t => t.id !== id));
    };

    const filteredTasks = tasks.filter(t => {
        if (filter === 'active') return !t.completed;
        if (filter === 'completed') return t.completed;
        return true;
    });

    const sortedTasks = [...filteredTasks].sort((a, b) => {
        switch (sortBy) {
            case 'alpha-asc': return a.text.localeCompare(b.text);
            case 'alpha-desc': return b.text.localeCompare(a.text);
            case 'date-desc': return b.createdAt - a.createdAt;
            case 'date-asc': return a.createdAt - b.createdAt;
            default: return 0;
        }
    });

    return (
        <>
            {/* Фоновые эмодзи */}
            <div className="floating-bg">
                {STUDY_EMOJIS.map((emoji, i) => (
                    <span key={i} className="floating-icon">{emoji}</span>
                ))}
            </div>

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
        </>
    );
}

export default App;