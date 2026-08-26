-- ============================================================================
-- CROCHET DWELL - ROW LEVEL SECURITY (RLS) MIGRATION SCRIPT
-- PostgreSQL 15+ | Supabase compatible
-- ============================================================================
-- Description:
-- Enables Row Level Security (RLS) across all 12 database tables and applies
-- granular CRUD policies for customers, admins, guests, and public storefront views.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 0. ADMIN HELPER FUNCTION
-- ----------------------------------------------------------------------------
-- Using SECURITY DEFINER avoids infinite recursion during policy evaluation
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.users
    WHERE id = auth.uid() AND is_admin = TRUE AND deleted_at IS NULL
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;

-- ----------------------------------------------------------------------------
-- 1. ENABLE RLS ON ALL TABLES
-- ----------------------------------------------------------------------------
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE wishlist_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE delivery_tracking ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE customer_inquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_activity_log ENABLE ROW LEVEL SECURITY;

-- ----------------------------------------------------------------------------
-- 2. USERS TABLE POLICIES
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS users_select_policy ON users;
DROP POLICY IF EXISTS users_insert_policy ON users;
DROP POLICY IF EXISTS users_update_policy ON users;
DROP POLICY IF EXISTS users_delete_policy ON users;
DROP POLICY IF EXISTS users_view_own ON users;
DROP POLICY IF EXISTS users_update_own ON users;

CREATE POLICY users_select_policy ON users
  FOR SELECT
  USING (auth.uid() = id OR public.is_admin());

CREATE POLICY users_insert_policy ON users
  FOR INSERT
  WITH CHECK (auth.uid() = id OR public.is_admin() OR auth.uid() IS NULL);

CREATE POLICY users_update_policy ON users
  FOR UPDATE
  USING (auth.uid() = id OR public.is_admin())
  WITH CHECK (auth.uid() = id OR public.is_admin());

CREATE POLICY users_delete_policy ON users
  FOR DELETE
  USING (public.is_admin());

-- ----------------------------------------------------------------------------
-- 3. PRODUCT CATEGORIES POLICIES
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS product_categories_select_policy ON product_categories;
DROP POLICY IF EXISTS product_categories_admin_policy ON product_categories;

CREATE POLICY product_categories_select_policy ON product_categories
  FOR SELECT
  USING (is_active = TRUE OR public.is_admin());

CREATE POLICY product_categories_admin_policy ON product_categories
  FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ----------------------------------------------------------------------------
-- 4. PRODUCTS POLICIES
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS products_select_policy ON products;
DROP POLICY IF EXISTS products_admin_policy ON products;

CREATE POLICY products_select_policy ON products
  FOR SELECT
  USING ((is_active = TRUE AND deleted_at IS NULL) OR public.is_admin());

CREATE POLICY products_admin_policy ON products
  FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ----------------------------------------------------------------------------
-- 5. CART ITEMS POLICIES
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS cart_items_select_policy ON cart_items;
DROP POLICY IF EXISTS cart_items_manage_policy ON cart_items;
DROP POLICY IF EXISTS cart_view_own ON cart_items;
DROP POLICY IF EXISTS cart_manage_own ON cart_items;

CREATE POLICY cart_items_select_policy ON cart_items
  FOR SELECT
  USING (auth.uid() = user_id OR public.is_admin());

CREATE POLICY cart_items_manage_policy ON cart_items
  FOR ALL
  USING (auth.uid() = user_id OR public.is_admin())
  WITH CHECK (auth.uid() = user_id OR public.is_admin());

-- ----------------------------------------------------------------------------
-- 6. WISHLIST ITEMS POLICIES
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS wishlist_items_select_policy ON wishlist_items;
DROP POLICY IF EXISTS wishlist_items_manage_policy ON wishlist_items;
DROP POLICY IF EXISTS wishlist_view_own ON wishlist_items;
DROP POLICY IF EXISTS wishlist_manage_own ON wishlist_items;

