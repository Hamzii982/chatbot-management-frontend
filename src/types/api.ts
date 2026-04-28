// Auth
export interface User {
  id: number;
  username: string;
  email?: string;
  full_name?: string;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user?: User;
}

// Chatbots
export interface ChatBot {
  id: number;
  name: string;
  system_prompt: string;
  model_id: number;
  retriever_type: string;
  chunk_size: number;
  chunk_overlap: number;
  reranker_type: string;
  short_term_memory: boolean;
  long_term_memory: boolean;
  is_vectorized: boolean;
  is_active: boolean;
}

export interface Document {
  id: number;
  filename: string;
  bot_id: number;
}

// Models
export interface Model {
  id: number;
  provider: "openai" | "anthropic";
  name: string;
  model_name: string;
  api_key: string;
  temperature: number;
  max_tokens: number;
  is_active: boolean;
}

// Chat
export interface ChatMessage {
  role: "user" | "bot" | "human" | "ai";
  content: string;
  sources?: { filename: string }[];
}

export interface ChatResponse {
  response: string;
  sources?: { filename: string }[];
}

// Statistics
export interface Statistics {
  total_messages: number;
  total_models: number;
  active_bots: number;
  avg_latency: number;
  error_count: number;
  bot_metrics: {
    name: string;
    count: number;
  }[];
}

// Token Usage
export interface TokenUsage {
  total_cost: number;
  prompt_tokens: number;
  completion_tokens: number;
  model_breakdown: {
    model_name: string;
    percentage: number;
  }[];
  recent_logs: {
    time: string;
    bot_name: string;
    total_tokens: number;
    cost: number;
  }[];
}
