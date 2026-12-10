import { useState } from "react";
import { Link } from "react-router";
import toast from "react-hot-toast";
import { useAuth } from "../context/authState";

// One form for both modes. On success AuthContext sets the user and the router sends them to Today.
const AuthPage = ({ mode }) => {
    const { login, register } = useAuth();
    const isRegister = mode === "register";
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [busy, setBusy] = useState(false);

    const submit = async (e) => {
        e.preventDefault();
        setBusy(true);
        try {
            if (isRegister) await register(name, email, password);
            else await login(email, password);
        } catch (err) {
            toast.error(err.response?.data?.message || "Couldn't reach the server. Try again.");
            setBusy(false);
        }
    };

    return (
        <div className="min-h-screen app-glow flex items-center justify-center px-4">
            <div className="surface w-full max-w-sm p-6 rise">
                <div className="text-center mb-5">
                    <div className="text-4xl" aria-hidden>🐸</div>
                    <h1 className="text-2xl font-bold tracking-tight mt-1">ThinkPad</h1>
                    <p className="text-sm text-base-content/60 mt-1">{isRegister ? "Create your own private planner" : "Welcome back. Eat the frog."}</p>
                </div>
                <form onSubmit={submit} className="space-y-3">
                    {isRegister && (
                        <label className="block text-sm">Name
                            <input className="input input-bordered w-full mt-1" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" maxLength={80} required />
                        </label>
                    )}
                    <label className="block text-sm">Email
                        <input type="email" className="input input-bordered w-full mt-1" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required />
                    </label>
                    <label className="block text-sm">Password
                        <input type="password" className="input input-bordered w-full mt-1" value={password} onChange={(e) => setPassword(e.target.value)}
                            autoComplete={isRegister ? "new-password" : "current-password"} minLength={isRegister ? 8 : undefined} maxLength={72} required />
                        {isRegister && <span className="text-xs text-base-content/50">At least 8 characters</span>}
                    </label>
                    <button className="btn btn-primary w-full" disabled={busy}>{busy ? "Please wait..." : isRegister ? "Create account" : "Log in"}</button>
                </form>
                <p className="text-sm text-center mt-4 text-base-content/70">
                    {isRegister ? <>Already have an account? <Link className="link link-primary" to="/login">Log in</Link></>
                        : <>New here? <Link className="link link-primary" to="/register">Create an account</Link></>}
                </p>
            </div>
        </div>
    );
};

export default AuthPage;
