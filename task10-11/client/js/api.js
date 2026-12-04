const BASE_URL = 'http://localhost:3001';

async function request(url, options = {}) {
    const response = await fetch(url, {
        headers: { 'Content-Type': 'application/json' },
        ...options
    });
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Ошибка: ${response.status}`);
    }
    return response.json();
}

export async function getCategories() {
    return await request(`${BASE_URL}/categories`);
}

export async function addCategory(data) {
    return await request(`${BASE_URL}/categories`, {
        method: 'POST',
        body: JSON.stringify(data)
    });
}

export async function getTransactions(filters = {}) {
    const params = new URLSearchParams();
    if (filters.type) params.append('type', filters.type);
    if (filters.category_id) params.append('category_id', filters.category_id);
    if (filters.from) params.append('from', filters.from);
    if (filters.to) params.append('to', filters.to);

    const queryString = params.toString();
    const url = `${BASE_URL}/transactions${queryString ? `?${queryString}` : ''}`;
    return await request(url);
}

export async function addTransaction(data) {
    return await request(`${BASE_URL}/transactions`, {
        method: 'POST',
        body: JSON.stringify(data)
    });
}

export async function deleteTransaction(id) {
    return await request(`${BASE_URL}/transactions/${id}`, { method: 'DELETE' });
}
export async function deleteCategory(id) {
    return await request(`${BASE_URL}/categories/${id}`, { method: 'DELETE' });
}