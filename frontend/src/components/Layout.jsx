import { Outlet, Link, useLocation } from "react-router";
import NavBar from "./NavBar";
import { useTimer } from "../context/timerState";

const fmt = (ms) => {
    const s = Math.ceil(ms / 1000);
    return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
};

// Floating timer so a running pomodoro stays visible on every page except Today.
const MiniTimer = () => {
    const { t, remainingMs } = useTimer();
    const { pathname } = useLocation();
    if (t.status === "idle" || pathname === "/") return null;
    return (
        <Link to="/" className="fixed bottom-4 right-4 z-30 btn btn-primary shadow-lg gap-3">
            <span className="font-mono text-lg">{fmt(remainingMs)}</span>
            <span className="max-w-40 truncate">{t.mode === "focus" ? t.taskTitle || "Focus" : "Break"}</span>
            {t.status === "paused" && <span className="badge">paused</span>}
        </Link>
    );
};

const Layout = () => (
    <div className="min-h-screen">
        <NavBar />
        <main className="mx-auto max-w-6xl p-4 mt-4">
            <Outlet />
        </main>
        <MiniTimer />
    </div>
);

export default Layout;
