import ReactMarkdown from 'react-markdown';
import { FileJson } from 'lucide-react';
import { saveItem } from '../utils/storage';

interface PreviewPaneProps {
    content: string | null;
    stage: string;
}

export function PreviewPane({ content, stage }: PreviewPaneProps) {
    if (!content) {
        return (
            <div className="h-full flex items-center justify-center text-gray-400 bg-gray-50 border-l border-gray-200">
                <p>Preview will appear here...</p>
            </div>
        );
    }

    const isJson = stage === 'quiz-execution' || stage === 'course-execution' || stage === 'done';
    const isFinalStage = stage === 'quiz-execution' || stage === 'course-execution' || stage === 'done';

    const handleSave = () => {
        if (isFinalStage && isJson) {
            try {
                const data = JSON.parse(content);
                // Robust type detection
                const isQuizData = !!(data.sections || data.topic || data.total_questions);
                const type = isQuizData ? 'quiz' : 'course';

                const title = data.topic || data.course?.title || 'Untitled';
                saveItem(type, title, data);
                alert(`Saved to Library under ${type === 'quiz' ? 'Quizzes' : 'Courses'}!`);
            } catch (e) {
                console.error("Failed to parse JSON for saving", e);
            }
        }
    };

    const handleCopy = async () => {
        await navigator.clipboard.writeText(content);
        // Could add a toast notification here
    };

    return (
        <div className="h-full overflow-auto bg-gray-100 p-8">
            <div className="w-full max-w-3xl mx-auto bg-white shadow-lg rounded-xl border border-gray-200 p-12 mb-8">
                {isJson ? (
                    <div className="prose max-w-none prose-slate">
                        <div className="flex items-center justify-between mb-6 pb-4 border-b">
                            <div className="flex items-center gap-3">
                                <h2 className="text-2xl font-bold text-gray-800 m-0">Final Output</h2>
                                <span className="text-sm font-normal text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">JSON Data</span>
                            </div>
                            {isFinalStage && (
                                <div className="flex gap-2">
                                    <button
                                        onClick={handleCopy}
                                        className="flex items-center gap-2 px-3 py-2 text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors border border-gray-300"
                                        title="Copy to clipboard"
                                    >
                                        <FileJson size={16} /> Copy
                                    </button>
                                    <button
                                        onClick={handleSave}
                                        className="flex items-center gap-2 px-4 py-2 text-sm bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition-colors shadow-sm font-medium"
                                        title="Save to Library"
                                    >
                                        <FileJson size={16} /> Save
                                    </button>
                                </div>
                            )}
                        </div>
                        <pre className="bg-gray-900 text-gray-100 p-6 rounded-xl overflow-x-auto text-sm font-mono shadow-inner border border-gray-800 leading-relaxed">
                            <code>{JSON.stringify(JSON.parse(content), null, 2)}</code>
                        </pre>
                    </div>
                ) : (
                    <div className="prose prose-lg max-w-none prose-slate prose-headings:font-bold prose-h1:text-4xl prose-h1:text-gray-900 prose-h2:text-2xl prose-h2:border-b prose-h2:pb-2 prose-h2:mt-10 prose-h2:text-gray-800 prose-li:text-gray-600 prose-p:text-gray-600 prose-strong:text-gray-900">
                        <ReactMarkdown>{content}</ReactMarkdown>
                    </div>
                )}
            </div>
        </div>
    );
}
