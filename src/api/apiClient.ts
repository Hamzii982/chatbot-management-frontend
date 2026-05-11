import axios from "axios";
import type { AxiosInstance, InternalAxiosRequestConfig } from "axios";
import type { ChatBot, Model, Document, ChatResponse, Statistics, TokenUsage, AuthResponse, LoginRequest, ChatMessage } from "../types/api";

let apiClient: AxiosInstance;

// Initialize API Client
export function initApiClient(token?: string): AxiosInstance {
    const baseURL = import.meta.env.VITE_API_URL || "http://localhost:8000";
    const timeout = import.meta.env.VITE_API_TIMEOUT || 5000;

    apiClient = axios.create({
        baseURL,
        timeout: parseInt(timeout),
    });

    // Request Interceptor - Inject Authorization Token
    apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
        const authToken = token || localStorage.getItem("token");
        if (authToken) {
        config.headers.Authorization = `Bearer ${authToken}`;
        }
        return config;
    });

    // Response Interceptor - Handle errors
    apiClient.interceptors.response.use(
        (response) => response,
        (error) => {
        if (error.response?.status === 401) {
            // Token expired or invalid - components will handle gracefully
            localStorage.removeItem("token");
        }
        return Promise.reject(error);
        }
    );

    return apiClient;
}

// Ensure apiClient is initialized
export function getApiClient(): AxiosInstance {
    if (!apiClient) {
        initApiClient();
    }
    return apiClient;
}

// ============ CHATBOT ENDPOINTS ============
export const chatbotsAPI = {
    // Get all chatbots (for admin)
    getAll: () => 
        getApiClient().get<ChatBot[]>("/chatbots").then(res => res.data),

    // Get activated chatbots (for public/chat)
    getActivated: () => 
        getApiClient().get<ChatBot[]>("/chatbots/activated-rag").then(res => res.data),

    // Create chatbot
    create: (data: Partial<ChatBot>) => 
        getApiClient().post<ChatBot>("/chatbots", data).then(res => res.data),

    // Update chatbot
    update: (id: number, data: Partial<ChatBot>) => 
        getApiClient().put<ChatBot>(`/chatbots/${id}`, data).then(res => res.data),

    // Delete chatbot
    delete: (id: number) => 
        getApiClient().delete(`/chatbots/${id}`),

    // Vectorize chatbot
    vectorize: (id: number) => 
        getApiClient().post(`/chatbots/${id}/vectorize`, {}, { 
            timeout: 6000000
        }),

    // Get documents for chatbot
    getDocuments: (id: number) => 
        getApiClient().get<Document[]>(`/chatbots/${id}/documents`).then(res => res.data),

    // Upload PDFs to chatbot
    uploadPdfs: (id: number, files: FormData) => 
        getApiClient().post(`/chatbots/${id}/upload-pdfs`, files),

    // Upload a markdown document as a text blob (new)
    uploadMarkdown: (id: number, filename: string, content: string) => {
        const formData = new FormData();
        const blob = new Blob([content], { type: "text/markdown" });
        formData.append("files", blob, filename);
        return getApiClient().post(`/chatbots/${id}/upload-pdfs`, formData);
    },

    // Delete document
    deleteDocument: (id: number) => 
        getApiClient().delete(`/chatbots/documents/${id}`),

    // Send chat message
    chat: (id: number, message: string) => 
        getApiClient().post<ChatResponse>(`/chatbots/${id}/chat`, { message }, {
            timeout: 600000,
        }).then(res => res.data),

    // Reset chat history
    resetChat: (id: number) => 
        getApiClient().delete(`/chatbots/${id}/reset`),

    getMessages: (chatbotId: number) =>
        getApiClient().get<ChatMessage[]>(`/chatbots/${chatbotId}/messages`).then(r => r.data),

    getChatbotInfo: (chatbotId: number) =>
        getApiClient().get(`/chatbots/${chatbotId}/info`).then(r => r.data),
    
    // Short term: get the single latest thread's messages
    getLatestThreadMessages: (chatbotId: number) =>
        getApiClient().get(`/chatbots/${chatbotId}/threads/latest/messages`).then(r => r.data),

    // Stream function
    async chatStream(id: number, message: string, threadId: number | null, onChunk: (chunk: string, threadId?: number) => void, disableMemory = false) {
        const baseURL = import.meta.env.VITE_API_URL || "http://localhost:8000";

        const response = await fetch(`${baseURL}/chatbots/${id}/chat`, {
        method: 'POST',
        headers: { 
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ message, thread_id: threadId, disable_memory: disableMemory }),
        });

        if (!response.body) throw new Error("No response body");

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";

        while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed || !trimmed.startsWith("data: ")) continue;
            
            const dataStr = trimmed.replace("data: ", "");
            if (dataStr === "[DONE]") return;

            try {
                const data = JSON.parse(dataStr);
                if (data.thread_id) onChunk("", data.thread_id);  // ← thread_id event
                if (data.content) onChunk(data.content);
            } catch (e) {
                console.error("Parse error", e);
            }
        }
        }
    },

    // Add these to chatbotsAPI
    createThread: (chatbotId: number) =>
        getApiClient().post(`/chatbots/${chatbotId}/threads`).then(r => r.data),

    listThreads: (chatbotId: number) =>
        getApiClient().get(`/chatbots/${chatbotId}/threads`).then(r => r.data),

    getThreadMessages: (chatbotId: number, threadId: number) =>
        getApiClient().get(`/chatbots/${chatbotId}/threads/${threadId}/messages`).then(r => r.data),

    deleteThread: (chatbotId: number, threadId: number) =>
        getApiClient().delete(`/chatbots/${chatbotId}/threads/${threadId}`),

};

