import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, GraduationCap, Plus } from 'lucide-react';
import { getItems } from '../utils/storage';
import type { SavedItem } from '../utils/storage';
import { ItemCard } from './ItemCard';

export function LibraryView() {
    const [items, setItems] = useState<SavedItem[]>([]);
    const [filter, setFilter] = useState<'all' | 'course' | 'quiz'>('all');
    const navigate = useNavigate();

    useEffect(() => {
        loadItems();
    }, []);

    const loadItems = () => {
        setItems(getItems());
    };

    const filteredItems = items.filter(item =>
        filter === 'all' || item.type === filter
    );

    const handleItemClick = (item: SavedItem) => {
        navigate(`/view/${item.id}`);
    };

    const handleDelete = () => {
        loadItems(); // Refresh after delete
    };

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
                <div className="max-w-7xl mx-auto px-6 py-4">
                    <div className="flex items-center justify-between">
                        <h1 className="text-2xl font-bold text-gray-900">My Library</h1>
                        <button
                            onClick={() => navigate('/')}
                            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors shadow-sm"
                        >
                            <Plus size={20} /> Create New
                        </button>
                    </div>

                    {/* Filter Tabs */}
                    <div className="flex gap-2 mt-4">
                        <button
                            onClick={() => setFilter('all')}
                            className={`px-4 py-2 rounded-lg font-medium transition-colors ${filter === 'all'
                                ? 'bg-gray-900 text-white'
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                }`}
                        >
                            All ({items.length})
                        </button>
                        <button
                            onClick={() => setFilter('course')}
                            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${filter === 'course'
                                ? 'bg-blue-600 text-white'
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                }`}
                        >
                            <BookOpen size={16} /> Courses ({items.filter(i => i.type === 'course').length})
                        </button>
                        <button
                            onClick={() => setFilter('quiz')}
                            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${filter === 'quiz'
                                ? 'bg-emerald-600 text-white'
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                }`}
                        >
                            <GraduationCap size={16} /> Quizzes ({items.filter(i => i.type === 'quiz').length})
                        </button>
                    </div>
                </div>
            </div>

            {/* Content */}
            <div className="max-w-7xl mx-auto px-6 py-8">
                {filteredItems.length === 0 ? (
                    <div className="text-center py-20">
                        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 mb-4">
                            {filter === 'course' ? <BookOpen size={32} className="text-gray-400" /> :
                                filter === 'quiz' ? <GraduationCap size={32} className="text-gray-400" /> :
                                    <BookOpen size={32} className="text-gray-400" />}
                        </div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">
                            No {filter === 'all' ? 'items' : filter === 'course' ? 'courses' : 'quizzes'} yet
                        </h3>
                        <p className="text-gray-600 mb-6">
                            Create your first {filter === 'all' ? 'course or quiz' : filter} to get started
                        </p>
                        <button
                            onClick={() => navigate('/')}
                            className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors shadow-sm font-medium"
                        >
                            <Plus size={20} /> Create New
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredItems.map(item => (
                            <ItemCard
                                key={item.id}
                                item={item}
                                onClick={() => handleItemClick(item)}
                                onDelete={handleDelete}
                            />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
