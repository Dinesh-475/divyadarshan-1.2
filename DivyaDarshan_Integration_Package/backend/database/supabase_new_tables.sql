-- ===================================================
-- DivyaDarshan — New Tables SQL (run in Supabase SQL Editor)
-- ===================================================

-- 1. Admin Users (Super Admin + Temple Admins)
CREATE TABLE IF NOT EXISTS public.admin_users (
  id text PRIMARY KEY,
  email text UNIQUE NOT NULL,
  password_hash text NOT NULL,
  role text NOT NULL DEFAULT 'temple_admin', -- 'super_admin' | 'temple_admin'
  temple_key text,
  name text,
  phone text,
  status text DEFAULT 'active', -- 'active' | 'pending' | 'suspended'
  created_at timestamptz DEFAULT now()
);
ALTER TABLE public.admin_users DISABLE ROW LEVEL SECURITY;

-- 2. Temple Registration Applications
CREATE TABLE IF NOT EXISTS public.temple_applications (
  id text PRIMARY KEY,
  temple_name text NOT NULL,
  deity text,
  state text,
  city text,
  address text,
  lat float,
  lon float,
  daily_capacity integer DEFAULT 500,
  darshan_types text,
  admin_name text NOT NULL,
  admin_email text NOT NULL,
  admin_phone text,
  description text,
  documents_note text,
  status text DEFAULT 'pending', -- 'pending' | 'approved' | 'rejected'
  rejection_reason text,
  reviewed_by text,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE public.temple_applications DISABLE ROW LEVEL SECURITY;

-- 3. Registered Temples (dynamic, replaces hardcoded TEMPLE_COORDS)
CREATE TABLE IF NOT EXISTS public.temples (
  key text PRIMARY KEY,
  name text NOT NULL,
  deity text,
  state text,
  city text,
  address text,
  lat float,
  lon float,
  daily_capacity integer DEFAULT 500,
  darshan_types text,
  image_url text,
  active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE public.temples DISABLE ROW LEVEL SECURITY;

-- 4. Public Users (for user registration)
CREATE TABLE IF NOT EXISTS public.app_users (
  id text PRIMARY KEY,
  name text NOT NULL,
  email text UNIQUE NOT NULL,
  phone text,
  password_hash text NOT NULL,
  role text DEFAULT 'user',
  created_at timestamptz DEFAULT now()
);
ALTER TABLE public.app_users DISABLE ROW LEVEL SECURITY;

-- ===================================================
-- Seed: Default Temples (mirrors TEMPLE_COORDS)
-- ===================================================
INSERT INTO public.temples (key, name, deity, state, city, lat, lon, daily_capacity) VALUES
  ('tirupati', 'Tirupati Venkateswara Swamy', 'Lord Venkateswara', 'Andhra Pradesh', 'Tirupati', 13.6833, 79.3472, 1000),
  ('manjunatha', 'Dharmasthala Manjunatha', 'Lord Manjunatha', 'Karnataka', 'Dharmasthala', 12.96, 75.38, 500),
  ('krishna', 'Udupi Sri Krishna', 'Lord Krishna', 'Karnataka', 'Udupi', 13.3409, 74.7421, 300),
  ('kukke', 'Kukke Subramanya', 'Lord Subramanya', 'Karnataka', 'Subramanya', 12.8277, 75.6399, 400),
  ('kedarnath', 'Kedarnath Temple', 'Lord Shiva', 'Uttarakhand', 'Kedarnath', 30.7346, 79.0669, 200),
  ('kashi_vishwanath', 'Kashi Vishwanath', 'Lord Shiva', 'Uttar Pradesh', 'Varanasi', 25.3109, 83.0107, 800),
  ('meenakshi', 'Meenakshi Amman Temple', 'Goddess Meenakshi', 'Tamil Nadu', 'Madurai', 9.9195, 78.1193, 700),
  ('jagannath', 'Jagannath Temple Puri', 'Lord Jagannath', 'Odisha', 'Puri', 19.8054, 85.8216, 600),
  ('somnath', 'Somnath Temple', 'Lord Shiva', 'Gujarat', 'Somnath', 20.888, 70.4014, 500),
  ('golden', 'Vellore Golden Temple', 'Goddess Lakshmi', 'Tamil Nadu', 'Vellore', 12.8708, 79.0891, 400)
ON CONFLICT (key) DO NOTHING;

-- ===================================================
-- Seed: Default Super Admin
-- Password: DivyaSuper@2025 (SHA-256 hash)
-- ===================================================
INSERT INTO public.admin_users (id, email, password_hash, role, name, status) VALUES
  ('sa-001', 'superadmin@divyadarshan.com', 'e2bfe2e8a5e7a01a1fb4d0d5e0d3a00c9a7e2b3e8d5c4f1a9b8e7d6c5f4e3d2c', 'super_admin', 'Super Admin', 'active')
ON CONFLICT (email) DO NOTHING;
