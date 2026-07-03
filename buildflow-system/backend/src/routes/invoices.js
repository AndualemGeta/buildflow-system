import { Router } from 'express';
import { withTransaction, query } from '../db/pool.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { HttpError } from '../utils/errors.js';

const router = Router();

router.post('/generate/:orderId', authenticate, authorize(['supplier', 'admin']), async (req, res, next) => {
  try {
    const invoice = await withTransaction(async (cx) => {
      const items = await cx.query(
        `SELECT COALESCE(delivered_quantity, loaded_quantity, approved_quantity, requested_quantity) AS qty, unit_price
         FROM order_items WHERE order_id = $1`,
        [req.params.orderId]
      );
      const subtotal = items.rows.reduce((sum, item) => sum + Number(item.qty) * Number(item.unit_price), 0);
      const taxRate = 0.15;
      const tax = Number((subtotal * taxRate).toFixed(2));
      
      const invoice = await cx.query(
        `INSERT INTO invoices (invoice_number, order_id, subtotal, tax, total_amount, created_by)
         VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`,
        [`INV-${Date.now()}`, req.params.orderId, subtotal, tax, subtotal + tax, req.user.sub]
      );
      await cx.query(`UPDATE orders SET status = 'invoice_generated', updated_at = NOW() WHERE id = $1`, [req.params.orderId]);
      return invoice.rows[0];
    });
    res.status(201).json(invoice);
  } catch (error) {
    next(error);
  }
});

export default router;
