import { Router } from 'express';
import { z } from 'zod';
import { withTransaction, query } from '../db/pool.js';
import { validate } from '../middleware/validate.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { HttpError } from '../utils/errors.js';

const router = Router();

router.post('/assign', authenticate, authorize(['dispatcher', 'admin']), validate(z.object({
  order_id: z.string().uuid(),
  truck_id: z.string().uuid(),
})), async (req, res, next) => {
  try {
    const result = await withTransaction(async (cx) => {
      const truck = await cx.query('SELECT status FROM trucks WHERE id = $1 FOR UPDATE', [req.body.truck_id]);
      if (truck.rowCount === 0) throw new HttpError('Truck not found', 404);
      if (truck.rows[0].status !== 'available') throw new HttpError('Truck is not available', 409);

      const assignment = await cx.query(
        `INSERT INTO truck_assignments (order_id, truck_id, assigned_by) VALUES ($1,$2,$3) RETURNING *`,
        [req.body.order_id, req.body.truck_id, req.user.sub]
      );
      await cx.query(`UPDATE trucks SET status = 'assigned' WHERE id = $1`, [req.body.truck_id]);
      await cx.query(`UPDATE orders SET status = 'truck_assigned', updated_at = NOW() WHERE id = $1`, [req.body.order_id]);
      
      const ticketNumber = `JT-${Date.now()}`;
      const ticket = await cx.query(
        `INSERT INTO job_tickets (ticket_number, order_id, truck_id, pickup_instructions, dispatcher_id)
         VALUES ($1,$2,$3,$4,$5) RETURNING *`,
        [ticketNumber, req.body.order_id, req.body.truck_id, 'Load confirmed materials', req.user.sub]
      );
      
      return { assignment: assignment.rows[0], ticket: ticket.rows[0] };
    });
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
});

export default router;
