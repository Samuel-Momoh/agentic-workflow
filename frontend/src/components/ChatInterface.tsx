import React, { useState, useRef, useEffect } from 'react';
import { Send, User, Bot, ThumbsUp, ThumbsDown } from 'lucide-react';
import clsx from 'clsx';

interface Message {
    role: 'user' | 'assistant';
    content: string;
}

interface ChatInterfaceProps {
    messages: Message[];
    onSend: (input: string) => void;
    actions: string[];
    onAction: (action: string) => void;
    loading: boolean;
    stage: string;
}

export function ChatInterface({ messages, onSend, actions, onAction, loading, stage }: ChatInterfaceProps) {
    const [input, setInput] = useState('');
    const endRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (input.trim() && !loading) {
            onSend(input);
            setInput('');
        }
    };

    return (
        <div className="flex flex-col h-full bg-gray-50">
            {/* Header */}
            <div className="p-4 border-b bg-white shadow-sm flex items-center justify-between">
                <h1 className="font-semibold text-lg text-gray-800">Agent Workflow</h1>
                <span className="text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded-full uppercase tracking-wider font-medium">
                    {stage.replace(/-/g, ' ')}
                </span>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-auto p-4 space-y-4">
                {messages.map((msg, i) => (
                    <div
                        key={i}
                        className={clsx(
                            "flex gap-3 max-w-[85%]",
                            msg.role === 'user' ? "ml-auto flex-row-reverse" : "mr-auto"
                        )}
                    >
                        <div className={clsx(
                            "w-8 h-8 rounded-full flex items-center justify-center shrink-0",
                            msg.role === 'user' ? "bg-blue-600 text-white" : "bg-emerald-600 text-white"
                        )}>
                            {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
                        </div>

                        <div className={clsx(
                            "p-3 rounded-lg text-sm leading-relaxed shadow-sm",
                            msg.role === 'user'
                                ? "bg-blue-600 text-white rounded-tr-none"
                                : "bg-white text-gray-800 border border-gray-200 rounded-tl-none"
                        )}>
                            {msg.content}
                        </div>
                    </div>
                ))}
                {loading && (
                    <div className="flex gap-3 mr-auto">
                        <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center animate-pulse">
                            <Bot size={16} />
                        </div>
                        <div className="bg-white border p-3 rounded-lg rounded-tl-none text-gray-400 text-sm">
                            Thinking...
                        </div>
                    </div>
                )}
                <div ref={endRef} />
            </div>

            {/* Actions */}
            {actions.length > 0 && !loading && (
                <div className="px-4 py-2 flex gap-2 justify-center">
                    {actions.includes('approve') && (
                        <button
                            onClick={() => onAction('approve')}
                            className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg shadow-sm transition-colors font-medium"
                        >
                            <ThumbsUp size={18} /> Approve
                        </button>
                    )}
                    {actions.includes('reject') && (
                        <button
                            onClick={() => onAction('reject')}
                            className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg shadow-sm transition-colors font-medium"
                        >
                            <ThumbsDown size={18} /> Reject
                        </button>
                    )}
                </div>
            )}

            {/* Input */}
            <form onSubmit={handleSubmit} className="p-4 bg-white border-t">
                <div className="flex gap-2">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder={actions.length > 0 ? "Refine feedback..." : "Type a message..."}
                        className="flex-1 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-shadow"
                        disabled={loading}
                    />
                    <button
                        type="submit"
                        disabled={!input.trim() || loading}
                        className="p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                        <Send size={20} />
                    </button>
                </div>
            </form>
        </div>
    );
}
