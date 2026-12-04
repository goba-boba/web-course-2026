import * as api from './api.js';
import * as ui from './ui.js';

const elements = {
    form: document.getElementById('transaction-form'),
    amount: document.getElementById('amount'),
    category: document.getElementById('category'),
    date: document.getElementById('date'),
    comment: document.getElementById('comment'),
    formError: document.getElementById('form-error'),
    list: document.getElementById('transactions-list'),
    emptyMsg: document.getElementById('empty-message'),
    loader: document.getElementById('loader'),
    income: document.getElementById('total-income'),
    expense: document.getElementById('total-expense'),
    balance: document.getElementById('total-balance'),
    filterType: document.getElementById('filter-type'),
    filterCategory: document.getElementById('filter-category'),
    filterFrom: document.getElementById('filter-from'),
    filterTo: document.getElementById('filter-to'),
    resetFilters: document.getElementById('reset-filters'),
    // Новые элементы для категорий
    categoryForm: document.getElementById('category-form'),
    newCategoryName: document.getElementById('new-category-name'),
    newCategoryType: document.getElementById('new-category-type'),
    categoryError: document.getElementById('category-error')
};

let categories = [];
let currentTransactions = [];

function loadFilters() {
    const saved = JSON.parse(localStorage.getItem('zen-filters') || '{}');
    elements.filterType.value = saved.type || '';
    elements.filterCategory.value = saved.category_id || '';
    elements.filterFrom.value = saved.from || '';
    elements.filterTo.value = saved.to || '';
}

function saveFilters() {
    const filters = {
        type: elements.filterType.value,
        category_id: elements.filterCategory.value,
        from: elements.filterFrom.value,
        to: elements.filterTo.value
    };
    localStorage.setItem('zen-filters', JSON.stringify(filters));
}

async function fetchTransactions() {
    elements.loader.classList.remove('hidden');
    try {
        const filters = {
            type: elements.filterType.value,
            category_id: elements.filterCategory.value,
            from: elements.filterFrom.value,
            to: elements.filterTo.value
        };
        const txs = await api.getTransactions(filters);
        currentTransactions = txs;
        
        ui.renderSummary(txs, elements);
        
        // Передаем categories в renderTransactions
        ui.renderTransactions(txs, categories, { onDelete: handleDelete }, elements.list, elements.emptyMsg);
    } catch (error) {
        console.error(error);
        alert('Ошибка загрузки транзакций: ' + error.message);
    } finally {
        elements.loader.classList.add('hidden');
    }
}

async function handleDelete(id) {
    if (!confirm('Удалить операцию?')) return;
    try {
        await api.deleteTransaction(id);
        fetchTransactions();
    } catch (error) {
        alert('Ошибка удаления: ' + error.message);
    }
}

// Обработка формы транзакции
elements.form.addEventListener('submit', async (e) => {
    e.preventDefault();
    elements.formError.classList.add('hidden');

    const amount = Number(elements.amount.value);
    const category_id = elements.category.value;
    const date = elements.date.value;
    const comment = elements.comment.value.trim();

    if (!amount || amount <= 0) {
        elements.formError.textContent = 'Сумма должна быть положительным числом';
        elements.formError.classList.remove('hidden');
        return;
    }
    if (!category_id || !date) {
        elements.formError.textContent = 'Заполните категорию и дату';
        elements.formError.classList.remove('hidden');
        return;
    }

    try {
        await api.addTransaction({ amount, category_id, date, comment });
        elements.form.reset();
        setDefaultDate();
        fetchTransactions();
    } catch (error) {
        elements.formError.textContent = error.message;
        elements.formError.classList.remove('hidden');
    }
});

// Обработка формы СОЗДАНИЯ КАТЕГОРИИ
elements.categoryForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    elements.categoryError.classList.add('hidden');

    const name = elements.newCategoryName.value.trim();
    const type = elements.newCategoryType.value;

    if (!name) {
        elements.categoryError.textContent = 'Введите название категории';
        elements.categoryError.classList.remove('hidden');
        return;
    }

    try {
        const newCat = await api.addCategory({ name, type });
        elements.categoryForm.reset();
        
        // Обновляем список категорий и перерисовываем селекты
        categories = await api.getCategories();
        ui.renderCategories(elements.category, categories);
        ui.renderFilterCategories(elements.filterCategory, categories);
        
        // Возвращаем выбранный фильтр, если он был сброшен
        const savedFilters = JSON.parse(localStorage.getItem('zen-filters') || '{}');
        if (savedFilters.category_id) {
            elements.filterCategory.value = savedFilters.category_id;
        }
        
        alert(`Категория "${name}" успешно создана!`);
    } catch (error) {
        elements.categoryError.textContent = error.message;
        elements.categoryError.classList.remove('hidden');
    }
});

