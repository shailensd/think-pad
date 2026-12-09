import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import api from "../lib/axios";

// Loads every goal once (single-user planner, so the list stays small) and exposes mutators.
export default function useGoals() {
    const [goals, setGoals] = useState([]);
    const [loading, setLoading] = useState(true);

    const refresh = useCallback(async () => {
        try {
            const res = await api.get("/goals");
            setGoals(res.data);
        } catch (error) {
            toast.error(error.response?.status === 429 ? "Too many requests, slow down" : "Failed to load goals");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        refresh();
        window.addEventListener("pomodoro-logged", refresh);
        return () => window.removeEventListener("pomodoro-logged", refresh);
    }, [refresh]);

    const addGoal = async (data) => {
        try {
            await api.post("/goals", data);
            await refresh();
            return true;
        } catch {
            toast.error("Failed to add goal");
            return false;
        }
    };
    const updateGoal = async (id, patch) => {
        try {
            await api.put(`/goals/${id}`, patch);
            await refresh();
        } catch {
            toast.error("Failed to update goal");
        }
    };
    const deleteGoal = async (id) => {
        try {
            await api.delete(`/goals/${id}`);
            await refresh();
        } catch {
            toast.error("Failed to delete goal");
        }
    };

    return { goals, loading, refresh, addGoal, updateGoal, deleteGoal };
}
