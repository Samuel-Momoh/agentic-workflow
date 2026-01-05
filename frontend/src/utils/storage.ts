export interface SavedItem {
    id: string;
    type: 'course' | 'quiz';
    title: string;
    topic?: string;
    data: any;
    createdAt: string;
}

export const saveItem = (type: 'course' | 'quiz', title: string, data: any): SavedItem => {
    const item: SavedItem = {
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

export const getItems = (): SavedItem[] => {
    const stored = localStorage.getItem('saved-items');
    return stored ? JSON.parse(stored) : [];
};

export const getItemById = (id: string): SavedItem | undefined => {
    const items = getItems();
    return items.find(item => item.id === id);
};

export const deleteItem = (id: string): void => {
    const items = getItems().filter(item => item.id !== id);
    localStorage.setItem('saved-items', JSON.stringify(items));
};
