-- CRavecarts Cross-Device Real-Time Sync Migration
-- This script safely converts shops.id from UUID to TEXT to support custom IDs like 'custom-1797142513028'
-- Run this in Supabase SQL Editor

-- ============================================
-- 1. DROP FOREIGN KEYS BLOCKING TYPE CONVERSION
-- ============================================

-- Drop foreign key from menu_items to shops
ALTER TABLE IF EXISTS menu_items
DROP CONSTRAINT IF EXISTS menu_items_shop_id_fkey;

-- Drop foreign key from orders to shops
ALTER TABLE IF EXISTS orders
DROP CONSTRAINT IF EXISTS orders_shop_id_fkey;

-- ============================================
-- 2. ALTER SHOPS.ID AND RELATED COLUMNS TO TEXT
-- ============================================

-- Alter shops.id from UUID to TEXT
ALTER TABLE IF EXISTS shops
ALTER COLUMN id TYPE TEXT USING id::TEXT;

-- Alter menu_items.shop_id from UUID to TEXT
ALTER TABLE IF EXISTS menu_items
ALTER COLUMN shop_id TYPE TEXT USING shop_id::TEXT;

-- Alter orders.shop_id from UUID to TEXT
ALTER TABLE IF EXISTS orders
ALTER COLUMN shop_id TYPE TEXT USING shop_id::TEXT;

-- ============================================
-- 3. ENSURE AREA COLUMN EXISTS
-- ============================================

-- Add area column if it doesn't exist (for location/area info)
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'shops' AND column_name = 'area'
    ) THEN
        ALTER TABLE shops ADD COLUMN area TEXT DEFAULT 'Japla (822116)';
    END IF;
END $$;

-- ============================================
-- 4. ENSURE OWNER_NAME HAS SAFE DEFAULT
-- ============================================

-- Update owner_name to have a safe default for existing rows
UPDATE shops SET owner_name = COALESCE(owner_name, '') WHERE owner_name IS NULL;

-- Set default for future inserts
ALTER TABLE shops ALTER COLUMN owner_name SET DEFAULT '';

-- ============================================
-- 5. DISABLE RLS ON SHOPS AND ORDER_MESSAGES
-- ============================================

ALTER TABLE IF EXISTS shops DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS order_messages DISABLE ROW LEVEL SECURITY;

-- ============================================
-- 6. GRANT ANON/AUTHENTICATED ACCESS
-- ============================================

GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON TABLE shops TO anon, authenticated;
GRANT ALL ON TABLE order_messages TO anon, authenticated;
GRANT ALL ON TABLE menu_items TO anon, authenticated;
GRANT ALL ON TABLE orders TO anon, authenticated;
GRANT ALL ON TABLE partner_requests TO anon, authenticated;
GRANT ALL ON TABLE admin_settings TO anon, authenticated;
GRANT ALL ON TABLE profiles TO anon, authenticated;
GRANT ALL ON TABLE saved_addresses TO anon, authenticated;
GRANT ALL ON TABLE push_subscriptions TO anon, authenticated;
GRANT ALL ON TABLE notifications_log TO anon, authenticated;
GRANT ALL ON TABLE pickup_drops TO anon, authenticated;
GRANT ALL ON TABLE home_services TO anon, authenticated;
GRANT ALL ON TABLE approval_tokens TO anon, authenticated;
GRANT ALL ON TABLE rider_locations TO anon, authenticated;

-- Grant sequence usage
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;

-- ============================================
-- 7. ENABLE SUPABASE REALTIME ON SHOPS AND ORDER_MESSAGES
-- ============================================

-- Enable realtime for shops table
ALTER PUBLICATION supabase_realtime ADD TABLE shops;

-- Enable realtime for order_messages table
ALTER PUBLICATION supabase_realtime ADD TABLE order_messages;

-- ============================================
-- 8. UPSERT 'demo 1' SHOP
-- ============================================

INSERT INTO shops (
    id,
    name,
    owner_name,
    category,
    landmark,
    phone,
    pin_code,
    is_open,
    order_mode,
    completed_orders_count,
    free_trial_limit,
    is_active,
    pin,
    area,
    thank_you_message
) VALUES (
    'demo-1',
    'Demo Shop 1',
    'Demo Owner',
    'Hotels & Food',
    'Japla, Hussainabad',
    '9876543210',
    '822116',
    true,
    'Menu',
    0,
    15,
    true,
    '1234',
    'Japla (822116)',
    'Thank you for ordering with us! Visit again.'
)
ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    owner_name = EXCLUDED.owner_name,
    category = EXCLUDED.category,
    landmark = EXCLUDED.landmark,
    phone = EXCLUDED.phone,
    is_open = EXCLUDED.is_open,
    order_mode = EXCLUDED.order_mode,
    is_active = EXCLUDED.is_active,
    area = EXCLUDED.area,
    thank_you_message = EXCLUDED.thank_you_message;

-- ============================================
-- 9. RECREATE FOREIGN KEYS (OPTIONAL - with TEXT type)
-- ============================================
-- Note: These are optional as the app works without enforced FKs at DB level
-- Uncomment if you want to maintain referential integrity

-- ALTER TABLE menu_items
-- ADD CONSTRAINT menu_items_shop_id_fkey
-- FOREIGN KEY (shop_id) REFERENCES shops(id) ON DELETE CASCADE;

-- ALTER TABLE orders
-- ADD CONSTRAINT orders_shop_id_fkey
-- FOREIGN KEY (shop_id) REFERENCES shops(id);

-- ============================================
-- VERIFICATION QUERIES
-- ============================================

-- Verify shops table structure
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns
WHERE table_name = 'shops'
ORDER BY ordinal_position;

-- Verify shops table has demo-1
SELECT id, name, category, area, is_open FROM shops WHERE id = 'demo-1';

-- Verify realtime is enabled
SELECT * FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND tablename IN ('shops', 'order_messages');

-- Verify RLS is disabled
SELECT tablename, rowsecurity FROM pg_tables WHERE tablename IN ('shops', 'order_messages');