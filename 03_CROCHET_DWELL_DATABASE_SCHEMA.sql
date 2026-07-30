-- ============================================================================
-- CROCHET DWELL - DATABASE SCHEMA
-- PostgreSQL 15+ | Supabase
-- ============================================================================
-- Version: 1.0
-- Created: July 2026
-- Description: Complete database schema for e-commerce platform
-- ============================================================================

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm"; -- For full-text search on products

-- ============================================================================
-- ENUMS
-- ============================================================================

CREATE TYPE order_status AS ENUM (
  'pending',
  'confirmed',
  'processing',
  'shipped',
  'delivered',
  'cancelled',
  'refunded'
);

CREATE TYPE payment_status AS ENUM (
  'pending',
  'completed',
  'failed',
  'refunded'
);

CREATE TYPE payment_method AS ENUM (
  'stripe',
  'jazzCash',
  'easypaisa',
  'cod' -- Cash on Delivery (future)
);

CREATE TYPE delivery_status AS ENUM (
  'pending',
  'processing',
  'shipped',
  'in_transit',
  'out_for_delivery',
  'delivered',
  'failed'
);

CREATE TYPE inquiry_status AS ENUM (
  'open',
  'in_progress',
  'resolved',
  'closed'
);

CREATE TYPE inquiry_priority AS ENUM (
  'low',
  'normal',
  'high'
);

CREATE TYPE inquiry_category AS ENUM (
  'product_question',
  'order_question',
  'general_feedback',
  'bug_report',
  'custom_order',
  'complaint'
);

-- ============================================================================
-- USERS TABLE
-- ============================================================================

CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  phone TEXT,
  avatar_url TEXT,
  is_admin BOOLEAN DEFAULT FALSE,
  is_verified BOOLEAN DEFAULT FALSE,
  email_verified_at TIMESTAMP WITH TIME ZONE,
  
  -- Metadata
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  deleted_at TIMESTAMP WITH TIME ZONE, -- Soft delete
  
  -- Constraints
  CONSTRAINT valid_email CHECK (email ~ '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}$')
);

-- Indexes on users
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_is_admin ON users(is_admin);
CREATE INDEX idx_users_created_at ON users(created_at);
CREATE INDEX idx_users_deleted_at ON users(deleted_at) WHERE deleted_at IS NULL;

-- ============================================================================
-- PRODUCT CATEGORIES TABLE
-- ============================================================================

CREATE TABLE product_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT UNIQUE NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  icon_url TEXT,
  display_order INT DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes on categories
CREATE INDEX idx_categories_slug ON product_categories(slug);
CREATE INDEX idx_categories_is_active ON product_categories(is_active);

-- ============================================================================
-- PRODUCTS TABLE
-- ============================================================================

CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  long_description TEXT,
  category_id UUID REFERENCES product_categories(id) ON DELETE SET NULL,
  
  -- Pricing
  price DECIMAL(10, 2) NOT NULL,
  cost DECIMAL(10, 2), -- For profit margin calculation
  
  -- Inventory
  stock_quantity INT DEFAULT 0 CHECK (stock_quantity >= 0),
  low_stock_threshold INT DEFAULT 5,
  sku TEXT UNIQUE NOT NULL,
  
  -- Media
  images JSONB, -- Array of {url: TEXT, alt_text: TEXT, is_primary: BOOLEAN, display_order: INT}
  
  -- Product Details
  material TEXT, -- "Cotton", "Acrylic", "Mixed", etc.
  dimensions TEXT, -- "10cm x 5cm x 2cm"
  weight_grams INT,
  care_instructions TEXT,
  tags TEXT[] DEFAULT '{}', -- For search/filtering
  
  -- Status
  is_active BOOLEAN DEFAULT TRUE,
  
  -- Analytics
  view_count INT DEFAULT 0,
  
  -- Metadata
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  deleted_at TIMESTAMP WITH TIME ZONE,
  
  -- Constraints
  CONSTRAINT positive_price CHECK (price > 0),
  CONSTRAINT valid_cost CHECK (cost IS NULL OR cost >= 0)
);

-- Indexes on products
CREATE INDEX idx_products_slug ON products(slug);
CREATE INDEX idx_products_category_id ON products(category_id);
CREATE INDEX idx_products_is_active ON products(is_active);
CREATE INDEX idx_products_created_at ON products(created_at);
CREATE INDEX idx_products_sku ON products(sku);
CREATE INDEX idx_products_stock ON products(stock_quantity);
CREATE INDEX idx_products_tags ON products USING GIN(tags);
CREATE INDEX idx_products_name_search ON products USING GIN(name gin_trgm_ops); -- Full-text search

