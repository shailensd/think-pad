// Admin tool: set a new password for a user. Run it on a machine that has MONGO_URI in backend/.env
// (or exported), pointed at the database you want to change.
//
//   npm run reset-password -- someone@example.com            # generates a password and prints it
//   npm run reset-password -- someone@example.com --prompt   # asks you to type one (hidden)
//
// The password is deliberately not a command-line argument, so it never lands in shell history.
// Resetting also signs the user out everywhere: older login cookies stop working.
import "dotenv/config";
import crypto from "crypto";
import readline from "readline";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import User from "../src/models/User.js";

const args = process.argv.slice(2);
const email = (args.find((a) => !a.startsWith("--")) || "").trim().toLowerCase();
const prompt = args.includes("--prompt");

if (!email) {
    console.error("Usage: npm run reset-password -- <email> [--prompt]");
    process.exit(1);
}
if (!process.env.MONGO_URI) {
    console.error("MONGO_URI is not set.");
    process.exit(1);
}

function askHidden(question) {
    return new Promise((resolve) => {
        const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
        rl._writeToOutput = (s) => { if (s.includes(question)) process.stdout.write(s); };
        rl.question(question, (answer) => { rl.close(); process.stdout.write("\n"); resolve(answer); });
    });
}

try {
    let password;
    if (prompt) {
        password = await askHidden("New password (8 to 72 characters): ");
        if (password.length < 8 || password.length > 72) throw new Error("Password must be 8 to 72 characters.");
    } else {
        password = crypto.randomBytes(12).toString("base64url"); // 16 characters
    }

    await mongoose.connect(process.env.MONGO_URI);
    const user = await User.findOne({ email });
    if (!user) throw new Error(`No user with email ${email}`);

    user.passwordHash = await bcrypt.hash(password, 10);
    user.passwordChangedAt = new Date();
    await user.save();

    console.log(`Password reset for ${user.email} (${user.name}) in database "${mongoose.connection.name}".`);
    if (!prompt) console.log(`New password: ${password}\nTell them to keep it private. They are signed out everywhere.`);
} catch (e) {
    console.error(e.message);
    process.exitCode = 1;
} finally {
    await mongoose.disconnect();
}
