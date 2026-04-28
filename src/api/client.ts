/**
 * DEPRECATED: This file has been replaced by src/api/apiClient.ts
 * 
 * The API client has been centralized to use a single axios instance with:
 * - Request interceptors for auth token injection
 * - Response interceptors for error handling
 * - Environment-based configuration
 * 
 * Usage:
 * - Import from src/api/apiClient.ts instead
 * - Use the specific API functions (e.g., chatbotsAPI.getAll())
 * - Or use the custom hooks in src/hooks/
 */

export const api = null;