-- ============================================================================
-- CART ITEMS TABLE
-- ============================================================================

CREATE TABLE cart_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  quantity INT NOT NULL DEFAULT 1 CHECK (quantity > 0),
  
  added_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  -- Unique constraint: one item per product per user
  UNIQUE(user_id, product_id)
);

-- Indexes on cart
CREATE INDEX idx_cart_items_user_id ON cart_items(user_id);
CREATE INDEX idx_cart_items_product_id ON cart_items(product_id);

-- ============================================================================
-- WISHLIST ITEMS TABLE
-- ============================================================================

CREATE TABLE wishlist_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  
  added_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  -- Unique constraint: one item per product per user
  UNIQUE(user_id, product_id)
);

-- Indexes on wishlist
CREATE INDEX idx_wishlist_items_user_id ON wishlist_items(user_id);
CREATE INDEX idx_wishlist_items_product_id ON wishlist_items(product_id);

-- ============================================================================
-- ADDRESSES TABLE (User Address Book)
-- ============================================================================

CREATE TABLE addresses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  
  label TEXT, -- "Home", "Office", "Parent's House", etc.
  street TEXT NOT NULL,
  city TEXT NOT NULL,
  postal_code TEXT NOT NULL,
  country TEXT DEFAULT 'Pakistan',
  phone TEXT,
  
  is_default_shipping BOOLEAN DEFAULT FALSE,
  is_default_billing BOOLEAN DEFAULT FALSE,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  CONSTRAINT valid_postal_code CHECK (postal_code ~ '^\d{5}$') -- Pakistan postal codes
);

-- Indexes on addresses
CREATE INDEX idx_addresses_user_id ON addresses(user_id);

-- ============================================================================
-- ORDERS TABLE
-- ============================================================================

CREATE TABLE orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number TEXT UNIQUE NOT NULL, -- ORD-2026-001234 format
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  
  -- Customer info (for unregistered orders in future)
  customer_email TEXT NOT NULL,
  customer_phone TEXT,
  
  -- Pricing
  subtotal DECIMAL(10, 2) NOT NULL CHECK (subtotal >= 0),
  shipping_cost DECIMAL(10, 2) DEFAULT 0 CHECK (shipping_cost >= 0),
  tax_amount DECIMAL(10, 2) DEFAULT 0 CHECK (tax_amount >= 0),
  discount_amount DECIMAL(10, 2) DEFAULT 0 CHECK (discount_amount >= 0),
  total_amount DECIMAL(10, 2) NOT NULL CHECK (total_amount >= 0),
  
  -- Addresses (stored as JSON for historical accuracy)
  shipping_address JSONB NOT NULL, -- {street, city, postal_code, country, phone}
  billing_address JSONB NOT NULL,
  
  -- Shipping
  shipping_method TEXT, -- "standard", "express"
  
  -- Payment
  payment_method payment_method NOT NULL,
  payment_status payment_status DEFAULT 'pending',
  transaction_id TEXT, -- Stripe, JazzCash transaction ID
  
  -- Order Status
  status order_status DEFAULT 'pending',
  status_updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  -- Notes
  notes TEXT, -- Admin internal notes
  customer_notes TEXT, -- Delivery instructions from customer
  
  -- Timestamps
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  shipped_at TIMESTAMP WITH TIME ZONE,
  delivered_at TIMESTAMP WITH TIME ZONE,
  cancelled_at TIMESTAMP WITH TIME ZONE,
  deleted_at TIMESTAMP WITH TIME ZONE
);

-- Indexes on orders
CREATE INDEX idx_orders_user_id ON orders(user_id);
CREATE INDEX idx_orders_order_number ON orders(order_number);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_payment_status ON orders(payment_status);
CREATE INDEX idx_orders_created_at ON orders(created_at);
CREATE INDEX idx_orders_customer_email ON orders(customer_email);

-- ============================================================================
-- ORDER ITEMS TABLE
-- ============================================================================