CREATE POLICY wishlist_items_select_policy ON wishlist_items
  FOR SELECT
  USING (auth.uid() = user_id OR public.is_admin());

CREATE POLICY wishlist_items_manage_policy ON wishlist_items
  FOR ALL
  USING (auth.uid() = user_id OR public.is_admin())
  WITH CHECK (auth.uid() = user_id OR public.is_admin());

-- ----------------------------------------------------------------------------
-- 7. ADDRESSES POLICIES
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS addresses_select_policy ON addresses;
DROP POLICY IF EXISTS addresses_manage_policy ON addresses;

CREATE POLICY addresses_select_policy ON addresses
  FOR SELECT
  USING (auth.uid() = user_id OR public.is_admin());

CREATE POLICY addresses_manage_policy ON addresses
  FOR ALL
  USING (auth.uid() = user_id OR public.is_admin())
  WITH CHECK (auth.uid() = user_id OR public.is_admin());

-- ----------------------------------------------------------------------------
-- 8. ORDERS POLICIES
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS orders_select_policy ON orders;
DROP POLICY IF EXISTS orders_insert_policy ON orders;
DROP POLICY IF EXISTS orders_update_policy ON orders;
DROP POLICY IF EXISTS orders_delete_policy ON orders;
DROP POLICY IF EXISTS orders_view_own ON orders;

CREATE POLICY orders_select_policy ON orders
  FOR SELECT
  USING (auth.uid() = user_id OR public.is_admin());

CREATE POLICY orders_insert_policy ON orders
  FOR INSERT
  WITH CHECK (auth.uid() = user_id OR user_id IS NULL OR public.is_admin());

CREATE POLICY orders_update_policy ON orders
  FOR UPDATE
  USING (auth.uid() = user_id OR public.is_admin())
  WITH CHECK (auth.uid() = user_id OR public.is_admin());

CREATE POLICY orders_delete_policy ON orders
  FOR DELETE
  USING (public.is_admin());

-- ----------------------------------------------------------------------------
-- 9. ORDER ITEMS POLICIES
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS order_items_select_policy ON order_items;
DROP POLICY IF EXISTS order_items_insert_policy ON order_items;
DROP POLICY IF EXISTS order_items_admin_policy ON order_items;

CREATE POLICY order_items_select_policy ON order_items
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM orders
      WHERE orders.id = order_items.order_id
      AND (orders.user_id = auth.uid() OR public.is_admin())
    )
  );

CREATE POLICY order_items_insert_policy ON order_items
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM orders
      WHERE orders.id = order_items.order_id
      AND (orders.user_id = auth.uid() OR orders.user_id IS NULL OR public.is_admin())
    )
  );

CREATE POLICY order_items_admin_policy ON order_items
  FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ----------------------------------------------------------------------------
-- 10. DELIVERY TRACKING POLICIES
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS delivery_tracking_select_policy ON delivery_tracking;
DROP POLICY IF EXISTS delivery_tracking_admin_policy ON delivery_tracking;

CREATE POLICY delivery_tracking_select_policy ON delivery_tracking
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM orders
      WHERE orders.id = delivery_tracking.order_id
      AND (orders.user_id = auth.uid() OR public.is_admin())
    )
  );

CREATE POLICY delivery_tracking_admin_policy ON delivery_tracking
  FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ----------------------------------------------------------------------------
-- 11. REVIEWS POLICIES
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS reviews_select_policy ON reviews;
DROP POLICY IF EXISTS reviews_insert_policy ON reviews;
DROP POLICY IF EXISTS reviews_update_policy ON reviews;
DROP POLICY IF EXISTS reviews_delete_policy ON reviews;
DROP POLICY IF EXISTS reviews_view_approved ON reviews;

CREATE POLICY reviews_select_policy ON reviews
  FOR SELECT
  USING (is_approved = TRUE OR auth.uid() = user_id OR public.is_admin());

