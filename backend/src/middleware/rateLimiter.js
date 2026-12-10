import { userLimit, authIpLimit, loginFailLimit } from "../config/upstash.js";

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

// Per IP on the credential endpoints.
export const authRateLimiter = async (req, res, next) => {
    if (req.method !== "POST" || !/^\/(login|register|verify|resend)$/.test(req.path)) return next();
    if (!(await check(authIpLimit, clientIp(req)))) return tooMany(res);
    next();
};

// Per-email guessing limit: only wrong passwords count, so a correct login is never blocked and
// someone hammering your email with failures can't lock out a login that has the right password
// (they can still delay it, until the 15 minute window passes).
export const loginBlocked = async (email) => {
    try {
        return (await loginFailLimit.getRemaining(email)).remaining <= 0;
    } catch (error) {
        console.error("Rate limiting unavailable, allowing login:", error.message);
        return false;
    }
};
export const recordLoginFailure = (email) => check(loginFailLimit, email);
export const clearLoginFailures = async (email) => {
    try { await loginFailLimit.resetUsedTokens(email); } catch { /* fail open */ }
};
