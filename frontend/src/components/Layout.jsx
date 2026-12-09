import { Outlet, Link, useLocation } from "react-router";
import { TopBar, BottomNav } from "./NavBar";
import { useTimer } from "../context/timerState";

const fmt = (ms) => {
    const s = Math.ceil(ms / 1000);
    return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
};

// Floating timer so a running pomodoro stays visible on every page (on Today it only shows below lg,
// where the full timer panel isn't pinned beside the list).
const MiniTimer = () => {
    const { t, remainingMs } = useTimer();
    const { pathname } = useLocation();
    if (t.status === "idle") return null;
    return (
        <Link to="/" aria-label="Open timer"
            className={`fixed z-40 bottom-20 sm:bottom-5 right-4 btn btn-primary shadow-xl gap-3 ${pathname === "/" ? "lg:hidden" : ""}`}>
            <span className="tabular text-lg font-semibold">{fmt(remainingMs)}</span>
            <span className="max-w-40 truncate hidden min-[420px]:inline">{t.mode === "focus" ? t.taskTitle || "Focus" : "Break"}</span>
            {t.status === "paused" && <span className="badge badge-sm">paused</span>}
        </Link>
    );
};

const Layout = () => {
    const { pathname } = useLocation();
    return (
        <div className="min-h-screen app-glow">
            <TopBar />
            <main key={pathname} className="mx-auto max-w-6xl px-4 pt-6 pb-28 sm:pb-12 rise">
                <Outlet />
            </main>
            <MiniTimer />
            <BottomNav />
        </div>
    );
};

export default Layout;
