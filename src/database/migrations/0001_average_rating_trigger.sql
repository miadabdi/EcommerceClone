-- Custom SQL migration for average rating trigger
-- This file should be run after the initial schema migration

-- Function to update product average rating
CREATE OR REPLACE FUNCTION update_product_average_rating()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'DELETE' THEN
        UPDATE products
        SET average_rating = COALESCE(
            (SELECT AVG(rating)::real FROM reviews WHERE product_id = OLD.product_id),
            0
        ),
        updated_at = NOW()
        WHERE id = OLD.product_id;
        RETURN OLD;
    ELSE
        UPDATE products
        SET average_rating = COALESCE(
            (SELECT AVG(rating)::real FROM reviews WHERE product_id = NEW.product_id),
            0
        ),
        updated_at = NOW()
        WHERE id = NEW.product_id;
        RETURN NEW;
    END IF;
END;
$$ LANGUAGE plpgsql;

-- Trigger to automatically update average rating on review changes
DROP TRIGGER IF EXISTS trigger_update_average_rating ON reviews;

CREATE TRIGGER trigger_update_average_rating
AFTER INSERT OR UPDATE OR DELETE ON reviews
FOR EACH ROW
EXECUTE FUNCTION update_product_average_rating();

-- Index for better performance on review queries
CREATE INDEX IF NOT EXISTS idx_reviews_product_id ON reviews(product_id);
CREATE INDEX IF NOT EXISTS idx_reviews_user_id ON reviews(user_id);

-- Index for cart queries
CREATE INDEX IF NOT EXISTS idx_carts_user_id ON carts(user_id);
CREATE INDEX IF NOT EXISTS idx_carts_session_id ON carts(session_id);
CREATE INDEX IF NOT EXISTS idx_cart_items_cart_id ON cart_items(cart_id);

-- Index for product queries
CREATE INDEX IF NOT EXISTS idx_product_images_product_id ON product_images(product_id);
CREATE INDEX IF NOT EXISTS idx_product_variants_product_id ON product_variants(product_id);
