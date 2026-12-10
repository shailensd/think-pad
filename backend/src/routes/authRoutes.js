import express from "express";
import { register, login, logout, me, verifyEmail, resendVerification } from "../controllers/authControllers.js";
import { requireAuth } from "../middleware/auth.js";

const router = express.Router();
router.post("/register", register);
router.post("/login", login);
router.post("/logout", logout);
router.get("/me", requireAuth, me);
router.post("/verify", verifyEmail);
router.post("/resend", requireAuth, resendVerification);
export default router;