CREATE TABLE order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id UUID REFERENCES products(id) ON DELETE RESTRICT,
  
  -- Denormalized product info (for historical records)
  product_name TEXT NOT NULL,
  product_image_url TEXT,
  product_sku TEXT,
  
  -- Order item details
  quantity INT NOT NULL CHECK (quantity > 0),
  unit_price DECIMAL(10, 2) NOT NULL CHECK (unit_price >= 0),
  subtotal DECIMAL(10, 2) NOT NULL CHECK (subtotal >= 0),
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes on order items
CREATE INDEX idx_order_items_order_id ON order_items(order_id);
CREATE INDEX idx_order_items_product_id ON order_items(product_id);

-- ============================================================================
-- DELIVERY TRACKING TABLE
-- ============================================================================

CREATE TABLE delivery_tracking (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE UNIQUE,
  
  status delivery_status DEFAULT 'pending',
  tracking_number TEXT,
  courier_name TEXT, -- "TCS", "Leopards", "Manual", etc.
  
  estimated_delivery_date DATE,
  actual_delivery_date DATE,
  last_known_location TEXT,
  
  -- Timeline of status updates
  updates JSONB DEFAULT '[]', -- Array of {timestamp, status, location, note}
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes on delivery tracking
CREATE INDEX idx_delivery_tracking_order_id ON delivery_tracking(order_id);
CREATE INDEX idx_delivery_tracking_status ON delivery_tracking(status);

-- ============================================================================
-- REVIEWS TABLE
-- ============================================================================

CREATE TABLE reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID REFERENCES orders(id) ON DELETE SET NULL,
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  
  -- Rating & Content
  rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
  title TEXT NOT NULL,
  content TEXT,
  images JSONB DEFAULT '[]', -- Array of image URLs (max 3)
  
  -- Moderation
  is_approved BOOLEAN DEFAULT FALSE,
  is_verified_purchase BOOLEAN DEFAULT TRUE,
  is_anonymous BOOLEAN DEFAULT FALSE,
  
  -- Engagement
  helpful_count INT DEFAULT 0,
  unhelpful_count INT DEFAULT 0,
  
  -- Seller Response
  seller_response TEXT,
  seller_responded_at TIMESTAMP WITH TIME ZONE,
  responded_by_id UUID REFERENCES users(id) ON DELETE SET NULL,
  
  -- Metadata
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  deleted_at TIMESTAMP WITH TIME ZONE
);

-- Indexes on reviews
CREATE INDEX idx_reviews_product_id ON reviews(product_id);
CREATE INDEX idx_reviews_user_id ON reviews(user_id);
CREATE INDEX idx_reviews_order_id ON reviews(order_id);
CREATE INDEX idx_reviews_is_approved ON reviews(is_approved);
CREATE INDEX idx_reviews_created_at ON reviews(created_at);

-- ============================================================================
-- CUSTOMER INQUIRIES TABLE
-- ============================================================================

CREATE TABLE customer_inquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  email TEXT NOT NULL,
  
  -- Message
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  category inquiry_category DEFAULT 'general_feedback',
  
  -- Attachments (future)
  attachments JSONB DEFAULT '[]', -- Array of {filename, url, size}
  
  -- Status
  status inquiry_status DEFAULT 'open',
  priority inquiry_priority DEFAULT 'normal',
  
  -- Response
  admin_response TEXT,
  responded_by_id UUID REFERENCES users(id) ON DELETE SET NULL,
  responded_at TIMESTAMP WITH TIME ZONE,
  
  -- Metadata
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  resolved_at TIMESTAMP WITH TIME ZONE
);

-- Indexes on inquiries
CREATE INDEX idx_inquiries_user_id ON customer_inquiries(user_id);
CREATE INDEX idx_inquiries_status ON customer_inquiries(status);
CREATE INDEX idx_inquiries_priority ON customer_inquiries(priority);
CREATE INDEX idx_inquiries_created_at ON customer_inquiries(created_at);
CREATE INDEX idx_inquiries_email ON customer_inquiries(email);

-- ============================================================================
-- ADMIN ACTIVITY LOG TABLE
-- ============================================================================

CREATE TABLE admin_activity_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  
  action TEXT NOT NULL, -- "created_product", "updated_order", "deleted_review", etc.
  entity_type TEXT NOT NULL, -- "product", "order", "review", "user", etc.
  entity_id TEXT,
  
  changes JSONB, -- {field: {old_value, new_value}, ...}
  
  ip_address INET,
  user_agent TEXT,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes on activity log
CREATE INDEX idx_activity_log_admin_id ON admin_activity_log(admin_id);
CREATE INDEX idx_activity_log_entity ON admin_activity_log(entity_type, entity_id);
CREATE INDEX idx_activity_log_created_at ON admin_activity_log(created_at);

