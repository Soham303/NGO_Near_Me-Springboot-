-- V3: Add balanced demo listings and completed pickups for existing hotels and NGOs

-- 1. The Grand Palace Hotel (aaaaaaaa-aaaa-4aaa-aaaa-111111111111): 1 open + 2 completed
INSERT INTO listings (id, hotel_id, title, description, diet, portions_listed, cooked_at, pickup_by, packaging_notes, safety_confirmed, status, created_at)
SELECT '11111111-aaaa-4aaa-aaaa-000000000001'::uuid, 'aaaaaaaa-aaaa-4aaa-aaaa-111111111111'::uuid,
       'Royal Paneer Makhani & Jeera Rice Tray',
       'Freshly prepared banquet vegetarian spread packed in insulated stainless trays.',
       'veg', 40, NOW() - INTERVAL '1 hour', NOW() + INTERVAL '4 hours',
       'Loading Bay 2, ask for Chef Rajesh.', TRUE, 'posted', NOW() - INTERVAL '1 hour'
WHERE EXISTS (SELECT 1 FROM hotels WHERE id = 'aaaaaaaa-aaaa-4aaa-aaaa-111111111111')
ON CONFLICT (id) DO NOTHING;

INSERT INTO listings (id, hotel_id, title, description, diet, portions_listed, cooked_at, pickup_by, packaging_notes, safety_confirmed, status, created_at)
SELECT '11111111-aaaa-4aaa-aaaa-000000000002'::uuid, 'aaaaaaaa-aaaa-4aaa-aaaa-111111111111'::uuid,
       'Corporate Lunch Biryani & Raita Boxes',
       'Sealed individual foil meal boxes from afternoon conference.',
       'mixed', 55, NOW() - INTERVAL '2 days', NOW() - INTERVAL '1 day 20 hours',
       'Main kitchen service gate.', TRUE, 'completed', NOW() - INTERVAL '2 days'
WHERE EXISTS (SELECT 1 FROM hotels WHERE id = 'aaaaaaaa-aaaa-4aaa-aaaa-111111111111')
ON CONFLICT (id) DO NOTHING;

INSERT INTO listings (id, hotel_id, title, description, diet, portions_listed, cooked_at, pickup_by, packaging_notes, safety_confirmed, status, created_at)
SELECT '11111111-aaaa-4aaa-aaaa-000000000003'::uuid, 'aaaaaaaa-aaaa-4aaa-aaaa-111111111111'::uuid,
       'Evening Dal Tadka, Roti & Gulab Jamun',
       'Warm dinner surplus from hotel dining hall.',
       'veg', 30, NOW() - INTERVAL '3 days', NOW() - INTERVAL '2 days 20 hours',
       'Reception desk pickup.', TRUE, 'completed', NOW() - INTERVAL '3 days'
WHERE EXISTS (SELECT 1 FROM hotels WHERE id = 'aaaaaaaa-aaaa-4aaa-aaaa-111111111111')
ON CONFLICT (id) DO NOTHING;

-- 2. Guest Community Donor (aaaaaaaa-aaaa-4aaa-aaaa-555555555555): 1 open + 1 completed
INSERT INTO listings (id, hotel_id, title, description, diet, portions_listed, cooked_at, pickup_by, packaging_notes, safety_confirmed, status, created_at)
SELECT '55555555-aaaa-4aaa-aaaa-000000000001'::uuid, 'aaaaaaaa-aaaa-4aaa-aaaa-555555555555'::uuid,
       'Family Celebration Pulao & Dal Fry',
       'Home-cooked hygienic surplus from family function, packed in clean containers.',
       'veg', 25, NOW() - INTERVAL '45 minutes', NOW() + INTERVAL '3 hours',
       'Ground floor gate, Koregaon Park.', TRUE, 'posted', NOW() - INTERVAL '45 minutes'
WHERE EXISTS (SELECT 1 FROM hotels WHERE id = 'aaaaaaaa-aaaa-4aaa-aaaa-555555555555')
ON CONFLICT (id) DO NOTHING;

