import express from "express";
import { register, login, logout, getMe } from "../controllers/authController.js";
import { authenticate } from "../middlewares/authMiddleware.js";
const router = express.Router();
router.post("/register", register);
router.post("/login", login);
router.post("/logout", logout);
router.get("/me", authenticate, getMe);
var authRoutes_default = router;
export {
  authRoutes_default as default
};
