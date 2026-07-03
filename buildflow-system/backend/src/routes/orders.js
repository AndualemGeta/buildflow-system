import { Router } from 'express';
import { z } from 'zod';
import { query, withTransaction } from '../db/pool.js';
import { validate } from '../middleware/validate.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { HttpError } from '../utils/errors.js';

const router = Router();

const createOrderSchema = z.object({
  site_address: z.string().min(3),
  site_latitude: z.number().optional().nullable(),
  site_longitude: z.number().optional().nullable(),
  site_contact_name: z.string().min(2),
  site_contact_phone: z.string().optional().nullable(),
  preferred_delivery_start: z.string().datetime().optional().nullable(),
  preferred_delivery_end: z.string().datetime().optional().nullable(),
  notes: z.string().optional().nullable(),
  items: z.array(z.object({ 
    material_id: z.string().uuid(), 
    requested_quantity: z.number().positive() 
  })).min(1),
});

const querySchema = z.object({
  status: z.string().optional(),
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(20),
});

router.get('/', authenticate, authorize(['contractor', 'supplier', 'dispatcher', 'admin']), async (req, res, next) => {
  try {
    const { status, page, limit } = querySchema.parse(req.query);
    const offset = (page - 1) * limit;
    const params = [];
    let where = [];
    
    if (status) {
      params.push(status);
      where.push(`o.status = $${params.length}`);
    }
    
    // Role-based filtering
    if (req.user.role === 'contractor') {
      const contractor = await query('SELECT id FROM contractors WHERE user_id = $1', [req.user.sub]);
      if (contractor.rowCount > 0) {
        params.push(contractor.rows[0].id);
        where.push(`o.contractor_id = $${params.length}`);
      } else {
        return res.json([]);
      }
    }

    const whereClause = where.length ? `WHERE ${where.join(' AND ')}` : '';
    
    const result = await query(
      `SELECT o.*, c.company_name,
        COALESCE(json_agg(json_build_object(
          'id', oi.id,
          'material', m.name,
          'requested_quantity', oi.requested_quantity,
          'approved_quantity', oi.approved_quantity,
          'unit_price', oi.unit_price
        )) FILTER (WHERE oi.id IS NOT NULL), '[]') AS items
       FROM orders o
       JOIN contractors c ON c.id = o.contractor_id
       LEFT JOIN order_items oi ON oi.order_id = o.id
       LEFT JOIN materials m ON m.id = oi.material_id
       ${whereClause}
       GROUP BY o.id, c.company_name
       ORDER BY o.created_at DESC
       LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
      [...params, Number(limit), offset]
    );
    res.json(result.rows);
  } catch (error) {
    next(error);
  }
});

router.post('/', authenticate, authorize(['contractor', 'admin']), validate(createOrderSchema), async (req, res, next) => {
  try {
    const contractor = await query('SELECT id FROM contractors WHERE user_id = $1', [req.user.sub]);
    if (contractor.rowCount === 0) throw new HttpError('Contractor profile not found', 404);
    
    const order = await withTransaction(async (cx) => {
      const counter = await cx.query('SELECT COUNT(*)::int + 1 AS next_num FROM orders');
      const requestId = `REQ-${String(counter.rows[0].next_num).padStart(3, '0')}`;
      
      const newOrder = await cx.query(
        `INSERT INTO orders (request_id, contractor_id, site_address, site_latitude, site_longitude, site_contact_name, site_contact_phone, preferred_delivery_start, preferred_delivery_end, notes, created_by)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING *`,
        [requestId, contractor.rows[0].id, ...Object.values(req.body), req.user.sub]
      );

      for (const item of req.body.items) {
        const material = await cx.query('SELECT unit_price FROM materials WHERE id = $1', [item.material_id]);
        if (material.rowCount === 0) throw new HttpError('Invalid material', 400);
        await cx.query(
          `INSERT INTO order_items (order_id, material_id, requested_quantity, unit_price) VALUES ($1,$2,$3,$4)`,
          [newOrder.rows[0].id, item.material_id, item.requested_quantity, material.rows[0].unit_price]
        );
      }
      return newOrder.rows[0];
    });
    res.status(201).json(order);
  } catch (error) {
    next(error);
  }
});

export default router;
