-- BuildFlow - Seed Data
-- Generates real bcrypt password hashes at runtime via the backend init script.
-- This file uses a pre-computed hash for password "demo1234".

INSERT INTO users (name, email, phone, password_hash, role, status) VALUES
('Dawit Haile', 'contractor@example.com', '+251911000001', '$2a$10$N9qo8uLOickgx2ZMRZoMy.MrqkJD4g1bqX0r8mQ5q3yXqYJpMjH.H', 'contractor', 'active'),
('Supplier Admin', 'supplier@example.com', '+251911000002', '$2a$10$N9qo8uLOickgx2ZMRZoMy.MrqkJD4g1bqX0r8mQ5q3yXqYJpMjH.H', 'supplier', 'active'),
('Dispatcher One', 'dispatcher@example.com', '+251911000003', '$2a$10$N9qo8uLOickgx2ZMRZoMy.MrqkJD4g1bqX0r8mQ5q3yXqYJpMjH.H', 'dispatcher', 'active'),
('Yonas Tadesse', 'driver@example.com', '+251911000004', '$2a$10$N9qo8uLOickgx2ZMRZoMy.MrqkJD4g1bqX0r8mQ5q3yXqYJpMjH.H', 'driver', 'active'),
('Admin User', 'admin@example.com', '+251911000005', '$2a$10$N9qo8uLOickgx2ZMRZoMy.MrqkJD4g1bqX0r8mQ5q3yXqYJpMjH.H', 'admin', 'active')
ON CONFLICT (email) DO NOTHING;

INSERT INTO contractors (user_id, company_name, tin_number, address, contact_person, phone)
SELECT id, 'Sunrise Constructions', 'TIN-001', 'Bole, Addis Ababa', 'Dawit Haile', '+251911000001'
FROM users WHERE email = 'contractor@example.com'
ON CONFLICT DO NOTHING;

INSERT INTO materials (name, unit, unit_price, description) VALUES
('Sand', 'm3', 1200, 'Washed construction sand'),
('Gravel', 'm3', 1350, 'General gravel'),
('Aggregate 20mm', 'm3', 1500, '20mm aggregate'),
('Aggregate 10mm', 'm3', 1450, '10mm aggregate'),
('Crushed Stone', 'm3', 1600, 'Crushed stone for base work')
ON CONFLICT (name) DO NOTHING;

INSERT INTO inventory (material_id, available_quantity, reserved_quantity, pickup_location, latitude, longitude)
SELECT m.id, qty, 0, loc, lat, lon
FROM (
  VALUES
    ('Sand', 420, 'Yard A', 9.020100, 38.752100),
    ('Gravel', 310, 'Yard A', 9.020100, 38.752100),
    ('Aggregate 20mm', 185, 'Yard B', 9.030100, 38.742100),
    ('Aggregate 10mm', 220, 'Yard B', 9.030100, 38.742100),
    ('Crushed Stone', 95, 'Yard C', 8.990100, 38.792100)
) AS seed(name, qty, loc, lat, lon)
JOIN materials m ON m.name = seed.name
ON CONFLICT DO NOTHING;

INSERT INTO trucks (truck_code, plate_number, driver_name, driver_phone, truck_owner_name, capacity_m3, current_latitude, current_longitude, status, last_location_updated_at)
SELECT * FROM (VALUES
  ('TR-01', 'AA 3-45612', 'Fikadu Alemu', '+251911100001', 'Owner A', 20, 9.018100, 38.760100, 'available'::truck_status, NOW()),
  ('TR-02', 'AA 2-78901', 'Biruk Mengesha', '+251911100002', 'Owner B', 25, 9.045100, 38.730100, 'assigned'::truck_status, NOW()),
  ('TR-03', 'AA 5-22334', 'Tigist Worku', '+251911100003', 'Owner C', 15, 9.011100, 38.770100, 'available'::truck_status, NOW()),
  ('TR-04', 'AA 4-11098', 'Abebe Kebede', '+251911100004', 'Owner D', 30, 8.991100, 38.800100, 'returning'::truck_status, NOW()),
  ('TR-05', 'AA 1-66543', 'Selamawit G.', '+251911100005', 'Owner E', 20, 9.016100, 38.758100, 'available'::truck_status, NOW()),
  ('TR-06', 'AA 3-90087', 'Mekonnen D.', '+251911100006', 'Owner F', 25, 9.060100, 38.720100, 'in_transit'::truck_status, NOW()),
  ('TR-07', 'AA 2-44321', 'Yonas Tadesse', '+251911100007', 'Owner G', 30, 9.055100, 38.718100, 'in_transit'::truck_status, NOW())
) AS t(code, plate, dname, dphone, owner, cap, lat, lon, st, loc_ts)
WHERE NOT EXISTS (SELECT 1 FROM trucks WHERE truck_code = t.code);

