import { ZapIcon } from "lucide-react";

const RateLimitedUI = () => (
    <div className="rounded-box border border-warning/30 bg-warning/10 p-5 flex items-center gap-4 mb-4" role="alert">
        <ZapIcon className="size-8 text-warning shrink-0" />
        <div>
            <h3 className="font-semibold">You're going a bit fast</h3>
            <p className="text-sm text-base-content/70">Too many requests in a short time. Give it a few seconds and try again.</p>
        </div>
    </div>
);

export default RateLimitedUI;
