import { Router } from 'express';
import { query } from '../db/pool.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = Router();

router.get('/', authenticate, async (_req, res, next) => {
  try {
    const result = await query(
      `SELECT inv.*, m.name AS material_name, m.unit, m.unit_price
       FROM inventory inv
       JOIN materials m ON m.id = inv.material_id
       ORDER BY m.name`
    );
    res.json(result.rows);
  } catch (error) {
    next(error);
  }
});

export default router;
