import { Link } from "react-router";

const NotFound = () => (
    <div className="text-center py-24 space-y-4">
        <div className="text-6xl" aria-hidden>🐸</div>
        <h2 className="text-2xl font-bold">This page hopped away</h2>
        <p className="text-base-content/60">We couldn't find what you were looking for.</p>
        <Link to="/" className="btn btn-primary">Back to today</Link>
    </div>
);

export default NotFound;
