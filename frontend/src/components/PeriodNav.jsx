import { ChevronLeft, ChevronRight } from "lucide-react";

const PeriodNav = ({ title, subtitle, onPrev, onNext, onToday, isCurrent }) => (
    <div className="flex items-end justify-between gap-3 mb-5">
        <div className="min-w-0">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">{title}</h2>
            {subtitle && <p className="text-base-content/60 text-sm mt-0.5">{subtitle}</p>}
        </div>
        <div className="join shrink-0">
            <button className="btn btn-sm join-item" onClick={onPrev} aria-label="Previous"><ChevronLeft className="size-4" /></button>
            <button className="btn btn-sm join-item" onClick={onToday} disabled={isCurrent}>Today</button>
            <button className="btn btn-sm join-item" onClick={onNext} aria-label="Next"><ChevronRight className="size-4" /></button>
        </div>
    </div>
);

export default PeriodNav;
