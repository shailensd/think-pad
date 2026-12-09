import { CalendarCheck, CalendarDays, CalendarRange, StickyNote, Target } from "lucide-react";

export const NAV = [
    { to: "/", label: "Today", icon: CalendarCheck, end: true },
    { to: "/week", label: "Week", icon: CalendarRange },
    { to: "/month", label: "Month", icon: CalendarDays },
    { to: "/year", label: "Year", icon: Target },
    { to: "/notes", label: "Notes", icon: StickyNote },
];
