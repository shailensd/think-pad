import { useCallback, useEffect, useMemo, useState } from "react";
import api from "../lib/axios";
import { AuthContext } from "./authState";

// Per-person browser state that must not survive a logout (the running timer names a task).
const clearLocalState = () => {
    ["thinkpad.timer", "thinkpad.timerSettings", "thinkpad.timerDay"].forEach((k) => localStorage.removeItem(k));
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get("/auth/me").then((r) => setUser(r.data)).catch(() => setUser(null)).finally(() => setLoading(false));
        const expired = () => setUser(null);
        window.addEventListener("auth-expired", expired);
        return () => window.removeEventListener("auth-expired", expired);
    }, []);

    // re-read the account, e.g. after the email link was opened in another tab
    const refresh = useCallback(() => api.get("/auth/me").then((r) => setUser(r.data)).catch(() => {}), []);

    const login = useCallback(async (email, password) => {
        const r = await api.post("/auth/login", { email, password });
        setUser(r.data);
    }, []);
    const register = useCallback(async (name, email, password) => {
        const r = await api.post("/auth/register", { name, email, password });
        setUser(r.data);
    }, []);
    const logout = useCallback(async () => {
        try { await api.post("/auth/logout"); } catch { /* cookie expires on its own */ }
        clearLocalState();
        window.location.assign("/login"); // full reload drops every bit of in-memory data
    }, []);

    const value = useMemo(() => ({ user, loading, login, register, logout, refresh }), [user, loading, login, register, logout, refresh]);
    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
