import React, { useCallback, useState, useEffect } from "react";
import { AuthContext } from "./AuthContext";
import { initApiClient, authAPI } from "../api/apiClient";
import type { User } from "../types/api";

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [token, setToken] = useState<string | null>(() => {
        const storedToken = localStorage.getItem("token");
        if (storedToken) {
        initApiClient(storedToken);
        }
        return storedToken;
    });

    // 1. Add the user state
    const [user, setUser] = useState<User | null>(null); 
    const [isLoading, setIsLoading] = useState(true);

    // 2. Create a function to fetch the profile
    const fetchProfile = useCallback(async () => {
        try {
        setIsLoading(true);
        const data = await authAPI.profile(); // This calls GET /auth/profile
        setUser(data);
        } catch (error) {
        console.error("Failed to fetch profile:", error);
        // If profile fails, token is likely invalid
        // logout(); 
        } finally {
        setIsLoading(false);
        }
    }, []);

    // 3. Fetch profile on mount if token exists
    useEffect(() => {
        if (token) {
        fetchProfile();
        } else {
        setIsLoading(false);
        }
    }, [token, fetchProfile]);

    const login = useCallback((newToken: string) => {
        setToken(newToken);
        localStorage.setItem("token", newToken);
        initApiClient(newToken);
        // Profile will be fetched by the useEffect above
    }, []);

    const logout = useCallback(() => {
        setToken(null);
        setUser(null); // Clear user on logout
        localStorage.removeItem("token");
        initApiClient("");
        window.location.href = "/login";
    }, []);

    const value = {
        token,
        user, // 4. Add user to the provider value
        isAuthenticated: !!token,
        isLoading,
        login,
        logout,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}