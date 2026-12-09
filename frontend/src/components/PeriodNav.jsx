import { ChevronLeft, ChevronRight } from "lucide-react";

const PeriodNav = ({ title, subtitle, onPrev, onNext, onToday, isCurrent }) => (
    <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
            <h2 className="text-2xl font-bold">{title}</h2>
            {subtitle && <p className="text-base-content/60 text-sm">{subtitle}</p>}
        </div>
        <div className="join">
            <button className="btn btn-sm join-item" onClick={onPrev} aria-label="Previous"><ChevronLeft className="size-4" /></button>
            <button className="btn btn-sm join-item" onClick={onToday} disabled={isCurrent}>Today</button>
            <button className="btn btn-sm join-item" onClick={onNext} aria-label="Next"><ChevronRight className="size-4" /></button>
        </div>
    </div>
);

export default PeriodNav;
