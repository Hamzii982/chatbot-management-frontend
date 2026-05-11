import { useParams, useLocation, useNavigate } from "react-router-dom";
import { useState, useEffect, useRef } from "react";
import { useMutation } from "@tanstack/react-query";
import { chatbotsAPI } from "../../api/apiClient";
import { Send, Trash2, Bot, User, Home } from "lucide-react";
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

import { useChat } from "../../hooks/useChatbots";
import ChatSidebar from "../../components/ChatSidebar";

export default function Chat() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const chatbotName = location.state?.name || "AI Assistant";

  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  
  // Use your new custom hook for streaming
  const { messages, isStreaming, sendMessage, setMessages, threads, setThreads, activeThreadId, loadThread, newThread, memoryMode } = useChat(Number(id));

  // Auto-scroll to bottom whenever messages change
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const resetMutation = useMutation({
    mutationFn: () => chatbotsAPI.resetChat(Number(id)),
    onSuccess: () => {
      setMessages([]);
      alert("Chat-Verlauf gelöscht!");
    },
    onError: (error) => {
      console.error("Fehler beim Zurücksetzen des Chats:", error);
      alert("Chatverlauf konnte nicht gelöscht werden");
    },
  });

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || isStreaming) return;

    const userMessage = input;
    setInput("");
    await sendMessage(userMessage);
  };

  const handleDeleteThread = async (threadId: number) => {
    if (!window.confirm("Thread löschen?")) return;
    await chatbotsAPI.deleteThread(Number(id), threadId);
    if (activeThreadId === threadId) newThread();
    chatbotsAPI.listThreads(Number(id)).then(setThreads);
  };

  return (
    <div className="flex h-screen bg-slate-50 font-sans text-slate-900">

      {/* Sidebar only for long_term_memory */}
        {memoryMode === "long" && (
          <ChatSidebar
            threads={threads}
            activeThreadId={activeThreadId}
            chatbotName={chatbotName}
            onSelectThread={loadThread}
            onNewThread={newThread}
            onDeleteThread={handleDeleteThread}
          />
        )}
      {/* HEADER - Remains same */}
      <div className="flex flex-col flex-1 min-w-0">
        <header className="flex items-center justify-between px-6 py-4 bg-white border-b shadow-sm z-10">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate("/")}
              className="w-10 h-10 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-600 hover:text-slate-900 transition-all"
              title="Zurück zur Startseite"
            >
              <Home size={24} />
            </button>
            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
              <Bot size={24} />
            </div>
            <div>
              <h1 className="font-bold text-lg leading-tight">{chatbotName}</h1>
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                <span className="text-xs text-slate-500 font-medium">Online</span>
              </div>
            </div>
          </div>
          <button
            onClick={() => window.confirm("Verlauf löschen?") && resetMutation.mutate()}
            className="flex items-center gap-2 text-sm font-medium text-red-500 hover:bg-red-50 px-3 py-2 rounded-lg transition-all"
          >
            <Trash2 size={16} />
            <span className="hidden sm:inline">Chat löschen</span>
          </button>
        </header>

        {/* CHAT BODY */}
        <main ref={scrollRef} className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 scroll-smooth">
          {messages.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center text-slate-400 space-y-2">
              <Bot size={48} strokeWidth={1} />
              <p className="text-sm">Starten Sie eine Unterhaltung mit {chatbotName}</p>
            </div>
          )}

          {messages.map((msg, i) => (
            <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
              <div className={`flex gap-3 max-w-[85%] md:max-w-[70%] ${msg.role === "user" ? "flex-row-reverse" : "flex-row"}`}>
                <div className={`mt-auto w-8 h-8 rounded-full flex items-center justify-center shrink-0 shadow-sm ${
                  msg.role === "user" ? "bg-blue-600 text-white" : "bg-white border text-slate-600"
                }`}>
                  {msg.role === "user" ? <User size={14} /> : <Bot size={14} />}
                </div>

                {/* MESSAGE CONTENT with Markdown support */}
                <div className={`p-4 rounded-2xl shadow-sm ${
                  msg.role === "user"
                    ? "bg-blue-600 text-white rounded-br-none"
                    : "bg-white border border-slate-200 text-slate-800 rounded-bl-none"
                }`}>
                  <div className="text-sm md:text-base prose prose-slate max-w-none prose-sm sm:prose-base 
                                  prose-p:leading-relaxed prose-pre:bg-slate-800 prose-pre:text-white
                                  prose-strong:text-inherit">
                    {msg.role === "bot" ? (
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>
                        {msg.content}
                      </ReactMarkdown>
                    ) : (
                      <p className="whitespace-pre-wrap">{msg.content}</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}

          {isStreaming && messages[messages.length - 1]?.content === "" && (
            <div className="flex justify-start">
              <div className="bg-white border border-slate-200 p-4 rounded-2xl rounded-bl-none shadow-sm flex gap-1">
                <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce"></span>
                <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:0.4s]"></span>
              </div>
            </div>
          )}
        </main>

        {/* INPUT AREA */}
        <footer className="p-4 bg-white border-t">
          <form onSubmit={handleSend} className="max-w-4xl mx-auto flex items-center gap-3 bg-slate-100 p-2 rounded-2xl focus-within:ring-2 ring-blue-500 transition-all">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Frag, was Sie wollen..."
              className="flex-1 bg-transparent border-none px-4 py-2 focus:outline-none text-slate-800"
            />
            <button
              type="submit"
              disabled={!input.trim() || isStreaming}
              className="bg-blue-600 text-white p-2.5 rounded-xl hover:bg-blue-700 disabled:opacity-50 transition-all active:scale-95"
            >
              <Send size={20} />
            </button>
          </form>
          <p className="text-[10px] text-center text-slate-400 mt-2 uppercase tracking-widest font-semibold">
            Powered by ZimaTec AI
          </p>
        </footer>
      </div>
    </div>
  );
}