-- ============================================================================
-- ANALYTICAL VIEWS
-- ============================================================================

-- Daily Sales Summary
CREATE VIEW daily_sales AS
SELECT
  DATE(orders.created_at) AS sale_date,
  COUNT(DISTINCT orders.id) AS order_count,
  SUM(orders.total_amount) AS total_revenue,
  AVG(orders.total_amount) AS avg_order_value,
  COUNT(DISTINCT orders.user_id) AS unique_customers
FROM orders
WHERE orders.status != 'cancelled' AND orders.deleted_at IS NULL
GROUP BY DATE(orders.created_at)
ORDER BY sale_date DESC;

-- Product Sales Performance
CREATE VIEW product_sales_performance AS
SELECT
  products.id,
  products.name,
  products.sku,
  product_categories.name AS category,
  COUNT(order_items.id) AS total_sold,
  SUM(order_items.quantity) AS total_quantity,
  SUM(order_items.subtotal) AS total_revenue,
  AVG(order_items.unit_price) AS avg_unit_price,
  AVG(COALESCE(reviews.rating, 0)) AS avg_rating,
  COUNT(DISTINCT reviews.id) AS review_count,
  products.stock_quantity AS current_stock,
  MAX(order_items.created_at) AS last_sold_at
FROM products
LEFT JOIN product_categories ON products.category_id = product_categories.id
LEFT JOIN order_items ON products.id = order_items.product_id
LEFT JOIN orders ON order_items.order_id = orders.id AND orders.status != 'cancelled'
LEFT JOIN reviews ON products.id = reviews.product_id AND reviews.is_approved = TRUE
WHERE products.deleted_at IS NULL
GROUP BY products.id, product_categories.name
ORDER BY total_revenue DESC;

-- Customer Metrics
CREATE VIEW customer_metrics AS
SELECT
  users.id,
  users.email,
  users.full_name,
  COUNT(DISTINCT orders.id) AS total_orders,
  SUM(orders.total_amount) AS lifetime_value,
  AVG(orders.total_amount) AS avg_order_value,
  MAX(orders.created_at) AS last_order_date,
  MIN(orders.created_at) AS first_order_date,
  COUNT(DISTINCT reviews.id) AS reviews_count,
  users.created_at AS customer_since
FROM users
LEFT JOIN orders ON users.id = orders.user_id AND orders.status != 'cancelled' AND orders.deleted_at IS NULL
LEFT JOIN reviews ON users.id = reviews.user_id
WHERE users.deleted_at IS NULL
GROUP BY users.id;

-- Monthly Revenue Trend
CREATE VIEW monthly_revenue_trend AS
SELECT
  DATE_TRUNC('month', orders.created_at)::DATE AS month,
  SUM(orders.total_amount) AS revenue,
  COUNT(DISTINCT orders.id) AS order_count,
  COUNT(DISTINCT orders.user_id) AS unique_customers
FROM orders
WHERE orders.status != 'cancelled' AND orders.deleted_at IS NULL
GROUP BY DATE_TRUNC('month', orders.created_at)
ORDER BY month DESC;

-- ============================================================================
-- TRIGGERS
-- ============================================================================

-- Update product updated_at timestamp
CREATE OR REPLACE FUNCTION update_products_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER products_update_timestamp
BEFORE UPDATE ON products
FOR EACH ROW
EXECUTE FUNCTION update_products_updated_at();

-- Decrease product stock on order confirmation
CREATE OR REPLACE FUNCTION decrease_product_stock()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status = 'confirmed' AND OLD.status != 'confirmed' THEN
    UPDATE products
    SET stock_quantity = stock_quantity - oi.quantity
    FROM order_items oi
    WHERE products.id = oi.product_id AND oi.order_id = NEW.id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER orders_decrease_stock
AFTER UPDATE ON orders
FOR EACH ROW
WHEN (NEW.status != OLD.status)
EXECUTE FUNCTION decrease_product_stock();

-- Restore product stock on order cancellation
CREATE OR REPLACE FUNCTION restore_product_stock()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status = 'cancelled' AND OLD.status != 'cancelled' THEN
    UPDATE products
    SET stock_quantity = stock_quantity + oi.quantity
    FROM order_items oi
    WHERE products.id = oi.product_id AND oi.order_id = NEW.id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER orders_restore_stock
