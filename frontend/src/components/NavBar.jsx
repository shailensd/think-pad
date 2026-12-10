import { NavLink } from "react-router";
import { LogOut, Moon, Sun } from "lucide-react";
import { useAuth } from "../context/authState";
import useTheme from "../hooks/useTheme";
import { NAV } from "../lib/nav";


const ThemeToggle = () => {
    const { theme, toggle } = useTheme();
    const dark = theme === "frog-dark";
    return (
        <button onClick={toggle} className="btn btn-ghost btn-sm btn-square" aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}>
            {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
        </button>
    );
};

const UserMenu = () => {
    const { user, logout } = useAuth();
    return (
        <div className="flex items-center gap-1">
            <span className="hidden md:inline text-sm text-base-content/60 max-w-32 truncate" title={user.email}>{user.name}</span>
            <button onClick={logout} className="btn btn-ghost btn-sm btn-square" aria-label="Log out" title="Log out"><LogOut className="size-4" /></button>
        </div>
    );
};

export const TopBar = () => (
    <header className="sticky top-0 z-30 border-b border-base-content/10 bg-base-200/80 backdrop-blur">
        <div className="mx-auto max-w-6xl px-4 h-14 flex items-center justify-between gap-4">
            <NavLink to="/" className="flex items-center gap-2 font-bold tracking-tight text-lg">
                <span className="text-xl" aria-hidden>🐸</span> ThinkPad
            </NavLink>
            <nav className="hidden sm:flex items-center gap-1" aria-label="Main">
                {NAV.map(({ to, label, end }) => (
                    <NavLink key={to} to={to} end={end}
                        className={({ isActive }) => `px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${isActive ? "bg-primary/15 text-primary" : "text-base-content/70 hover:bg-base-content/5 hover:text-base-content"}`}>
                        {label}
                    </NavLink>
                ))}
            </nav>
            <div className="flex items-center gap-1">
                <ThemeToggle />
                <UserMenu />
            </div>
        </div>
    </header>
);

export const BottomNav = () => (
    <nav aria-label="Main" className="sm:hidden fixed bottom-0 inset-x-0 z-30 border-t border-base-content/10 bg-base-200/95 backdrop-blur pb-[env(safe-area-inset-bottom)]">
        <div className="grid grid-cols-5">
            {NAV.map((item) => (
                <NavLink key={item.to} to={item.to} end={item.end}
                    className={({ isActive }) => `flex flex-col items-center gap-0.5 py-2 text-[11px] font-medium ${isActive ? "text-primary" : "text-base-content/60"}`}>
                    <item.icon className="size-5" />{item.label}
                </NavLink>
            ))}
        </div>
    </nav>
);
