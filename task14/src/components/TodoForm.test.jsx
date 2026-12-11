import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import TodoForm from './TodoForm';

describe('Компонент TodoForm', () => {
    it('рендерит поле ввода и кнопку', () => {
        render(<TodoForm onAdd={() => {}} />);
        expect(screen.getByPlaceholderText('Что нужно сделать?')).toBeInTheDocument();
        expect(screen.getByRole('button')).toBeInTheDocument();
    });

    it('при клике вызывает onAdd с введенным текстом', () => {
        const handleAdd = vi.fn();
        render(<TodoForm onAdd={handleAdd} />);
        
        fireEvent.change(screen.getByPlaceholderText('Что нужно сделать?'), { target: { value: 'Купить хлеб' } });
        fireEvent.click(screen.getByRole('button'));
        
        expect(handleAdd).toHaveBeenCalledWith('Купить хлеб');
    });
});