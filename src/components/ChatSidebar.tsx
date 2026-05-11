// components/chat/ChatSidebar.tsx
import { Bot, Plus, Trash2, MessageSquare } from "lucide-react";

interface Thread {
    id: number;
    title: string;
    updated_at: string;
}

interface Props {
    threads: Thread[];
    activeThreadId: number | null;
    chatbotName: string;
    onSelectThread: (id: number) => void;
    onNewThread: () => void;
    onDeleteThread: (id: number) => void;
}

export default function ChatSidebar({
    threads, activeThreadId, chatbotName,
    onSelectThread, onNewThread, onDeleteThread
}: Props) {
    return (
        <aside className="w-64 shrink-0 bg-white border-r flex flex-col h-full">
            {/* Header */}
            <div className="p-4 border-b">
                <div className="flex items-center gap-2 mb-3">
                    <Bot size={18} className="text-blue-600" />
                    <span className="font-semibold text-sm truncate">{chatbotName}</span>
                </div>
                <button
                    onClick={onNewThread}
                    className="w-full flex items-center gap-2 px-3 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-all"
                >
                    <Plus size={16} />
                    New Chat
                </button>
            </div>

            {/* Thread List */}
            <div className="flex-1 overflow-y-auto p-2 space-y-1">
                {threads.length === 0 && (
                    <p className="text-xs text-slate-400 text-center mt-6">No conversations yet</p>
                )}
                {threads.map(thread => (
                    <div
                        key={thread.id}
                        onClick={() => onSelectThread(thread.id)}
                        className={`group flex items-center gap-2 px-3 py-2.5 rounded-lg cursor-pointer transition-all ${
                            activeThreadId === thread.id
                                ? "bg-blue-50 text-blue-700"
                                : "hover:bg-slate-100 text-slate-700"
                        }`}
                    >
                        <MessageSquare size={14} className="shrink-0 opacity-60" />
                        <span className="text-sm truncate flex-1">{thread.title}</span>
                        <button
                            onClick={(e) => { e.stopPropagation(); onDeleteThread(thread.id); }}
                            className="opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-600 transition-all"
                        >
                            <Trash2 size={13} />
                        </button>
                    </div>
                ))}
            </div>
        </aside>
    );
}