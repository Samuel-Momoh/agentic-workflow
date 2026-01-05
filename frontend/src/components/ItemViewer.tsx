import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { getItemById } from '../utils/storage';

export function ItemViewer() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const item = id ? getItemById(id) : undefined;

    if (!item) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">Item not found</h2>
                    <button
                        onClick={() => navigate('/library')}
                        className="text-blue-600 hover:underline"
                    >
                        Return to Library
                    </button>
                </div>
            </div>
        );
    }

    const isQuiz = item.type === 'quiz';

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
                <div className="max-w-5xl mx-auto px-6 py-4">
                    <div className="flex items-center justify-between">
                        <button
                            onClick={() => navigate('/library')}
                            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
                        >
                            <ArrowLeft size={20} /> Back to Library
                        </button>
                    </div>
                </div>
            </div>

            {/* Content */}
            <div className="max-w-5xl mx-auto px-6 py-8">
                <div className="bg-white rounded-xl border border-gray-200 p-12 shadow-sm">
                    {isQuiz ? (
                        <QuizViewer data={item.data} />
                    ) : (
                        <CourseViewer data={item.data} />
                    )}
                </div>
            </div>
        </div>
    );
}

function QuizViewer({ data }: { data: any }) {
    return (
        <div className="prose prose-lg max-w-none">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{data.topic}</h1>
            <div className="flex gap-4 text-sm text-gray-600 mb-8">
                <span>Subject: {data.subject}</span>
                <span>•</span>
                <span>Difficulty: {data.difficulty}</span>
                <span>•</span>
                <span>{data.total_questions} Questions</span>
            </div>

            {data.sections?.map((section: any, idx: number) => (
                <div key={idx} className="mb-12">
                    <h2 className="text-2xl font-bold text-gray-800 border-b pb-3 mb-6">{section.title}</h2>
                    {section.quiz?.map((q: any, qIdx: number) => (
                        <div key={qIdx} className="mb-8 p-6 bg-gray-50 rounded-lg border border-gray-200">
                            <p className="font-semibold text-gray-900 mb-4">
                                {qIdx + 1}. {q.question}
                            </p>
                            <div className="space-y-2 mb-4">
                                {Object.entries(q.options).map(([key, value]: [string, any]) => (
                                    <div
                                        key={key}
                                        className={`p-3 rounded-lg ${key === q.correct_answer
                                            ? 'bg-green-100 border-2 border-green-500 font-medium'
                                            : 'bg-white border border-gray-300'
                                            }`}
                                    >
                                        <span className="font-semibold">{key}.</span> {value}
                                    </div>
                                ))}
                            </div>
                            <div className="text-sm text-green-700 font-medium">
                                ✓ Correct Answer: {q.correct_answer}
                            </div>
                        </div>
                    ))}
                </div>
            ))}
        </div>
    );
}

function CourseViewer({ data }: { data: any }) {
    const course = data.course || data;

    return (
        <div className="prose prose-lg max-w-none">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{course.title}</h1>
            <p className="text-lg text-gray-600 mb-4">{course.summary}</p>
            <div className="text-sm text-gray-500 mb-8">
                Total Duration: {course.totalDurationHours} hours
            </div>

            <h2 className="text-2xl font-bold text-gray-800 mt-10 mb-4">Learning Outcomes</h2>
            <ul className="list-disc pl-6 mb-8">
                {course.learningOutcomes?.map((outcome: string, idx: number) => (
                    <li key={idx} className="text-gray-700">{outcome}</li>
                ))}
            </ul>

            <h2 className="text-2xl font-bold text-gray-800 mt-10 mb-6">Course Modules</h2>
            {course.modules?.map((module: any, idx: number) => (
                <div key={idx} className="mb-10 p-6 bg-gray-50 rounded-lg border border-gray-200">
                    <h3 className="text-xl font-bold text-gray-900 mb-2">{module.title}</h3>
                    <p className="text-sm text-gray-600 mb-4">Duration: {module.durationHours} hours</p>
                    <p className="text-gray-700 mb-4">{module.description}</p>

                    {module.lessons && module.lessons.length > 0 && (
                        <>
                            <h4 className="font-semibold text-gray-800 mb-2">Lessons:</h4>
                            <ul className="list-disc pl-6 mb-4">
                                {module.lessons.map((lesson: any, lIdx: number) => (
                                    <li key={lIdx} className="text-gray-700">
                                        <span className="font-medium">{lesson.title}</span> ({lesson.durationHours}h)
                                        {lesson.topics && lesson.topics.length > 0 && (
                                            <ul className="list-circle pl-6 mt-1">
                                                {lesson.topics.map((topic: string, tIdx: number) => (
                                                    <li key={tIdx} className="text-gray-600 text-sm">{topic}</li>
                                                ))}
                                            </ul>
                                        )}
                                    </li>
                                ))}
                            </ul>
                        </>
                    )}

                    {module.activities && module.activities.length > 0 && (
                        <>
                            <h4 className="font-semibold text-gray-800 mb-2">Activities:</h4>
                            <ul className="list-disc pl-6 mb-4">
                                {module.activities.map((activity: string, aIdx: number) => (
                                    <li key={aIdx} className="text-gray-700">{activity}</li>
                                ))}
                            </ul>
                        </>
                    )}

                    {module.assessments && module.assessments.length > 0 && (
                        <>
                            <h4 className="font-semibold text-gray-800 mb-2">Assessments:</h4>
                            <ul className="list-disc pl-6">
                                {module.assessments.map((assessment: string, asIdx: number) => (
                                    <li key={asIdx} className="text-gray-700">{assessment}</li>
                                ))}
                            </ul>
                        </>
                    )}
                </div>
            ))}
        </div>
    );
}
