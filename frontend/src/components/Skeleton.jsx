export const Skeleton = ({ className = "" }) => <div className={`animate-pulse rounded-xl bg-base-content/10 ${className}`} />;

export const TaskListSkeleton = () => (
    <div className="space-y-2" aria-busy="true" aria-label="Loading tasks">
        {[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-14" />)}
    </div>
);