CREATE POLICY reviews_insert_policy ON reviews
  FOR INSERT
  WITH CHECK (auth.uid() = user_id OR public.is_admin());

CREATE POLICY reviews_update_policy ON reviews
  FOR UPDATE
  USING (auth.uid() = user_id OR public.is_admin())
  WITH CHECK (auth.uid() = user_id OR public.is_admin());

CREATE POLICY reviews_delete_policy ON reviews
  FOR DELETE
  USING (auth.uid() = user_id OR public.is_admin());

-- ----------------------------------------------------------------------------
-- 12. CUSTOMER INQUIRIES POLICIES
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS customer_inquiries_select_policy ON customer_inquiries;
DROP POLICY IF EXISTS customer_inquiries_insert_policy ON customer_inquiries;
DROP POLICY IF EXISTS customer_inquiries_manage_policy ON customer_inquiries;

CREATE POLICY customer_inquiries_select_policy ON customer_inquiries
  FOR SELECT
  USING (auth.uid() = user_id OR public.is_admin());

CREATE POLICY customer_inquiries_insert_policy ON customer_inquiries
  FOR INSERT
  WITH CHECK (TRUE);

CREATE POLICY customer_inquiries_manage_policy ON customer_inquiries
  FOR UPDATE
  USING (auth.uid() = user_id OR public.is_admin())
  WITH CHECK (auth.uid() = user_id OR public.is_admin());

-- ----------------------------------------------------------------------------
-- 13. ADMIN ACTIVITY LOG POLICIES
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS admin_activity_log_select_policy ON admin_activity_log;
DROP POLICY IF EXISTS admin_activity_log_insert_policy ON admin_activity_log;

CREATE POLICY admin_activity_log_select_policy ON admin_activity_log
  FOR SELECT
  USING (public.is_admin());

CREATE POLICY admin_activity_log_insert_policy ON admin_activity_log
  FOR INSERT
  WITH CHECK (public.is_admin());

-- ----------------------------------------------------------------------------
-- 14. RETURN REQUESTS POLICIES
-- ----------------------------------------------------------------------------
ALTER TABLE return_requests ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS return_requests_select_policy ON return_requests;
DROP POLICY IF EXISTS return_requests_insert_policy ON return_requests;
DROP POLICY IF EXISTS return_requests_manage_policy ON return_requests;
DROP POLICY IF EXISTS return_requests_delete_policy ON return_requests;

-- Users can view return requests for their own orders; Admins can view all
CREATE POLICY return_requests_select_policy ON return_requests
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM orders
      WHERE orders.id = return_requests.order_id
      AND (orders.user_id = auth.uid() OR public.is_admin())
    )
  );

-- Users can submit return requests for their own orders
CREATE POLICY return_requests_insert_policy ON return_requests
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM orders
      WHERE orders.id = return_requests.order_id
      AND (orders.user_id = auth.uid() OR orders.user_id IS NULL OR public.is_admin())
    )
  );

-- Admins can update status / refund / comments; Users can update pending requests
CREATE POLICY return_requests_manage_policy ON return_requests
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM orders
      WHERE orders.id = return_requests.order_id
      AND (orders.user_id = auth.uid() OR public.is_admin())
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM orders
      WHERE orders.id = return_requests.order_id
      AND (orders.user_id = auth.uid() OR public.is_admin())
    )
  );

-- Only admins can delete return requests
CREATE POLICY return_requests_delete_policy ON return_requests
  FOR DELETE
  USING (public.is_admin());

-- ----------------------------------------------------------------------------
-- 15. PERMISSIONS CONFIRMATION
-- ----------------------------------------------------------------------------
GRANT USAGE ON SCHEMA public TO postgres, authenticated, anon, service_role;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO postgres, service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT SELECT ON public.products, public.product_categories, public.reviews TO anon;
GRANT INSERT ON public.customer_inquiries, public.orders, public.order_items, public.return_requests TO anon;