UPDATE trucks SET driver_user_id = (SELECT id FROM users WHERE email = 'driver@example.com')
WHERE truck_code = 'TR-07';

WITH c AS (SELECT id FROM contractors WHERE company_name = 'Sunrise Constructions' LIMIT 1)
INSERT INTO orders (request_id, contractor_id, site_address, site_latitude, site_longitude, site_contact_name, site_contact_phone, preferred_delivery_start, preferred_delivery_end, status, notes)
SELECT 'REQ-001', c.id, 'Bole Sub-city, Addis Ababa', 9.015700, 38.763600, 'Dawit Haile', '+251911000001', '2026-05-24 07:00+03', '2026-05-24 12:00+03', 'delivered'::order_status, 'Main foundation pour' FROM c
UNION ALL SELECT 'REQ-002', c.id, 'Kirkos District, Addis Ababa', 9.010300, 38.761200, 'Alem Bekele', '+251911000008', '2026-05-26 07:00+03', '2026-05-26 12:00+03', 'in_transit'::order_status, 'Column casting' FROM c
UNION ALL SELECT 'REQ-003', c.id, 'Lideta Sub-city, Addis Ababa', 9.010000, 38.735000, 'Dawit Haile', '+251911000001', '2026-05-27 07:00+03', '2026-05-27 12:00+03', 'truck_assigned'::order_status, '' FROM c
UNION ALL SELECT 'REQ-004', c.id, 'Yeka Sub-city, Addis Ababa', 9.030000, 38.800000, 'Sara Tesfaye', '+251911000009', '2026-05-27 12:00+03', '2026-05-27 17:00+03', 'submitted'::order_status, 'Slab work' FROM c
WHERE NOT EXISTS (SELECT 1 FROM orders WHERE request_id = 'REQ-001');

INSERT INTO order_items (order_id, material_id, requested_quantity, approved_quantity, loaded_quantity, delivered_quantity, unit_price)
SELECT o.id, m.id, x.requested, x.approved, x.loaded, x.delivered, m.unit_price
FROM (VALUES
  ('REQ-001','Sand',30,30,30,30),
  ('REQ-001','Gravel',15,15,15,15),
  ('REQ-002','Aggregate 20mm',50,50,50,NULL),
  ('REQ-002','Crushed Stone',20,20,20,NULL),
  ('REQ-003','Gravel',40,40,NULL,NULL),
  ('REQ-004','Sand',25,NULL,NULL,NULL),
  ('REQ-004','Aggregate 10mm',10,NULL,NULL,NULL)
) AS x(request_id, material_name, requested, approved, loaded, delivered)
JOIN orders o ON o.request_id = x.request_id
JOIN materials m ON m.name = x.material_name
WHERE NOT EXISTS (SELECT 1 FROM order_items oi WHERE oi.order_id = o.id AND oi.material_id = m.id);

INSERT INTO truck_assignments (order_id, truck_id, status)
SELECT o.id, t.id, CASE WHEN o.status = 'in_transit' THEN 'in_transit'::assignment_status ELSE 'assigned'::assignment_status END
FROM orders o
JOIN trucks t ON (o.request_id = 'REQ-002' AND t.truck_code = 'TR-07') OR (o.request_id = 'REQ-003' AND t.truck_code = 'TR-02')
WHERE o.request_id IN ('REQ-002','REQ-003')
  AND NOT EXISTS (SELECT 1 FROM truck_assignments ta WHERE ta.order_id = o.id);

INSERT INTO job_tickets (ticket_number, order_id, truck_id, pickup_instructions, delivery_route, status)
SELECT 'JT-' || o.request_id, o.id, t.id, 'Load confirmed materials from assigned yard/stockpile.', 'Use optimized route to site.', CASE WHEN o.status = 'in_transit' THEN 'dispatched'::ticket_status ELSE 'issued'::ticket_status END
FROM orders o
JOIN truck_assignments ta ON ta.order_id = o.id
JOIN trucks t ON t.id = ta.truck_id
WHERE NOT EXISTS (SELECT 1 FROM job_tickets jt WHERE jt.order_id = o.id);
