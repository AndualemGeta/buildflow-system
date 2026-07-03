import { query } from '../db/pool.js';
import { haversineKm } from './distance.js';

export async function recommendTrucksForOrder(orderId) {
  const orderResult = await query(
    `SELECT o.id, o.site_latitude, o.site_longitude, COALESCE(SUM(oi.approved_quantity), SUM(oi.requested_quantity)) AS required_capacity
     FROM orders o
     JOIN order_items oi ON oi.order_id = o.id
     WHERE o.id = $1
     GROUP BY o.id`,
    [orderId]
  );
  if (orderResult.rowCount === 0) return [];
  const order = orderResult.rows[0];
  const requiredCapacity = Number(order.required_capacity || 0);

  const trucks = await query(
    `SELECT * FROM trucks WHERE status = 'available' AND capacity_m3 >= $1`,
    [requiredCapacity]
  );

  return trucks.rows
    .map(truck => ({
      ...truck,
      distance_km: haversineKm(truck.current_latitude, truck.current_longitude, order.site_latitude, order.site_longitude),
      required_capacity_m3: requiredCapacity,
    }))
    .sort((a, b) => (a.distance_km ?? 999999) - (b.distance_km ?? 999999));
}
