import { Router } from 'express';
import { query } from '../db/pool.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { recommendTrucksForOrder } from '../services/truckMatcher.js';

const router = Router();

router.get('/', authenticate, async (req, res, next) => {
  try {
    const status = req.query.status;
    const params = status ? [status] : [];
    const where = status ? 'WHERE status = $1' : '';
    const result = await query(`SELECT * FROM trucks ${where} ORDER BY truck_code`, params);
    res.json(result.rows);
  } catch (error) {
    next(error);
  }
});

router.get('/recommendations/:orderId', authenticate, authorize(['dispatcher', 'admin']), async (req, res, next) => {
  try {
    const trucks = await recommendTrucksForOrder(req.params.orderId);
    res.json(trucks);
  } catch (error) {
    next(error);
  }
});

export default router;
