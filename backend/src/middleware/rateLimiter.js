import { userLimit, authIpLimit, authEmailLimit } from "../config/upstash.js";

// Render sits behind Cloudflare; CF-Connecting-IP is the visitor, whereas req.ip can be a rotating edge address.
export const clientIp = (req) => req.headers["cf-connecting-ip"] || req.ip || "anonymous";

// Fail open: if Upstash is unreachable the app keeps working instead of returning 500s.
const check = async (limiter, key) => {
    try {
        return (await limiter.limit(key)).success;
    } catch (error) {
        console.error("Rate limiting unavailable, allowing request:", error.message);
        return true;
    }
};

const tooMany = (res) => res.status(429).json({ message: "Too many requests, please try again later." });

// Per signed-in user. Must run after requireAuth.
export const userRateLimiter = async (req, res, next) => {
    if (!(await check(userLimit, req.userId))) return tooMany(res);
    next();
};

// Per IP, and for logins also per email. Only the two credential endpoints count.
export const authRateLimiter = async (req, res, next) => {
    if (req.method !== "POST" || !/^\/(login|register|verify|resend)$/.test(req.path)) return next();
    if (!(await check(authIpLimit, clientIp(req)))) return tooMany(res);
    const email = String(req.body?.email ?? "").trim().toLowerCase();
    if (email && !(await check(authEmailLimit, email))) return tooMany(res);
    next();
};
