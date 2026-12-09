// Pomodoro progress: a 🍅 per finished session, hollow dots for planned-but-not-done.
const Pips = ({ done, planned, className = "" }) => {
    if (!done && !planned) return null;
    const total = Math.max(done, planned);
    const label = `${done} of ${planned} pomodoros`;
    if (total > 6) {
        return <span className={`text-xs tabular text-base-content/70 whitespace-nowrap ${className}`} aria-label={label}>🍅 {done}{planned ? `/${planned}` : ""}</span>;
    }
    return (
        <span className={`items-center gap-1 text-xs ${className}`} title={label} aria-label={label}>
            {Array.from({ length: total }, (_, i) => i < done
                ? <span key={i} className="leading-none">🍅</span>
                : <span key={i} className="size-2.5 rounded-full border border-base-content/35" />)}
        </span>
    );
};

export default Pips;
