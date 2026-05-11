import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { chatbotsAPI } from "../api/apiClient";
import type { ChatBot, ChatMessage } from "../types/api";
import { useEffect, useState } from "react";

interface Thread {
    id: number;
    title: string;
    updated_at: string;
}

// Query Hooks
export function useChatbots() {
    return useQuery({
        queryKey: ["chatbots"],
        queryFn: chatbotsAPI.getAll,
    });
}

export function useActivatedChatbots() {
  return useQuery({
    queryKey: ["chatbots-activated"],
    queryFn: chatbotsAPI.getActivated,
  });
}

export function useChatbotDocuments(botId: number | null) {
    return useQuery({
        queryKey: ["chatbot-documents", botId],
        queryFn: () => (botId ? chatbotsAPI.getDocuments(botId) : Promise.resolve([])),
        enabled: !!botId,
    });
}

export function useUploadMarkdown() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({
            id,
            filename,
            content,
        }: {
            id: number;
            filename: string;
            content: string;
        }) => chatbotsAPI.uploadMarkdown(id, filename, content),
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: ["chatbot-documents", variables.id] });
        },
    });
}

// Mutation Hooks
export function useCreateChatbot() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: chatbotsAPI.create,
        onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["chatbots"] });
        },
    });
}

export function useUpdateChatbot() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ id, data }: { id: number; data: Partial<ChatBot> }) =>
        chatbotsAPI.update(id, data),
        onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["chatbots"] });
        },
    });
}

export function useDeleteChatbot() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: chatbotsAPI.delete,
        onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["chatbots"] });
        },
    });
}

export function useVectorizeChatbot() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: chatbotsAPI.vectorize,
        onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["chatbots"] });
        },
    });
}

export function useUploadChatbotPdfs() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ id, files }: { id: number; files: FormData }) =>
        chatbotsAPI.uploadPdfs(id, files),
        onSuccess: (_, { id }) => {
        queryClient.invalidateQueries({ queryKey: ["chatbot-documents", id] });
        },
    });
}

export function useDeleteChatbotDocument() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: chatbotsAPI.deleteDocument,
        onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["chatbot-documents"] });
        },
    });
}

export function useChatbotChat() {
    return useMutation({
        mutationFn: ({ id, message }: { id: number; message: string }) =>
        chatbotsAPI.chat(id, message),
    });
}

export function useResetChatbot() {
    return useMutation({
        mutationFn: chatbotsAPI.resetChat,
    });
}

type MemoryMode = "long" | "short" | "none";

export function useChat(chatbotId: number, disableMemory = false) {
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [isStreaming, setIsStreaming] = useState(false);
    const [activeThreadId, setActiveThreadId] = useState<number | null>(null);
    const [threads, setThreads] = useState<Thread[]>([]);
    const [memoryMode, setMemoryMode] = useState<MemoryMode>("none");

    // Skip all memory logic if disabled or no valid chatbotId
    useEffect(() => {
        if (disableMemory || !chatbotId) return;
        chatbotsAPI.getChatbotInfo(chatbotId).then(info => {
            if (info.long_term_memory) setMemoryMode("long");
            else if (info.short_term_memory) setMemoryMode("short");
            else setMemoryMode("none");
        });
    }, [chatbotId, disableMemory]);

    // Reset messages when chatbot changes in playground
    useEffect(() => {
        if (disableMemory) {
            setMessages([]);
            setActiveThreadId(null);
        }
    }, [chatbotId, disableMemory]);

    // 2. Load history based on memory mode
    useEffect(() => {
        if (disableMemory || !chatbotId) return;
        if (memoryMode === "long") {
            // Load thread list for sidebar
            chatbotsAPI.listThreads(chatbotId).then(setThreads).catch(console.error);
        } else if (memoryMode === "short") {
            // Load latest thread messages silently
            chatbotsAPI.getLatestThreadMessages(chatbotId).then(history => {
                if (history?.length) {
                    setMessages(history.map((m: any) => ({
                        role: m.is_user ? "user" : "bot",
                        content: m.content,
                    })));
                }
            }).catch(console.error);
        }
        // "none" — nothing to load
    }, [memoryMode, chatbotId, disableMemory]);

    const loadThread = async (threadId: number) => {
        const history = await chatbotsAPI.getThreadMessages(chatbotId, threadId);
        setMessages(history.map((m: any) => ({
            role: m.is_user ? "user" : "bot",
            content: m.content,
        })));
        setActiveThreadId(threadId);
    };

    const sendMessage = async (content: string) => {
        if (!content.trim() || isStreaming) return;

        setMessages(prev => [...prev, { role: "user", content }]);
        setMessages(prev => [...prev, { role: "bot", content: "" }]);
        setIsStreaming(true);

        try {
            await chatbotsAPI.chatStream(
                chatbotId,
                content,
                disableMemory ? null : activeThreadId,  // null = backend creates new thread
                (chunk, threadId) => {
                    // Capture thread_id from first event
                    if (!disableMemory && threadId && !activeThreadId) {
                        setActiveThreadId(threadId);
                        // Add new thread to sidebar list
                        if (memoryMode === "long") {
                            chatbotsAPI.listThreads(chatbotId).then(setThreads);
                        }
                    }
                    if (chunk) {
                    setMessages(prev => {
                        const next = [...prev];
                        const last = next.length - 1;
                        next[last] = { ...next[last], content: next[last].content + chunk };
                        return next;
                        });
                    }
                },
                disableMemory
            );
        } catch (error) {
            console.error("Streaming failed", error);
        } finally {
            setIsStreaming(false);
        }
    };

    const newThread = () => {
        setMessages([]);
        setActiveThreadId(null);
    };

    return { messages, isStreaming, sendMessage, setMessages, threads, setThreads, activeThreadId, loadThread, newThread, memoryMode };
}