INSERT INTO listings (id, hotel_id, title, description, diet, portions_listed, cooked_at, pickup_by, packaging_notes, safety_confirmed, status, created_at)
SELECT '55555555-aaaa-4aaa-aaaa-000000000002'::uuid, 'aaaaaaaa-aaaa-4aaa-aaaa-555555555555'::uuid,
       'Community Brunch Chole Bhature Packs',
       'Freshly packed brunch boxes ready for distribution.',
       'veg', 30, NOW() - INTERVAL '2 days', NOW() - INTERVAL '1 day 21 hours',
       'Community hall entrance.', TRUE, 'completed', NOW() - INTERVAL '2 days'
WHERE EXISTS (SELECT 1 FROM hotels WHERE id = 'aaaaaaaa-aaaa-4aaa-aaaa-555555555555')
ON CONFLICT (id) DO NOTHING;

-- 3. hotel (32478892-20ee-4940-8629-697f1c399a8d): 1 open + 1 completed
INSERT INTO listings (id, hotel_id, title, description, diet, portions_listed, cooked_at, pickup_by, packaging_notes, safety_confirmed, status, created_at)
SELECT '32478892-aaaa-4aaa-aaaa-000000000001'::uuid, '32478892-20ee-4940-8629-697f1c399a8d'::uuid,
       'Thali Surplus: Sabzi, Bhakri & Dal',
       'Freshly cooked Maharashtrian thali portions in sealed food containers.',
       'veg', 32, NOW() - INTERVAL '30 minutes', NOW() + INTERVAL '3 hours 30 minutes',
       'Back service counter.', TRUE, 'posted', NOW() - INTERVAL '30 minutes'
WHERE EXISTS (SELECT 1 FROM hotels WHERE id = '32478892-20ee-4940-8629-697f1c399a8d')
ON CONFLICT (id) DO NOTHING;

INSERT INTO listings (id, hotel_id, title, description, diet, portions_listed, cooked_at, pickup_by, packaging_notes, safety_confirmed, status, created_at)
SELECT '32478892-aaaa-4aaa-aaaa-000000000002'::uuid, '32478892-20ee-4940-8629-697f1c399a8d'::uuid,
       'Afternoon Khichdi & Kadhi Surplus',
       'Nutritious hot khichdi and kadhi packed for shelter delivery.',
       'veg', 40, NOW() - INTERVAL '1 day 12 hours', NOW() - INTERVAL '1 day 8 hours',
       'Front desk pickup.', TRUE, 'completed', NOW() - INTERVAL '1 day 12 hours'
WHERE EXISTS (SELECT 1 FROM hotels WHERE id = '32478892-20ee-4940-8629-697f1c399a8d')
ON CONFLICT (id) DO NOTHING;

-- 4. dfsf (a8f46547-86af-407a-99bf-f0b1db64a765): 1 open listing
INSERT INTO listings (id, hotel_id, title, description, diet, portions_listed, cooked_at, pickup_by, packaging_notes, safety_confirmed, status, created_at)
SELECT 'a8f46547-aaaa-4aaa-aaaa-000000000001'::uuid, 'a8f46547-86af-407a-99bf-f0b1db64a765'::uuid,
       'Fresh Veg Pulao & Boondi Raita',
       'Balanced evening batch ready for immediate NGO pickup.',
       'veg', 28, NOW() - INTERVAL '25 minutes', NOW() + INTERVAL '4 hours',
       'Kitchen counter 1.', TRUE, 'posted', NOW() - INTERVAL '25 minutes'
WHERE EXISTS (SELECT 1 FROM hotels WHERE id = 'a8f46547-86af-407a-99bf-f0b1db64a765')
ON CONFLICT (id) DO NOTHING;

-- 5. Balanced Completed Pickups across existing NGOs
INSERT INTO pickups (id, listing_id, ngo_id, status, claimed_at, started_at, collected_at, completed_at, collected_in_geofence, portions_received, left_behind_portions, voided, delivery_mode, bonus_points, created_at)
SELECT '11111111-bbbb-4bbb-bbbb-000000000002'::uuid,
       '11111111-aaaa-4aaa-aaaa-000000000002'::uuid,
       'acdb88aa-2ad4-445c-ba89-83a2cfdb242f'::uuid,
       'completed', NOW() - INTERVAL '2 days', NOW() - INTERVAL '1 day 23 hours', NOW() - INTERVAL '1 day 22 hours', NOW() - INTERVAL '1 day 21 hours',
       TRUE, 55, 0, FALSE, 'self_delivery', 25, NOW() - INTERVAL '2 days'
