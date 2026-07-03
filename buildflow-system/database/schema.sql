-- BuildFlow - Production Schema
-- Migration 001: Initial schema

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- ENUM types
-- ============================================================
DO $$ BEGIN
  CREATE TYPE user_role AS ENUM ('contractor', 'supplier', 'dispatcher', 'driver', 'admin');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE user_status AS ENUM ('active', 'inactive', 'suspended');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE material_status AS ENUM ('active', 'discontinued');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE inventory_movement_type AS ENUM ('purchase', 'reserve', 'release', 'load', 'adjustment');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE truck_status AS ENUM ('available', 'assigned', 'loading', 'in_transit', 'delivered', 'returning', 'maintenance', 'unavailable');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE order_status AS ENUM ('submitted', 'validated', 'inventory_checked', 'partially_available', 'approved', 'truck_assigned', 'loading', 'dispatched', 'in_transit', 'arrived_site', 'delivered', 'contractor_confirmed', 'invoice_generated', 'closed', 'cancelled');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE assignment_status AS ENUM ('assigned', 'accepted', 'loading', 'in_transit', 'completed', 'cancelled');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE ticket_status AS ENUM ('issued', 'accepted', 'loading', 'dispatched', 'completed', 'cancelled');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE confirmation_type AS ENUM ('pickup', 'delivery', 'contractor');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE payment_status AS ENUM ('unpaid', 'partial', 'paid', 'cancelled');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- ============================================================
-- Trigger function: auto-update updated_at
-- ============================================================
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ============================================================
-- Tables
-- ============================================================

