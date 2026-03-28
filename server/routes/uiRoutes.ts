import express from 'express';
import jwt from 'jsonwebtoken';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'pandafun_secret_key_123';

const checkAuth = (req: any, res: any, next: any) => {
  const token = req.cookies?.token;
  req.user = null;
  if (token) {
    try {
      req.user = jwt.verify(token, JWT_SECRET);
    } catch (e) {}
  }
  next();
};

router.use(checkAuth);

router.get('/', (req: any, res: any) => {
  res.render('index', { user: req.user });
});

router.get('/tool/:id', (req: any, res: any) => {
  const toolId = req.params.id;
  const toolName = toolId.split('-').map((w: string) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  res.render('tool', { user: req.user, toolId, toolName });
});

router.get('/login', (req: any, res: any) => {
  if (req.user) return res.redirect('/');
  res.render('login', { user: req.user });
});

router.get('/admin', (req: any, res: any) => {
  if (!req.user || req.user.role !== 'admin') {
    return res.redirect('/login');
  }
  res.render('admin', { user: req.user });
});

export default router;