// ============ MODEL ENDPOINTS ============
export const modelsAPI = {
    // Get all models
    getAll: () => 
        getApiClient().get<Model[]>("/models").then(res => res.data),

    // Create model
    create: (data: Partial<Model>) => 
        getApiClient().post<Model>("/models", data).then(res => res.data),

    // Update model
    update: (id: number, data: Partial<Model>) => 
        getApiClient().put<Model>(`/models/${id}`, data).then(res => res.data),

    // Delete model
    delete: (id: number) => 
        getApiClient().delete(`/models/${id}`),
};

// ============ STATISTICS ENDPOINTS ============
export const statisticsAPI = {
    // Get summary statistics
    getSummary: () => 
        getApiClient().get<Statistics>("/statistics/summary").then(res => res.data),
};

// ============ TOKEN USAGE ENDPOINTS ============
export const tokenUsageAPI = {
    // Get token usage
    getUsage: () => 
        getApiClient().get<TokenUsage>("/usage/tokens").then(res => res.data),
};

// ============ AUTHENTICATION ENDPOINTS ============
export const authAPI = {
    // Login with username and password
    login: (credentials: LoginRequest) => {
        // Convert JSON to Form Data for FastAPI compatibility
        const formData = new URLSearchParams();
        formData.append('username', credentials.username);
        formData.append('password', credentials.password);

        return getApiClient()
            .post<AuthResponse>("/auth/login", formData, {
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                }
            })
        .then(res => res.data);
    },

    // Logout (optional - backend request to invalidate token)
    logout: () => 
        getApiClient().post("/auth/logout").catch(() => {
        // Ignore errors on logout - token is removed client-side anyway
        }),

    // Verify token validity
    verify: () => 
        getApiClient().get("/auth/verify").catch(() => false),

    // NEW: Fetch current user profile
    profile: () => 
        getApiClient().get("/auth/profile").then(res => res.data),

    // NEW: Update user profile details
    updateProfile: (data: { 
        full_name?: string; 
        email?: string; 
        current_password?: string; 
        new_password?: string 
    }) => 
        getApiClient().post("/auth/profile/update", data).then(res => res.data),
};

export default getApiClient;
