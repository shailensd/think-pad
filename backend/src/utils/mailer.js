import "dotenv/config";
import nodemailer from "nodemailer";

// SMTP_HOST set  -> send through that SMTP server (any provider works).
// MAIL_LOG=1     -> dev only: print emails to the console instead of sending.
// neither        -> mail is off, and the app skips email verification so nobody gets locked out.
export const mailEnabled = Boolean(process.env.SMTP_HOST) || process.env.MAIL_LOG === "1";

const transport = process.env.SMTP_HOST
    ? nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT) || 587,
        secure: Number(process.env.SMTP_PORT) === 465,
        auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
    })
    : nodemailer.createTransport({ jsonTransport: true });

if (!mailEnabled) console.warn("Email is not configured (SMTP_HOST): email verification is OFF.");

export const appUrl = () => (process.env.APP_URL || "http://localhost:5173").replace(/\/$/, "");

export async function sendMail({ to, subject, text, html }) {
    const info = await transport.sendMail({ from: process.env.MAIL_FROM || process.env.SMTP_USER || "ThinkPad <no-reply@localhost>", to, subject, text, html });
    if (!process.env.SMTP_HOST) console.log("[mail]", info.message);
}
