import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Library } from 'lucide-react';
import { ChatInterface } from './ChatInterface';
import { PreviewPane } from './PreviewPane';

interface Message {
    role: 'user' | 'assistant';
    content: string;
}

type Stage = 'select-domain' | 'quiz-outline' | 'quiz-preview' | 'quiz-execution' | 'course-outline' | 'course-preview' | 'course-execution' | 'done';

export function CreateView() {
    const [workflowId, setWorkflowId] = useState<string | null>(null);
    const [messages, setMessages] = useState<Message[]>([
        { role: 'assistant', content: 'Welcome! I can help you create Quizzes or Courses. What would you like to build today?' }
    ]);
    const [content, setContent] = useState<string | null>(null);
    const [stage, setStage] = useState<Stage>('select-domain');
    const [actions, setActions] = useState<string[]>([]);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleSend = async (input: string) => {
        setLoading(true);
        setMessages(prev => [...prev, { role: 'user', content: input }]);

        try {
            const payload: any = { input };
            if (workflowId) {
                payload.workflowId = workflowId;
            } else {
                payload.action = 'start';
            }

            const res = await axios.post('/chat', payload);
            handleResponse(res.data);
        } catch (error) {
            console.error(error);
            setMessages(prev => [...prev, { role: 'assistant', content: 'Sorry, something went wrong.' }]);
        } finally {
            setLoading(false);
        }
    };

    const handleAction = async (action: string) => {
        setLoading(true);
        // Add user message for the action
        const actionLabel = action.charAt(0).toUpperCase() + action.slice(1);
        setMessages(prev => [...prev, { role: 'user', content: actionLabel }]);

        try {
            const res = await axios.post('/chat', {
                workflowId,
                action
            });
            handleResponse(res.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleResponse = (data: any) => {
        setWorkflowId(data.workflowId);
        setStage(data.stage);

        const isFinalStage = data.stage === 'quiz-execution' || data.stage === 'course-execution' || data.stage === 'done';
        setActions(isFinalStage ? [] : (data.actions || []));

        let outputContent = "";
        if (typeof data.output === 'string') {
            outputContent = data.output;
        } else {
            outputContent = JSON.stringify(data.output);
        }

        if (data.stage.includes('outline') || data.stage.includes('preview') || data.stage.includes('execution') || data.stage === 'done') {
            setContent(outputContent);
        }

        let botMsg = "";
        if (data.stage.includes('outline')) botMsg = "Here is the outline. Please review and Approve, or provide feedback to Refine.";
        else if (data.stage.includes('preview')) botMsg = "I've generated a preview. Does this look good?";
        else if (data.stage === 'done') botMsg = "All done! Here is your final result.";
        else botMsg = "Proceeding...";

        setMessages(prev => [...prev, { role: 'assistant', content: botMsg }]);
    };

    return (
        <div className="flex h-screen w-full overflow-hidden bg-gray-100 font-sans relative">
            {/* Library Button */}
            <button
                onClick={() => navigate('/library')}
                className="absolute top-4 right-4 z-20 flex items-center gap-2 px-4 py-2 bg-white hover:bg-gray-50 text-gray-700 rounded-lg transition-colors shadow-md border border-gray-200"
            >
                <Library size={20} /> Library
            </button>

            <div className="w-1/3 min-w-[350px] h-full border-r border-gray-200">
                <ChatInterface
                    messages={messages}
                    onSend={handleSend}
                    actions={actions}
                    onAction={handleAction}
                    loading={loading}
                    stage={stage}
                />
            </div>
            <div className="flex-1 h-full">
                <PreviewPane content={content} stage={stage} />
            </div>
        </div>
    );
}
