import { BookOpen, GraduationCap, Calendar, Trash2 } from 'lucide-react';
import type { SavedItem } from '../utils/storage';

interface ItemCardProps {
    item: SavedItem;
    onClick: () => void;
    onDelete: () => void;
}

export function ItemCard({ item, onClick, onDelete }: ItemCardProps) {
    const handleDelete = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (confirm(`Delete "${item.title}"?`)) {
            onDelete();
        }
    };

    return (
        <div
            onClick={onClick}
            className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-lg transition-all cursor-pointer group relative"
        >
            <button
                onClick={handleDelete}
                className="absolute top-4 right-4 p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
                title="Delete"
            >
                <Trash2 size={16} />
            </button>

            <div className="flex items-start gap-4">
                <div className={`p-3 rounded-lg ${item.type === 'course' ? 'bg-blue-100 text-blue-600' : 'bg-emerald-100 text-emerald-600'}`}>
                    {item.type === 'course' ? <BookOpen size={24} /> : <GraduationCap size={24} />}
                </div>

                <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-900 text-lg mb-1 truncate">
                        {item.title}
                    </h3>
                    {item.topic && (
                        <p className="text-sm text-gray-600 mb-2 truncate">{item.topic}</p>
                    )}
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                        <Calendar size={14} />
                        <span>{new Date(item.createdAt).toLocaleDateString()}</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