CREATE TABLE IF NOT EXISTS users (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name            TEXT NOT NULL,
  email           TEXT UNIQUE NOT NULL,
  phone           TEXT,
  password_hash   TEXT NOT NULL,
  role            user_role NOT NULL,
  status          user_status NOT NULL DEFAULT 'active',
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TRIGGER trg_users_updated_at BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TABLE IF NOT EXISTS contractors (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id         UUID REFERENCES users(id) ON DELETE SET NULL,
  company_name    TEXT NOT NULL,
  tin_number      TEXT,
  address         TEXT,
  contact_person  TEXT,
  phone           TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TRIGGER trg_contractors_updated_at BEFORE UPDATE ON contractors
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TABLE IF NOT EXISTS materials (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name            TEXT UNIQUE NOT NULL,
  unit            TEXT NOT NULL DEFAULT 'm3',
  description     TEXT,
  unit_price      NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (unit_price >= 0),
  status          material_status NOT NULL DEFAULT 'active',
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TRIGGER trg_materials_updated_at BEFORE UPDATE ON materials
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TABLE IF NOT EXISTS inventory (
  id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  material_id         UUID NOT NULL REFERENCES materials(id) ON DELETE RESTRICT,
  available_quantity  NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (available_quantity >= 0),
  reserved_quantity   NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (reserved_quantity >= 0),
  pickup_location     TEXT NOT NULL,
  latitude            NUMERIC(10,6),
  longitude           NUMERIC(10,6),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TRIGGER trg_inventory_updated_at BEFORE UPDATE ON inventory
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TABLE IF NOT EXISTS inventory_movements (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  inventory_id    UUID NOT NULL REFERENCES inventory(id) ON DELETE CASCADE,
  movement_type   inventory_movement_type NOT NULL,
  quantity        NUMERIC(12,2) NOT NULL,
  reference_id    TEXT,
  notes           TEXT,
  created_by      UUID REFERENCES users(id),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trucks (
  id                      UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  truck_code              TEXT UNIQUE NOT NULL,
  plate_number            TEXT UNIQUE NOT NULL,
  driver_user_id          UUID REFERENCES users(id) ON DELETE SET NULL,
  driver_name             TEXT NOT NULL,
  driver_phone            TEXT,
  truck_owner_name        TEXT,
  capacity_m3             NUMERIC(10,2) NOT NULL CHECK (capacity_m3 > 0),
  current_latitude        NUMERIC(10,6),
  current_longitude       NUMERIC(10,6),
  status                  truck_status NOT NULL DEFAULT 'available',
  last_location_updated_at TIMESTAMPTZ,
  created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at              TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TRIGGER trg_trucks_updated_at BEFORE UPDATE ON trucks
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TABLE IF NOT EXISTS orders (
  id                        UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  request_id                TEXT UNIQUE NOT NULL,
  contractor_id             UUID NOT NULL REFERENCES contractors(id) ON DELETE RESTRICT,
  site_address              TEXT NOT NULL,
  site_latitude             NUMERIC(10,6),
  site_longitude            NUMERIC(10,6),
  site_contact_name         TEXT NOT NULL,
  site_contact_phone        TEXT,
  preferred_delivery_start  TIMESTAMPTZ,
  preferred_delivery_end    TIMESTAMPTZ,
  status                    order_status NOT NULL DEFAULT 'submitted',
  notes                     TEXT,
  created_by                UUID REFERENCES users(id),
  created_at                TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at                TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TRIGGER trg_orders_updated_at BEFORE UPDATE ON orders
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TABLE IF NOT EXISTS order_items (
  id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id            UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  material_id         UUID NOT NULL REFERENCES materials(id) ON DELETE RESTRICT,
  requested_quantity  NUMERIC(12,2) NOT NULL CHECK (requested_quantity > 0),
  approved_quantity   NUMERIC(12,2) CHECK (approved_quantity >= 0),
  loaded_quantity     NUMERIC(12,2) CHECK (loaded_quantity >= 0),
  delivered_quantity  NUMERIC(12,2) CHECK (delivered_quantity >= 0),
  unit_price          NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (unit_price >= 0),
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS truck_assignments (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id        UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  truck_id        UUID NOT NULL REFERENCES trucks(id) ON DELETE RESTRICT,
  assigned_by     UUID REFERENCES users(id),
  assigned_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  status          assignment_status NOT NULL DEFAULT 'assigned'
);

CREATE TABLE IF NOT EXISTS job_tickets (
  id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  ticket_number       TEXT UNIQUE NOT NULL,
  order_id            UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  truck_id            UUID NOT NULL REFERENCES trucks(id) ON DELETE RESTRICT,
  pickup_instructions TEXT NOT NULL,
  delivery_route      TEXT,
  dispatcher_id       UUID REFERENCES users(id),
  status              ticket_status NOT NULL DEFAULT 'issued',
  issued_at           TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TRIGGER trg_job_tickets_updated_at BEFORE UPDATE ON job_tickets
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TABLE IF NOT EXISTS delivery_confirmations (
  id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id            UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  confirmed_by        UUID REFERENCES users(id),
  confirmation_type   confirmation_type NOT NULL,
  confirmation_number TEXT,
  notes               TEXT,
  photo_url           TEXT,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS invoices (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  invoice_number  TEXT UNIQUE NOT NULL,
  order_id        UUID NOT NULL REFERENCES orders(id) ON DELETE RESTRICT,
  subtotal        NUMERIC(12,2) NOT NULL CHECK (subtotal >= 0),
  transport_cost  NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (transport_cost >= 0),
  tax             NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (tax >= 0),
  total_amount    NUMERIC(12,2) NOT NULL CHECK (total_amount >= 0),
  payment_status  payment_status NOT NULL DEFAULT 'unpaid',
  created_by      UUID REFERENCES users(id),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TRIGGER trg_invoices_updated_at BEFORE UPDATE ON invoices
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TABLE IF NOT EXISTS invoice_line_items (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  invoice_id      UUID NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
  material_id     UUID REFERENCES materials(id),
  description     TEXT NOT NULL,
  quantity        NUMERIC(12,2) NOT NULL,
  unit_price      NUMERIC(12,2) NOT NULL,
  line_total      NUMERIC(12,2) NOT NULL
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id         UUID REFERENCES users(id) ON DELETE SET NULL,
  action          TEXT NOT NULL,
  entity_type     TEXT NOT NULL,
  entity_id       UUID,
  changes         JSONB,
  ip_address      TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- Indexes
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE INDEX IF NOT EXISTS idx_contractors_user_id ON contractors(user_id);
CREATE INDEX IF NOT EXISTS idx_inventory_material_id ON inventory(material_id);
CREATE INDEX IF NOT EXISTS idx_inventory_pickup_location ON inventory(pickup_location);
CREATE INDEX IF NOT EXISTS idx_inventory_movements_inventory_id ON inventory_movements(inventory_id);
CREATE INDEX IF NOT EXISTS idx_inventory_movements_created_at ON inventory_movements(created_at);
CREATE INDEX IF NOT EXISTS idx_trucks_status ON trucks(status);
CREATE INDEX IF NOT EXISTS idx_trucks_driver_user_id ON trucks(driver_user_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_contractor_id ON orders(contractor_id);
CREATE INDEX IF NOT EXISTS idx_orders_request_id ON orders(request_id);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_order_items_material_id ON order_items(material_id);
CREATE INDEX IF NOT EXISTS idx_truck_assignments_order_id ON truck_assignments(order_id);
CREATE INDEX IF NOT EXISTS idx_truck_assignments_truck_id ON truck_assignments(truck_id);
CREATE INDEX IF NOT EXISTS idx_job_tickets_order_id ON job_tickets(order_id);
CREATE INDEX IF NOT EXISTS idx_job_tickets_truck_id ON job_tickets(truck_id);
CREATE INDEX IF NOT EXISTS idx_job_tickets_status ON job_tickets(status);
CREATE INDEX IF NOT EXISTS idx_delivery_confirmations_order_id ON delivery_confirmations(order_id);
CREATE INDEX IF NOT EXISTS idx_invoices_order_id ON invoices(order_id);
CREATE INDEX IF NOT EXISTS idx_invoices_payment_status ON invoices(payment_status);
CREATE INDEX IF NOT EXISTS idx_invoice_line_items_invoice_id ON invoice_line_items(invoice_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_entity ON audit_logs(entity_type, entity_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON audit_logs(created_at DESC);
