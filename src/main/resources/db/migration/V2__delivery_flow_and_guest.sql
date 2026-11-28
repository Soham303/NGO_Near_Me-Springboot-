-- Add guest role and delivery flow columns on pickups
ALTER TYPE user_role ADD VALUE IF NOT EXISTS 'guest';

ALTER TABLE pickups ADD COLUMN IF NOT EXISTS delivery_mode VARCHAR(50);
ALTER TABLE pickups ADD COLUMN IF NOT EXISTS volunteer_accepted BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE pickups ADD COLUMN IF NOT EXISTS bonus_points INT NOT NULL DEFAULT 0;
