import { describe, it, expect } from 'vitest';
import { filterTasks, sortTasks } from './todoLogic';

const sampleTasks = [
    { id: 1, text: 'Бананы', completed: false, createdAt: 3 },
    { id: 2, text: 'Яблоко', completed: true, createdAt: 1 },
    { id: 3, text: 'Апельсин', completed: false, createdAt: 2 }
];

describe('Логика фильтрации', () => {
    it('обычный случай: возвращает только активные задачи', () => {
        expect(filterTasks(sampleTasks, 'active')).toHaveLength(2);
    });

    it('краевой случай: пустой массив не ломает функцию', () => {
        expect(filterTasks([], 'all')).toEqual([]);
    });

    it('случай без совпадений: если нет выполненных, возвращается пустой массив', () => {
        const noCompleted = sampleTasks.filter(t => !t.completed);
        expect(filterTasks(noCompleted, 'completed')).toEqual([]);
    });

    it('некорректный фильтр возвращает все задачи', () => {
        expect(filterTasks(sampleTasks, 'invalid')).toHaveLength(3);
    });
});

describe('Логика сортировки', () => {
    it('сортировка по алфавиту (А→Я)', () => {
        const result = sortTasks(sampleTasks, 'alpha-asc');
        expect(result[0].text).toBe('Апельсин');
    });

    it('сортировка не мутирует исходный массив', () => {
        const original = [...sampleTasks];
        sortTasks(sampleTasks, 'alpha-desc');
        expect(sampleTasks).toEqual(original);
    });
});