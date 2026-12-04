function formatCurrency(value) {
    // Убираем автоматический знак рубля и форматируем число вручную
    const formattedNumber = new Intl.NumberFormat('ru-RU', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(value);
    return ` ${formattedNumber} ₿ `; // Добавляем значок биткоина
}

function formatDate(isoDate) {
    if (!isoDate) return '';
    const [year, month, day] = isoDate.split('-');
    return `${day}.${month}.${year}`;
}

export function renderCategories(select, categories) {
    select.innerHTML = '<option value="">Выберите</option>';
    categories.forEach(cat => {
        const option = document.createElement('option');
        option.value = cat.id;
        option.textContent = `${cat.name} (${cat.type === 'income' ? 'Доход' : 'Расход'})`;
        select.appendChild(option);
    });
}

export function renderFilterCategories(select, categories) {
    select.innerHTML = '<option value="">Все категории</option>';
    categories.forEach(cat => {
        const option = document.createElement('option');
        option.value = cat.id;
        option.textContent = cat.name;
        select.appendChild(option);
    });
}

export function renderSummary(transactions, elements) {
    let income = 0;
    let expense = 0;

    transactions.forEach(t => {
        if (t.type === 'income') {
            income += t.amount;
        } else {
            expense += t.amount;
        }
    });

    const balance = income - expense;
    
    elements.income.textContent = formatCurrency(income);
    elements.expense.textContent = formatCurrency(expense);
    elements.balance.textContent = formatCurrency(balance);
    elements.balance.style.color = balance >= 0 ? '#4f46e5' : '#dc2626';
}

// ВАЖНО: Добавили categories в аргументы
export function renderTransactions(transactions, categories, handlers, listEl, emptyEl) {
    listEl.innerHTML = '';

    if (transactions.length === 0) {
        emptyEl.classList.remove('hidden');
        return;
    }
    emptyEl.classList.add('hidden');

    const fragment = document.createDocumentFragment();

    transactions.forEach(t => {
        const li = document.createElement('li');
        li.className = 'transaction';
        
        const isIncome = t.type === 'income';
        
        // Ищем название категории по её ID
        const category = categories.find(c => String(c.id) === String(t.category_id));
        const categoryName = category ? category.name : 'Без категории';

        li.innerHTML = `
            <div class="tx-info">
                <span class="tx-category">Категория: ${categoryName}</span>
                <span class="tx-date">${formatDate(t.date)} ${t.comment ? `— ${t.comment}` : ''}</span>
            </div>
            <div class="tx-right" style="display: flex; align-items: center; gap: 15px;">
                <span class="tx-amount tx-amount--${isIncome ? 'income' : 'expense'}">
                    ${isIncome ? '+' : '−'} ${formatCurrency(t.amount)}
                </span>
                <button class="btn-del" data-id="${t.id}" title="Удалить">✗</button>
            </div>
        `;

        const delBtn = li.querySelector('.btn-del');
        delBtn.addEventListener('click', () => handlers.onDelete(t.id));
        
        delBtn.style.background = 'transparent';
        delBtn.style.border = 'none';
        delBtn.style.color = '#dc2626';
        delBtn.style.cursor = 'pointer';
        delBtn.style.fontSize = '1.2rem';

        fragment.appendChild(li);
    });

    listEl.appendChild(fragment);
}