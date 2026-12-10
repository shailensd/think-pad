import bcrypt from "bcryptjs";
import crypto from "crypto";
import User from "../models/User.js";
import Note from "../models/Note.js";
import Goal from "../models/Goal.js";
import Task from "../models/Task.js";
import Pomodoro from "../models/Pomodoro.js";
import { handle } from "../utils/http.js";
import { setSession, clearSession, isStale } from "../middleware/auth.js";
import { loginBlocked, recordLoginFailure, clearLoginFailures } from "../middleware/rateLimiter.js";
import { mailEnabled, sendMail, appUrl } from "../utils/mailer.js";

const sha = (t) => crypto.createHash("sha256").update(t).digest("hex");
const RESEND_WAIT_MS = 60 * 1000;
const TOKEN_TTL_MS = 24 * 3600 * 1000;

// Creates a fresh single-use token and emails the link. Older links stop working.
async function sendVerification(user) {
    const token = crypto.randomBytes(32).toString("hex");
    user.verifyTokenHash = sha(token);
    user.verifyExpires = new Date(Date.now() + TOKEN_TTL_MS);
    user.verifySentAt = new Date();
    await user.save();
    const link = `${appUrl()}/verify?token=${token}`;
    await sendMail({
        to: user.email,
        subject: "Confirm your email for ThinkPad",
        text: `Hi ${user.name},\n\nConfirm your email to start using ThinkPad:\n${link}\n\nThe link works for 24 hours. If you didn't sign up, ignore this email.`,
        html: `<p>Hi ${user.name.replace(/[<>&"]/g, "")},</p><p><a href="${link}">Confirm your email</a> to start using ThinkPad.</p><p>The link works for 24 hours. If you didn't sign up, ignore this email.</p>`,
    });
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// compared against when the email is unknown, so response time doesn't reveal which emails exist
const DUMMY_HASH = bcrypt.hashSync("not-a-real-password", 10);

const publicUser = (u) => ({ id: u._id, name: u.name, email: u.email, verified: u.verified });

export const register = handle("register", async (req, res) => {
    const name = String(req.body.name ?? "").trim();
    const email = String(req.body.email ?? "").trim().toLowerCase();
    const password = String(req.body.password ?? "");
    if (!name || name.length > 80) return res.status(400).json({ message: "Please enter your name" });
    if (!EMAIL.test(email) || email.length > 254) return res.status(400).json({ message: "Please enter a valid email" });
    if (password.length < 8 || password.length > 72) return res.status(400).json({ message: "Password must be 8 to 72 characters" });

    if (await User.exists({ email })) return res.status(409).json({ message: "An account with this email already exists" });
    const isFirst = !(await User.exists({}));
    let user;
    try {
        user = await User.create({ name, email, passwordHash: await bcrypt.hash(password, 10), verified: !mailEnabled });
    } catch (e) {
        if (e.code === 11000) return res.status(409).json({ message: "An account with this email already exists" });
        throw e;
    }
    if (isFirst) {
        // Data created before accounts existed belongs to the first person to sign up.
        const orphan = { user: { $exists: false } };
        await Promise.all([Note, Goal, Task, Pomodoro].map((M) => M.collection.updateMany(orphan, { $set: { user: user._id } })));
    }
    setSession(res, user._id);
    if (mailEnabled) {
        // The account exists either way: if sending fails the user can press "Resend".
        try { await sendVerification(user); } catch (e) { console.error("Could not send verification email:", e.message); }
    }
    res.status(201).json(publicUser(user));
});

export const login = handle("login", async (req, res) => {
    const email = String(req.body.email ?? "").trim().toLowerCase();
    const password = String(req.body.password ?? "");
    // too many wrong passwords for this email: refuse without even checking this one
    if (await loginBlocked(email)) return res.status(429).json({ message: "Too many failed attempts. Try again in 15 minutes." });
    const user = await User.findOne({ email });
    const ok = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);
    if (!user || !ok) {
        await recordLoginFailure(email);
        return res.status(401).json({ message: "Wrong email or password" });
    }
    await clearLoginFailures(email);
    setSession(res, user._id);
    res.json(publicUser(user));
});

export const logout = (_req, res) => {
    clearSession(res);
    res.json({ message: "Logged out" });
};

export const me = handle("me", async (req, res) => {
    const user = await User.findById(req.userId);
    if (!user || isStale(req, user)) {
        clearSession(res);
        return res.status(401).json({ message: "Please log in" });
    }
    res.json(publicUser(user));
});

// POST /api/auth/verify { token }: works whether or not the person is logged in on this device.
export const verifyEmail = handle("verifyEmail", async (req, res) => {
    const token = String(req.body.token ?? "");
    if (!/^[a-f0-9]{64}$/.test(token)) return res.status(400).json({ message: "This link is invalid" });
    const user = await User.findOne({ verifyTokenHash: sha(token) });
    if (!user || !user.verifyExpires || user.verifyExpires < new Date()) {
        return res.status(400).json({ message: "This link is invalid or has expired. Log in and request a new one." });
    }
    user.verified = true;
    user.verifyTokenHash = null;
    user.verifyExpires = null;
    await user.save();
    res.json({ message: "Email verified" });
});

// POST /api/auth/resend (logged in): at most one email a minute.
export const resendVerification = handle("resendVerification", async (req, res) => {
    const user = await User.findById(req.userId);
    if (!user) return res.status(401).json({ message: "Please log in" });
    if (user.verified) return res.json({ message: "Already verified" });
    const wait = user.verifySentAt ? RESEND_WAIT_MS - (Date.now() - user.verifySentAt) : 0;
    if (wait > 0) return res.status(429).json({ message: `Please wait ${Math.ceil(wait / 1000)}s before asking again` });
    try {
        await sendVerification(user);
    } catch (e) {
        console.error("Could not send verification email:", e.message);
        return res.status(502).json({ message: "Couldn't send the email. Try again later." });
    }
    res.json({ message: "Email sent" });
});
