import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import api from "../lib/axios";
import { useAuth } from "../context/authState";

// Shown to a logged-in person whose email isn't confirmed yet.
const VerifyPending = () => {
    const { user, logout, refresh } = useAuth();
    const [busy, setBusy] = useState(false);

    // The link usually opens in another tab: check again whenever this tab regains focus.
    useEffect(() => {
        const onFocus = () => refresh();
        window.addEventListener("focus", onFocus);
        return () => window.removeEventListener("focus", onFocus);
    }, [refresh]);

    const resend = async () => {
        setBusy(true);
        try {
            await api.post("/auth/resend");
            toast.success("Email sent. Check your inbox.");
        } catch (e) {
            toast.error(e.response?.data?.message || "Couldn't send the email");
        } finally {
            setBusy(false);
        }
    };

    return (
        <div className="min-h-screen app-glow flex items-center justify-center px-4">
            <div className="surface w-full max-w-sm p-6 text-center rise">
                <div className="text-4xl" aria-hidden>📬</div>
                <h1 className="text-xl font-bold mt-2">Check your email</h1>
                <p className="text-sm text-base-content/70 mt-2">
                    We sent a confirmation link to <strong className="break-all">{user.email}</strong>. Open it to start planning. It works for 24 hours.
                </p>
                <div className="flex flex-col gap-2 mt-5">
                    <button className="btn btn-primary btn-sm" onClick={resend} disabled={busy}>{busy ? "Sending..." : "Resend email"}</button>
                    <button className="btn btn-ghost btn-sm" onClick={refresh}>I've confirmed it</button>
                    <button className="btn btn-ghost btn-sm" onClick={logout}>Log out</button>
                </div>
            </div>
        </div>
    );
};

export default VerifyPending;
