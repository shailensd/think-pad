import { NavLink } from "react-router";

const links = [
    { to: "/", label: "Today", end: true },
    { to: "/week", label: "Week" },
    { to: "/month", label: "Month" },
    { to: "/year", label: "Year" },
    { to: "/notes", label: "Notes" },
];

const NavBar = () => (
    <header className="bg-base-300 border-b border-base-content/10 sticky top-0 z-20">
        <div className="mx-auto max-w-6xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <h1 className="text-2xl font-bold text-primary font-mono tracking-tight">🐸 ThinkPad</h1>
            <nav className="tabs tabs-boxed bg-base-200">
                {links.map((l) => (
                    <NavLink key={l.to} to={l.to} end={l.end}
                        className={({ isActive }) => `tab ${isActive ? "tab-active" : ""}`}>
                        {l.label}
                    </NavLink>
                ))}
            </nav>
        </div>
    </header>
);

export default NavBar;