WHERE EXISTS (SELECT 1 FROM listings WHERE id = '11111111-aaaa-4aaa-aaaa-000000000002')
  AND EXISTS (SELECT 1 FROM ngos WHERE id = 'acdb88aa-2ad4-445c-ba89-83a2cfdb242f')
ON CONFLICT (id) DO NOTHING;

INSERT INTO pickups (id, listing_id, ngo_id, status, claimed_at, started_at, collected_at, completed_at, collected_in_geofence, portions_received, left_behind_portions, voided, delivery_mode, bonus_points, created_at)
SELECT '11111111-bbbb-4bbb-bbbb-000000000003'::uuid,
       '11111111-aaaa-4aaa-aaaa-000000000003'::uuid,
       'd1c51a50-c2cf-4163-836e-5290fc30826d'::uuid,
       'completed', NOW() - INTERVAL '3 days', NOW() - INTERVAL '2 days 23 hours', NOW() - INTERVAL '2 days 22 hours', NOW() - INTERVAL '2 days 21 hours',
       TRUE, 30, 0, FALSE, 'volunteer', 0, NOW() - INTERVAL '3 days'
WHERE EXISTS (SELECT 1 FROM listings WHERE id = '11111111-aaaa-4aaa-aaaa-000000000003')
  AND EXISTS (SELECT 1 FROM ngos WHERE id = 'd1c51a50-c2cf-4163-836e-5290fc30826d')
ON CONFLICT (id) DO NOTHING;

INSERT INTO pickups (id, listing_id, ngo_id, status, claimed_at, started_at, collected_at, completed_at, collected_in_geofence, portions_received, left_behind_portions, voided, delivery_mode, bonus_points, created_at)
SELECT '55555555-bbbb-4bbb-bbbb-000000000002'::uuid,
       '55555555-aaaa-4aaa-aaaa-000000000002'::uuid,
       'acdb88aa-2ad4-445c-ba89-83a2cfdb242f'::uuid,
       'completed', NOW() - INTERVAL '2 days', NOW() - INTERVAL '1 day 23 hours', NOW() - INTERVAL '1 day 22 hours', NOW() - INTERVAL '1 day 21 hours',
       TRUE, 30, 0, FALSE, 'self_delivery', 25, NOW() - INTERVAL '2 days'
WHERE EXISTS (SELECT 1 FROM listings WHERE id = '55555555-aaaa-4aaa-aaaa-000000000002')
  AND EXISTS (SELECT 1 FROM ngos WHERE id = 'acdb88aa-2ad4-445c-ba89-83a2cfdb242f')
ON CONFLICT (id) DO NOTHING;

INSERT INTO pickups (id, listing_id, ngo_id, status, claimed_at, started_at, collected_at, completed_at, collected_in_geofence, portions_received, left_behind_portions, voided, delivery_mode, bonus_points, created_at)
SELECT '32478892-bbbb-4bbb-bbbb-000000000002'::uuid,
       '32478892-aaaa-4aaa-aaaa-000000000002'::uuid,
       'd1c51a50-c2cf-4163-836e-5290fc30826d'::uuid,
       'completed', NOW() - INTERVAL '1 day 12 hours', NOW() - INTERVAL '1 day 11 hours', NOW() - INTERVAL '1 day 10 hours', NOW() - INTERVAL '1 day 9 hours',
       TRUE, 40, 0, FALSE, 'volunteer', 0, NOW() - INTERVAL '1 day 12 hours'
WHERE EXISTS (SELECT 1 FROM listings WHERE id = '32478892-aaaa-4aaa-aaaa-000000000002')
  AND EXISTS (SELECT 1 FROM ngos WHERE id = 'd1c51a50-c2cf-4163-836e-5290fc30826d')
ON CONFLICT (id) DO NOTHING;