const handleFilterChange = () => {
    saveFilters();
    fetchTransactions();
};

elements.filterType.addEventListener('change', handleFilterChange);
elements.filterCategory.addEventListener('change', handleFilterChange);
elements.filterFrom.addEventListener('change', handleFilterChange);
elements.filterTo.addEventListener('change', handleFilterChange);

elements.resetFilters.addEventListener('click', () => {
    elements.filterType.value = '';
    elements.filterCategory.value = '';
    elements.filterFrom.value = '';
    elements.filterTo.value = '';
    saveFilters();
    fetchTransactions();
});

function setDefaultDate() {
    elements.date.value = new Date().toISOString().split('T')[0];
}

async function init() {
    setDefaultDate();
    loadFilters();
    
    try {
        categories = await api.getCategories();
        ui.renderCategories(elements.category, categories);
        ui.renderFilterCategories(elements.filterCategory, categories);
        
        const savedFilters = JSON.parse(localStorage.getItem('zen-filters') || '{}');
        if (savedFilters.category_id) {
            elements.filterCategory.value = savedFilters.category_id;
        }

        await fetchTransactions();
    } catch (error) {
        alert('Не удалось подключиться к серверу. Проверьте, запущен ли бэкенд.');
    }
}
// Запуск часов на панели задач
function startClock() {
    const clockEl = document.getElementById('taskbar-clock');
    if (!clockEl) return;
    
    const updateTime = () => {
        const now = new Date();
        const hours = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');
        clockEl.textContent = `${hours}:${minutes}`;
    };
    
    updateTime();
    setInterval(updateTime, 1000);
}
startClock();
// Логика окна "Пуск"
const startBtn = document.querySelector('.start-btn');
const startDialog = document.getElementById('start-dialog');
const dialogClose = document.getElementById('dialog-close');
const dialogOk = document.getElementById('dialog-ok');

// Открываем/скрываем окно при клике на Пуск
startBtn.addEventListener('click', (e) => {
    e.stopPropagation(); // Чтобы клик не закрывал окно сразу
    startDialog.classList.toggle('hidden');
});

// Функция закрытия
const closeDialog = () => {
    startDialog.classList.add('hidden');
};

// Закрытие по крестику и по кнопке ОК
dialogClose.addEventListener('click', closeDialog);
dialogOk.addEventListener('click', closeDialog);

// Закрытие, если кликнуть мимо окна
document.addEventListener('click', (e) => {
    if (!startDialog.contains(e.target) && !startBtn.contains(e.target)) {
        closeDialog();
    }
});
// Логика кнопки сброса (крестик в шапке)
const resetDataBtn = document.getElementById('reset-data-btn');

resetDataBtn.addEventListener('click', async () => {
    const isConfirmed = confirm('Вы уверены, что хотите удалить ВСЕ операции и СВОИ категории? (Стандартные категории восстановятся автоматически).');
    if (!isConfirmed) return;

    try {
        // 1. Сначала удаляем ВСЕ транзакции (чтобы освободить категории)
        const allTxs = await api.getTransactions();
        await Promise.all(allTxs.map(t => api.deleteTransaction(t.id)));
        
        // 2. Удаляем ВСЕ категории
        const allCats = await api.getCategories();
        await Promise.all(allCats.map(c => api.deleteCategory(c.id)));

        // 3. Восстанавливаем стандартные категории
        await api.addCategory({ name: 'Еда', type: 'expense' });
        await api.addCategory({ name: 'Зарплата', type: 'income' });
        await api.addCategory({ name: 'Транспорт', type: 'expense' });
        
        // 4. Перезагружаем списки категорий в интерфейсе
        categories = await api.getCategories();
        ui.renderCategories(elements.category, categories);
        ui.renderFilterCategories(elements.filterCategory, categories);
        
        // 5. Сбрасываем фильтры и обновляем экран
        elements.resetFilters.click();
        
        alert('База данных полностью очищена, стандартные категории восстановлены! 🐵');
    } catch (error) {
        alert('Ошибка при сбросе данных: ' + error.message);
    }
});
init();