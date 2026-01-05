export const saveItem = (type, title, data) => {
    const item = {
        id: crypto.randomUUID(),
        type,
        title,
        topic: data.topic || data.course?.title || title,
        data,
        createdAt: new Date().toISOString(),
    };
    const items = getItems();
    items.push(item);
    localStorage.setItem('saved-items', JSON.stringify(items));
    return item;
};
export const getItems = () => {
    const stored = localStorage.getItem('saved-items');
    return stored ? JSON.parse(stored) : [];
};
export const getItemById = (id) => {
    const items = getItems();
    return items.find(item => item.id === id);
};
export const deleteItem = (id) => {
    const items = getItems().filter(item => item.id !== id);
    localStorage.setItem('saved-items', JSON.stringify(items));
};
