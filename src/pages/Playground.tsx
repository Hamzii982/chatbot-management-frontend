import { useState } from "react";
import { useChatbots, useChatbotChat, useResetChatbot } from "../hooks/useChatbots";
import { 
    Send, 
    Bot, 
    User, 
    Settings2, 
    Sparkles, 
    Eraser, 
    FileSearch 
} from "lucide-react";
import type { ChatMessage } from "../types/api";

export default function Playground() {
    const [selectedBotId, setSelectedBotId] = useState<string>("");
    const [input, setInput] = useState("");
    const [messages, setMessages] = useState<ChatMessage[]>([]);

    const { data: chatbots } = useChatbots();
    const chatMutation = useChatbotChat();
    const resetMutation = useResetChatbot();

    const handleSend = () => {
        if (!input.trim() || !selectedBotId) return;
        const userMsg = input;
        setMessages([...messages, { role: "human", content: userMsg }]);
        setInput("");
        chatMutation.mutate(
        { id: Number(selectedBotId), message: userMsg },
        {
            onSuccess: (data) => {
            setMessages((prev) => [...prev, { 
                role: "ai", 
                content: data.response, 
                sources: data.sources 
            }]);
            },
            onError: (error) => {
            console.error("Fehler beim Senden der Nachricht:", error);
            setMessages((prev) => [...prev, { 
                role: "ai", 
                content: "Entschuldigung, es ist ein Fehler aufgetreten. Bitte versuchen Sie es erneut." 
            }]);
            },
        }
        );
    };

    const clearChat = () => {
        if (confirm("Clear this session?")) {
        setMessages([]);
        if (selectedBotId) {
            resetMutation.mutate(Number(selectedBotId), {
            onError: (error) => {
                console.error("Fehler beim Löschen des Chats:", error);
                alert("Chatverlauf konnte nicht gelöscht werden");
            },
            });
        }
        }
    };

    return (
        <div className="flex h-[calc(100vh-120px)] gap-6 p-4">
        {/* SIDEBAR: CONFIG */}
        <div className="w-80 bg-white rounded-2xl border border-slate-200 p-6 flex flex-col shadow-sm">
            <div className="flex items-center gap-2 mb-6">
            <Settings2 size={20} className="text-blue-600" />
            <h3 className="font-bold text-slate-800">Playground Einstellungen</h3>
            </div>

            <div className="space-y-6">
            <div>
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 block">
                Select Agent
                </label>
                <select 
                className="w-full border border-slate-200 rounded-xl p-3 bg-slate-50 outline-none focus:ring-2 ring-blue-500 transition-all"
                value={selectedBotId}
                onChange={(e) => setSelectedBotId(e.target.value)}
                >
                <option value="">Agent auswählen...</option>
                {chatbots?.map((bot) => (
                    <option key={bot.id} value={bot.id}>{bot.name}</option>
                ))}
                </select>
            </div>

            {selectedBotId && (
                <div className="p-4 bg-blue-50 rounded-xl border border-blue-100">
                <p className="text-xs text-blue-700 leading-relaxed">
                    <span className="font-bold uppercase block mb-1">Aktiver Prompt:</span>
                    {chatbots?.find((b) => b.id === Number(selectedBotId))?.system_prompt}
                </p>
                </div>
            )}

            <button 
                onClick={clearChat}
                className="flex items-center justify-center gap-2 w-full py-3 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-xl border border-dashed border-slate-300 transition-all text-sm font-semibold mt-auto"
            >
                <Eraser size={16} /> Session löschen
            </button>
            </div>
        </div>

        {/* CHAT AREA */}
        <div className="flex-1 bg-white rounded-2xl border border-slate-200 flex flex-col shadow-sm overflow-hidden">
            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-thin">
            {messages.length === 0 && (
                <div className="h-full flex flex-col items-center justify-center text-slate-400 space-y-4">
                <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center">
                    <Sparkles size={32} />
                </div>
                <p className="font-medium text-lg">Wählen Sie einen Agenten aus und starten Sie den Test.</p>
                </div>
            )}

            {messages.map((msg, i) => (
                <div key={i} className={`flex gap-4 ${msg.role === 'human' ? 'flex-row-reverse' : ''}`}>
                <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 shadow-sm ${
                    msg.role === 'human' ? 'bg-slate-900 text-white' : 'bg-blue-600 text-white'
                }`}>
                    {msg.role === 'human' ? <User size={18} /> : <Bot size={18} />}
                </div>
                
                <div className={`flex flex-col gap-2 max-w-[80%] ${msg.role === 'human' ? 'items-end' : ''}`}>
                    <div className={`p-4 rounded-2xl text-sm leading-relaxed ${
                    msg.role === 'human' 
                        ? 'bg-blue-600 text-white rounded-tr-none' 
                        : 'bg-slate-100 text-slate-800 rounded-tl-none'
                    }`}>
                    {msg.content}
                    </div>
                    
                    {msg.sources && msg.sources.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-1">
                        {msg.sources.map((s, idx) => (
                        <span key={idx} className="flex items-center gap-1 text-[10px] font-bold bg-white border border-slate-200 text-slate-500 px-2 py-1 rounded-lg">
                            <FileSearch size={10} /> {s.filename || "Source"}
                        </span>
                        ))}
                    </div>
                    )}
                </div>
                </div>
            ))}
            {chatMutation.isPending && (
                <div className="flex gap-4 animate-pulse">
                <div className="w-10 h-10 rounded-full bg-slate-200" />
                <div className="bg-slate-100 h-12 w-48 rounded-2xl rounded-tl-none" />
                </div>
            )}
            </div>

            {/* Input area */}
            <div className="p-6 bg-slate-50/50 border-t border-slate-100">
            <div className="relative max-w-4xl mx-auto">
                <input 
                type="text"
                placeholder={selectedBotId ? "Geben Sie Ihre Nachricht ein..." : "Wählen Sie zunächst einen Agenten aus..."}
                disabled={!selectedBotId || chatMutation.isPending}
                className="w-full bg-white border border-slate-200 rounded-2xl py-4 pl-6 pr-14 shadow-sm outline-none focus:ring-2 ring-blue-500 transition-all disabled:opacity-50"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                />
                <button 
                onClick={handleSend}
                disabled={!selectedBotId || chatMutation.isPending}
                className="absolute right-2 top-2 bottom-2 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition-all disabled:opacity-50 shadow-md shadow-blue-100"
                >
                <Send size={20} />
                </button>
            </div>
            </div>
        </div>
        </div>
    );
}