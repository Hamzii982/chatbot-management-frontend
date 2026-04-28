/**
 * DEPRECATED: This file has been replaced by src/api/apiClient.ts
 * 
 * The chatbots API functions have been centralized to use a single API client with:
 * - Centralized endpoint management
 * - Consistent error handling
 * - Auth token injection via interceptors
 * 
 * Usage:
 * - Import from src/api/apiClient.ts instead
 * - Use chatbotsAPI.getActivated(), chatbotsAPI.chat(), etc.
 * - Or use the custom hooks (useChatbots, useChatbotChat, etc.)
 */

export const fetchActivatedChatbots = null;
export const sendMessage = null;
export const resetChatHistory = null;