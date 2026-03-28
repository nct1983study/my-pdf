import express from "express";
import jwt from "jsonwebtoken";
const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || "pandafun_secret_key_123";
const checkAuth = (req, res, next) => {
  const token = req.cookies?.token;
  req.user = null;
  if (token) {
    try {
      req.user = jwt.verify(token, JWT_SECRET);
    } catch (e) {
    }
  }
  next();
};
router.use(checkAuth);
router.get("/", (req, res) => {
  res.render("index", { user: req.user });
});
router.get("/tool/:id", (req, res) => {
  const toolId = req.params.id;
  const toolName = toolId.split("-").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
  res.render("tool", { user: req.user, toolId, toolName });
});
router.get("/login", (req, res) => {
  if (req.user) return res.redirect("/");
  res.render("login", { user: req.user });
});
router.get("/admin", (req, res) => {
  if (!req.user || req.user.role !== "admin") {
    return res.redirect("/login");
  }
  res.render("admin", { user: req.user });
});
var uiRoutes_default = router;
export {
  uiRoutes_default as default
};
