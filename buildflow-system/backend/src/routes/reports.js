import { Router } from 'express';
import { query } from '../db/pool.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.get('/summary', authenticate, async (_req, res, next) => {
  try {
    const [orders, trucks, inventory, revenue] = await Promise.all([
      query(`SELECT status, COUNT(*)::int AS count FROM orders GROUP BY status`),
      query(`SELECT status, COUNT(*)::int AS count FROM trucks GROUP BY status`),
      query(`SELECT m.name, inv.available_quantity, inv.reserved_quantity FROM inventory inv JOIN materials m ON m.id = inv.material_id`),
      query(`SELECT COALESCE(SUM(total_amount),0)::numeric AS total_revenue FROM invoices WHERE payment_status <> 'cancelled'`),
    ]);
    res.json({ orders: orders.rows, trucks: trucks.rows, inventory: inventory.rows, revenue: revenue.rows[0] });
  } catch (error) {
    next(error);
  }
});

export default router;
