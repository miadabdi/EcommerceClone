-- ============================================
-- Enable Row Level Security on all tables
-- ============================================

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE carts ENABLE ROW LEVEL SECURITY;
ALTER TABLE cart_items ENABLE ROW LEVEL SECURITY;

-- ============================================
-- PROFILES
-- ============================================

-- Anyone can view profiles (for displaying reviewer info, etc.)
CREATE POLICY "Profiles are viewable by everyone"
ON profiles FOR SELECT
USING (true);

-- Users can insert their own profile
CREATE POLICY "Users can insert their own profile"
ON profiles FOR INSERT
WITH CHECK (auth.uid() = id);

-- Users can update their own profile
CREATE POLICY "Users can update their own profile"
ON profiles FOR UPDATE
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

-- ============================================
-- PRODUCTS (public read, admin write)
-- ============================================

CREATE POLICY "Products are viewable by everyone"
ON products FOR SELECT
USING (true);

CREATE POLICY "Only admins can insert products"
ON products FOR INSERT
WITH CHECK ((auth.jwt() ->> 'role') = 'admin');

CREATE POLICY "Only admins can update products"
ON products FOR UPDATE
USING ((auth.jwt() ->> 'role') = 'admin')
WITH CHECK ((auth.jwt() ->> 'role') = 'admin');

CREATE POLICY "Only admins can delete products"
ON products FOR DELETE
USING ((auth.jwt() ->> 'role') = 'admin');

-- ============================================
-- PRODUCT_IMAGES (public read, admin write)
-- ============================================

CREATE POLICY "Product images are viewable by everyone"
ON product_images FOR SELECT
USING (true);

CREATE POLICY "Only admins can insert product images"
ON product_images FOR INSERT
WITH CHECK ((auth.jwt() ->> 'role') = 'admin');

CREATE POLICY "Only admins can update product images"
ON product_images FOR UPDATE
USING ((auth.jwt() ->> 'role') = 'admin')
WITH CHECK ((auth.jwt() ->> 'role') = 'admin');

CREATE POLICY "Only admins can delete product images"
ON product_images FOR DELETE
USING ((auth.jwt() ->> 'role') = 'admin');

-- ============================================
-- PRODUCT_VARIANTS (public read, admin write)
-- ============================================

CREATE POLICY "Product variants are viewable by everyone"
ON product_variants FOR SELECT
USING (true);

CREATE POLICY "Only admins can insert product variants"
ON product_variants FOR INSERT
WITH CHECK ((auth.jwt() ->> 'role') = 'admin');

CREATE POLICY "Only admins can update product variants"
ON product_variants FOR UPDATE
USING ((auth.jwt() ->> 'role') = 'admin')
WITH CHECK ((auth.jwt() ->> 'role') = 'admin');

CREATE POLICY "Only admins can delete product variants"
ON product_variants FOR DELETE
USING ((auth.jwt() ->> 'role') = 'admin');

-- ============================================
-- REVIEWS
-- ============================================

-- Anyone can view reviews
CREATE POLICY "Reviews are viewable by everyone"
ON reviews FOR SELECT
USING (true);

-- Authenticated users can insert reviews for themselves
CREATE POLICY "Authenticated users can insert their own reviews"
ON reviews FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Users can update their own reviews
CREATE POLICY "Users can update their own reviews"
ON reviews FOR UPDATE
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- Users can delete their own reviews
CREATE POLICY "Users can delete their own reviews"
ON reviews FOR DELETE
USING (auth.uid() = user_id);

-- ============================================
-- CARTS
-- ============================================

-- Users can view their own cart (or guest carts with null user_id for service role)
CREATE POLICY "Users can view their own cart"
ON carts FOR SELECT
USING (auth.uid() = user_id OR user_id IS NULL);

-- Users can create their own cart
CREATE POLICY "Users can create their own cart"
ON carts FOR INSERT
WITH CHECK (auth.uid() = user_id OR user_id IS NULL);

-- Users can update their own cart
CREATE POLICY "Users can update their own cart"
ON carts FOR UPDATE
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- Users can delete their own cart
CREATE POLICY "Users can delete their own cart"
ON carts FOR DELETE
USING (auth.uid() = user_id);

-- ============================================
-- CART_ITEMS
-- ============================================

-- Users can view items in their own cart
CREATE POLICY "Users can view their cart items"
ON cart_items FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM carts
    WHERE carts.id = cart_items.cart_id
    AND (carts.user_id = auth.uid() OR carts.user_id IS NULL)
  )
);

-- Users can add items to their own cart
CREATE POLICY "Users can add items to their cart"
ON cart_items FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM carts
    WHERE carts.id = cart_id
    AND (carts.user_id = auth.uid() OR carts.user_id IS NULL)
  )
);

-- Users can update items in their own cart
CREATE POLICY "Users can update their cart items"
ON cart_items FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM carts
    WHERE carts.id = cart_items.cart_id
    AND carts.user_id = auth.uid()
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM carts
    WHERE carts.id = cart_items.cart_id
    AND carts.user_id = auth.uid()
  )
);

-- Users can delete items from their own cart
CREATE POLICY "Users can delete their cart items"
ON cart_items FOR DELETE
USING (
  EXISTS (
    SELECT 1 FROM carts
    WHERE carts.id = cart_items.cart_id
    AND carts.user_id = auth.uid()
  )
);
