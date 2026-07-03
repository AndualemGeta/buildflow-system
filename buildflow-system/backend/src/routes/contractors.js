import { Router } from 'express';
import { query } from '../db/pool.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.get('/', authenticate, async (_req, res, next) => {
  try {
    const result = await query('SELECT * FROM contractors ORDER BY company_name');
    res.json(result.rows);
  } catch (error) {
    next(error);
  }
});

export default router;
