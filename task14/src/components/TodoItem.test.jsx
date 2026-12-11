import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import TodoItem from './TodoItem';

const task = { id: 1, text: 'Тестовая задача', completed: false };

describe('Компонент TodoItem', () => {
    it('при клике на удаление вызывает onDelete с правильным ID', () => {
        const handleDelete = vi.fn();
        render(<TodoItem task={task} onToggle={() => {}} onDelete={handleDelete} />);
        
        fireEvent.click(screen.getByRole('button'));
        expect(handleDelete).toHaveBeenCalledWith(1);
    });
});