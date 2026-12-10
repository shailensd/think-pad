import express from "express";
import { register, login, logout, me } from "../controllers/authControllers.js";
import { requireAuth } from "../middleware/auth.js";

const router = express.Router();
router.post("/register", register);
router.post("/login", login);
router.post("/logout", logout);
router.get("/me", requireAuth, me);
export default router;
