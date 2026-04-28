import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { chatbotsAPI } from "../api/apiClient";
import type { ChatBot, ChatMessage } from "../types/api";
import { useState } from "react";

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

export function useChat(chatbotId: number) {
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [isStreaming, setIsStreaming] = useState(false);

    const sendMessage = async (content: string) => {
        if (!content.trim() || isStreaming) return;
    
        // 1. Add User Message
        setMessages(prev => [...prev, { role: "user", content }]);
        
        // 2. Add empty Bot Message placeholder
        setMessages(prev => [...prev, { role: "bot", content: "" }]);
        
        setIsStreaming(true);
    
        try {
            await chatbotsAPI.chatStream(chatbotId, content, (chunk) => {
            setMessages(prev => {
                const newMessages = [...prev];
                const lastIndex = newMessages.length - 1;
                newMessages[lastIndex] = {
                ...newMessages[lastIndex],
                content: newMessages[lastIndex].content + chunk
                };
                return newMessages;
            });
            });
        } catch (error) {
            console.error("Streaming failed", error);
        } finally {
            setIsStreaming(false);
        }
    };

    return { messages, isStreaming, sendMessage, setMessages };
}