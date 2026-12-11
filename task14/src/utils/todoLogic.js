export function filterTasks(tasks, filter) {
    if (filter === 'active') return tasks.filter(t => !t.completed);
    if (filter === 'completed') return tasks.filter(t => t.completed);
    return tasks;
}

export function sortTasks(tasks, sortBy) {
    const copy = [...tasks];
    switch (sortBy) {
        case 'alpha-asc': return copy.sort((a, b) => a.text.localeCompare(b.text));
        case 'alpha-desc': return copy.sort((a, b) => b.text.localeCompare(a.text));
        case 'date-desc': return copy.sort((a, b) => b.createdAt - a.createdAt);
        case 'date-asc': return copy.sort((a, b) => a.createdAt - b.createdAt);
        default: return copy;
    }
}