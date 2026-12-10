import "dotenv/config";
import crypto from "crypto";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const isProd = process.env.NODE_ENV === "production";
let secret = process.env.JWT_SECRET;
if (!secret) {
    if (isProd) {
        console.error("JWT_SECRET is not set. Refusing to start without it.");
        process.exit(1);
    }
    // dev only: sessions end whenever the server restarts
    secret = crypto.randomBytes(32).toString("hex");
    console.warn("JWT_SECRET not set: using a temporary secret (logins reset on restart).");
}

const MAX_AGE = 30 * 24 * 3600 * 1000;
const COOKIE = "token";

export function setSession(res, userId) {
    const token = jwt.sign({ sub: String(userId) }, secret, { expiresIn: "30d" });
    res.cookie(COOKIE, token, { httpOnly: true, sameSite: "lax", secure: isProd, maxAge: MAX_AGE, path: "/" });
}

export const clearSession = (res) => res.clearCookie(COOKIE, { httpOnly: true, sameSite: "lax", secure: isProd, path: "/" });

// Sets req.userId from the session cookie or answers 401.
export function requireAuth(req, res, next) {
    try {
        const { sub, iat } = jwt.verify(req.cookies?.[COOKIE] || "", secret);
        req.userId = sub;
        req.tokenIssuedAt = iat;
        next();
    } catch {
        res.status(401).json({ message: "Please log in" });
    }
}

// True if the login cookie was issued before the user's last password reset. (iat has second precision.)
export const isStale = (req, user) =>
    Boolean(user.passwordChangedAt) && req.tokenIssuedAt < Math.floor(user.passwordChangedAt.getTime() / 1000);

// For data routes: the person must have confirmed their email. (Accounts are auto-verified when mail is off.)
export async function requireVerified(req, res, next) {
    try {
        const user = await User.findById(req.userId).select("verified passwordChangedAt");
        // a password reset signs out every login issued before it
        if (!user || isStale(req, user)) return res.status(401).json({ message: "Please log in" });
        if (!user.verified) return res.status(403).json({ message: "Please confirm your email first", code: "email_unverified" });
        next();
    } catch (e) {
        console.error("requireVerified failed:", e.message);
        res.status(500).json({ message: "Internal Server Error" });
    }
}