AFTER UPDATE ON orders
FOR EACH ROW
WHEN (NEW.status != OLD.status)
EXECUTE FUNCTION restore_product_stock();

-- Update orders updated_at timestamp
CREATE OR REPLACE FUNCTION update_orders_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER orders_update_timestamp
BEFORE UPDATE ON orders
FOR EACH ROW
EXECUTE FUNCTION update_orders_updated_at();

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================

-- Enable RLS on sensitive tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE customer_inquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE wishlist_items ENABLE ROW LEVEL SECURITY;

-- Users can view their own profile
CREATE POLICY users_view_own
ON users FOR SELECT
USING (auth.uid() = id OR EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND is_admin = TRUE));

-- Users can update their own profile
CREATE POLICY users_update_own
ON users FOR UPDATE
USING (auth.uid() = id);

-- Users can view their own orders
CREATE POLICY orders_view_own
ON orders FOR SELECT
USING (auth.uid() = user_id OR EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND is_admin = TRUE));

-- Users can view their own cart
CREATE POLICY cart_view_own
ON cart_items FOR SELECT
USING (auth.uid() = user_id);

-- Users can manage their own cart
CREATE POLICY cart_manage_own
ON cart_items FOR ALL
USING (auth.uid() = user_id);

-- Users can view their own wishlist
CREATE POLICY wishlist_view_own
ON wishlist_items FOR SELECT
USING (auth.uid() = user_id);

-- Users can manage their own wishlist
CREATE POLICY wishlist_manage_own
ON wishlist_items FOR ALL
USING (auth.uid() = user_id);

-- Users can view approved reviews
CREATE POLICY reviews_view_approved
ON reviews FOR SELECT
USING (is_approved = TRUE OR auth.uid() = user_id OR EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND is_admin = TRUE));

-- ============================================================================
-- SEED DATA (OPTIONAL)
-- ============================================================================

-- Insert default product categories
INSERT INTO product_categories (name, slug, description, display_order) VALUES
  ('Blankets & Throws', 'blankets-throws', 'Cozy crochet blankets and throws', 1),
  ('Accessories', 'accessories', 'Hats, scarves, gloves, and more', 2),
  ('Home Decor', 'home-decor', 'Cushions, wall hangings, and decorative items', 3),
  ('Jewelry', 'jewelry', 'Handmade crochet jewelry', 4),
  ('Amigurumi', 'amigurumi', 'Cute stuffed crochet toys and characters', 5),
  ('Bags & Pouches', 'bags-pouches', 'Purses, totes, and storage pouches', 6)
ON CONFLICT (name) DO NOTHING;

-- ============================================================================
-- GRANT PERMISSIONS
-- ============================================================================

-- Allow Supabase Auth to manage auth
GRANT USAGE ON SCHEMA public TO postgres, authenticated, service_role;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO postgres, service_role;

-- ============================================================================
-- COMMENTS FOR DOCUMENTATION
-- ============================================================================

COMMENT ON TABLE users IS 'User accounts for customers and admins';
COMMENT ON TABLE products IS 'Crochet product catalog';
COMMENT ON TABLE orders IS 'Customer orders';
COMMENT ON TABLE order_items IS 'Individual items in each order';
COMMENT ON TABLE delivery_tracking IS 'Delivery status and tracking info';
COMMENT ON TABLE reviews IS 'Customer reviews and ratings';
COMMENT ON TABLE customer_inquiries IS 'Customer support inquiries';
COMMENT ON TABLE cart_items IS 'Shopping cart items';
COMMENT ON TABLE wishlist_items IS 'Wishlist items';

COMMENT ON COLUMN orders.order_number IS 'Unique order identifier in format ORD-YYYY-XXXXX';
COMMENT ON COLUMN products.images IS 'JSON array with structure [{url, alt_text, is_primary, display_order}]';
COMMENT ON COLUMN orders.shipping_address IS 'JSON object: {street, city, postal_code, country, phone}';
COMMENT ON COLUMN delivery_tracking.updates IS 'JSON array of status updates: [{timestamp, status, location, note}]';

-- ============================================================================
-- BACKUP RECOMMENDATION
-- ============================================================================
-- 
-- Schedule daily backups using Supabase:
-- 1. Navigate to Supabase Dashboard
-- 2. Project Settings → Backups → Configure backups
-- 3. Enable Point-in-Time Recovery (PITR)
-- 4. Export backups to external storage weekly
--
-- ============================================================================

-- End of Schema
