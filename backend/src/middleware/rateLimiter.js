import rateLimit from "../config/upstash.js";

// Limit per client IP (not one shared bucket) and fail open: if Upstash is
// unreachable the app keeps working instead of returning 500s.
const rateLimiter = async (req, res, next) => {
    try {
        const { success } = await rateLimit.limit(req.ip || "anonymous");
        if (!success) {
            return res.status(429).json({ message: "Too many requests, please try again later." });
        }
    } catch (error) {
        console.error("Rate limiting unavailable, allowing request:", error.message);
    }
    next();
};

export default rateLimiter;
