const steps = [
    ["1", "List everything", "Write down every task for the day, ideally the night before."],
    ["2", "Rank with ABCDE", "A must do · B should do · C nice to do · D delegate · E eliminate."],
    ["3", "Find your frog", "Your A-1 is the biggest, most important task, and probably the one you're avoiding."],
    ["4", "Eat it first", "Start a pomodoro on it before anything else. The rest of the day gets easier."],
];

const EmptyDay = () => (
    <div className="surface p-6 text-center">
        <div className="text-4xl mb-2" aria-hidden>🐸</div>
        <h3 className="text-lg font-semibold">A clear day. Let's plan it.</h3>
        <p className="text-sm text-base-content/60 mt-1 mb-5">Add your first task above, then follow Brian Tracy's method:</p>
        <ol className="grid sm:grid-cols-2 gap-3 text-left">
            {steps.map(([n, title, text]) => (
                <li key={n} className="flex gap-3 rounded-xl bg-base-200 p-3">
                    <span className="grid place-items-center size-6 shrink-0 rounded-full bg-primary/15 text-primary text-xs font-bold">{n}</span>
                    <span><b className="text-sm">{title}</b><br /><span className="text-xs text-base-content/60">{text}</span></span>
                </li>
            ))}
        </ol>
    </div>
);

export default EmptyDay;
