import { useCallback, useState } from "react";

const KEY = "thinkpad.theme";

export default function useTheme() {
    const [theme, setThemeState] = useState(() => document.documentElement.getAttribute("data-theme") || "frog-dark");
    const toggle = useCallback(() => {
        const next = theme === "frog-dark" ? "frog-light" : "frog-dark";
        document.documentElement.setAttribute("data-theme", next);
        localStorage.setItem(KEY, next);
        document.querySelector('meta[name="theme-color"]')?.setAttribute("content", next === "frog-dark" ? "#0b110e" : "#f2f6f3");
        setThemeState(next);
    }, [theme]);
    return { theme, toggle };
}
