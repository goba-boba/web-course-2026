import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';

describe('Сценарий использования: Добавление новой задачи', () => {
    it('пользователь добавляет задачу и видит её в списке', async () => {
        const user = userEvent.setup();
        
        // GIVEN: пользователь находится на странице приложения
        render(<App />);

        // WHEN: он вводит текст в поле и нажимает кнопку
        const input = screen.getByPlaceholderText('Что нужно сделать?');
        await user.type(input, 'Выучить BDD');
        
        // Ищем кнопку добавления (первую на странице)
        const buttons = screen.getAllByRole('button');
        await user.click(buttons[0]);

        // THEN: новая задача появляется в списке
        expect(screen.getByText('Выучить BDD')).toBeInTheDocument();
    });
});