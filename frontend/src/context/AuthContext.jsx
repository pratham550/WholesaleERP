import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import apiClient from "../services/apiClient";
import { clearTokens, getAccessToken, saveTokens } from "../lib/tokenStorage";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    const loadMe = async () => {
        if (!getAccessToken()) {
            setUser(null);
            setLoading(false);
            return;
        }
        try {
            const { data } = await apiClient.get("/auth/me");
            setUser(data);
        } catch {
            setUser(null);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadMe();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const homeRouteFor = (role) => (role === "customer" ? "/shop" : "/");

    const login = async (username, password, rememberMe = false) => {
        const { data } = await apiClient.post("/auth/login", { username, password, remember_me: rememberMe });
        saveTokens(data.access_token, data.refresh_token, rememberMe);
        setUser(data.user);
        navigate(homeRouteFor(data.user.role), { replace: true });
        return data.user;
    };

    const registerCustomer = async (payload) => {
        const { data } = await apiClient.post("/auth/register-customer", payload);
        saveTokens(data.access_token, data.refresh_token, true);
        setUser(data.user);
        navigate("/shop", { replace: true });
        return data.user;
    };

    const logout = () => {
        clearTokens();
        setUser(null);
        navigate("/login", { replace: true });
    };

    const value = useMemo(
        () => ({ user, loading, isAuthenticated: !!user, login, registerCustomer, logout, refreshUser: loadMe }),
        [user, loading]
    );

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
    return ctx;
}
