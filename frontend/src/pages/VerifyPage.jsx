import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router";
import api from "../lib/axios";
import { useAuth } from "../context/authState";

// Landing page for the emailed link. The token is sent with a POST so mail scanners that prefetch links can't use it up.
const VerifyPage = () => {
    const [params] = useSearchParams();
    const token = params.get("token") || "";
    const { refresh } = useAuth();
    const [state, setState] = useState({ status: "working", message: "" });
    const started = useRef(false);

    useEffect(() => {
        if (started.current) return; // StrictMode runs effects twice; the token is single use
        started.current = true;
        api.post("/auth/verify", { token })
            .then(() => { setState({ status: "ok", message: "" }); refresh(); })
            .catch((e) => setState({ status: "error", message: e.response?.data?.message || "Couldn't reach the server. Try again." }));
    }, [token, refresh]);

    return (
        <div className="min-h-screen app-glow flex items-center justify-center px-4">
            <div className="surface w-full max-w-sm p-6 text-center rise">
                <div className="text-4xl" aria-hidden>{state.status === "ok" ? "✅" : state.status === "error" ? "⚠️" : "🐸"}</div>
                <h1 className="text-xl font-bold mt-2">
                    {state.status === "working" ? "Verifying your email..." : state.status === "ok" ? "Email confirmed" : "Couldn't verify"}
                </h1>
                {state.message && <p className="text-sm text-base-content/70 mt-2">{state.message}</p>}
                {state.status !== "working" && <Link to="/" className="btn btn-primary btn-sm mt-4">{state.status === "ok" ? "Open ThinkPad" : "Back to login"}</Link>}
            </div>
        </div>
    );
};

export default VerifyPage;
