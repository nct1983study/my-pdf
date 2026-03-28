import express from "express";
import { getStats } from "../controllers/adminController.js";
import { authenticate, isAdmin } from "../middlewares/authMiddleware.js";
const router = express.Router();
router.get("/stats", authenticate, isAdmin, getStats);
var adminRoutes_default = router;
export {
  adminRoutes_default as default
};
