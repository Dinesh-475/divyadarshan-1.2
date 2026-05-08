-- DivyaDarshan v2 Database Migrations
-- Run these in Supabase SQL Editor

ALTER TABLE public.bookings ADD COLUMN IF NOT EXISTS ticket_id text;
ALTER TABLE public.bookings ADD COLUMN IF NOT EXISTS checked_in boolean DEFAULT false;
ALTER TABLE public.bookings ADD COLUMN IF NOT EXISTS checked_in_at timestamptz;
ALTER TABLE public.bookings ADD COLUMN IF NOT EXISTS checked_in_by text;
ALTER TABLE public.admin_users ADD COLUMN IF NOT EXISTS permissions jsonb DEFAULT '{}';

CREATE TABLE IF NOT EXISTS public.pilgrimage_stamps (
  id text PRIMARY KEY,
  user_id text NOT NULL,
  temple_key text NOT NULL,
  visit_date date,
  ticket_id text,
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id, temple_key, visit_date)
);
ALTER TABLE public.pilgrimage_stamps DISABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS public.payment_intents (
  id text PRIMARY KEY,
  temple_key text,
  qty integer,
  amount numeric,
  ticket_type text,
  pilgrim_phone text,
  status text DEFAULT 'pending',
  collected_by text,
  transaction_ref text,
  booking_id text,
  upiString text,
  created_at timestamptz DEFAULT now(),
  expires_at timestamptz DEFAULT (now() + interval '15 minutes')
);
ALTER TABLE public.payment_intents DISABLE ROW LEVEL SECURITY;

ALTER TABLE public.temple_applications
  ADD COLUMN IF NOT EXISTS religion text DEFAULT 'hindu',
  ADD COLUMN IF NOT EXISTS denomination text,
  ADD COLUMN IF NOT EXISTS year_established integer,
  ADD COLUMN IF NOT EXISTS is_heritage boolean DEFAULT false,
  ADD COLUMN IF NOT EXISTS entry_fee_general numeric DEFAULT 0,
  ADD COLUMN IF NOT EXISTS entry_fee_vip numeric DEFAULT 0,
  ADD COLUMN IF NOT EXISTS has_parking boolean DEFAULT false,
  ADD COLUMN IF NOT EXISTS parking_capacity integer DEFAULT 0,
  ADD COLUMN IF NOT EXISTS dress_code text,
  ADD COLUMN IF NOT EXISTS photography_allowed text DEFAULT 'yes',
  ADD COLUMN IF NOT EXISTS has_prasad boolean DEFAULT false,
  ADD COLUMN IF NOT EXISTS has_accommodation boolean DEFAULT false,
  ADD COLUMN IF NOT EXISTS is_wheelchair_accessible text DEFAULT 'partial',
  ADD COLUMN IF NOT EXISTS primary_color text DEFAULT '#bf360d',
  ADD COLUMN IF NOT EXISTS secondary_color text DEFAULT '#FFD700',
  ADD COLUMN IF NOT EXISTS tagline text,
  ADD COLUMN IF NOT EXISTS logo_url text,
  ADD COLUMN IF NOT EXISTS banner_url text,
  ADD COLUMN IF NOT EXISTS open_time text,
  ADD COLUMN IF NOT EXISTS close_time text;

-- Back-fill ticket_id for existing bookings
UPDATE public.bookings SET ticket_id = 'TK-' || id WHERE ticket_id IS NULL;
