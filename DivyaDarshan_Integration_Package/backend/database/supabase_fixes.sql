-- DivyaDarshan core tables
CREATE TABLE IF NOT EXISTS public.temple_app_data (
  slug text PRIMARY KEY,
  booking jsonb,
  parking jsonb,
  planner jsonb,
  created_at timestamptz DEFAULT now()
);

INSERT INTO public.temple_app_data (slug, booking, parking, planner)
VALUES
  ('tirupati', '{"types":["General","VIP","Seva"]}', '{"zones":["A1","A2","B1"]}', '{"nearby":["Chandragiri","Kalahasti"]}'),
  ('manjunatha', '{"types":["Darshan","Special"]}', '{"zones":["Main","West"]}', '{"nearby":["Southadka","Kuduma"]}'),
  ('krishna', '{"types":["Darshan","Pooja"]}', '{"zones":["Car Street"]}', '{"nearby":["Malpe","Pajaka"]}'),
  ('kukke', '{"types":["Darshan","Ashlesha"]}', '{"zones":["Main Gate"]}', '{"nearby":["Dharmasthala"]}'),
  ('kedarnath', '{"types":["Darshan"]}', '{"zones":["Gaurikund"]}', '{"nearby":["Badrinath"]}'),
  ('kashi_vishwanath', '{"types":["Darshan","Ganga Aarti"]}', '{"zones":["Godowlia"]}', '{"nearby":["Sarnath"]}'),
  ('meenakshi', '{"types":["Darshan"]}', '{"zones":["North Gate"]}', '{"nearby":["Thirupparamkunram"]}'),
  ('jagannath', '{"types":["Darshan"]}', '{"zones":["Puri Port"]}', '{"nearby":["Konark"]}'),
  ('somnath', '{"types":["Darshan"]}', '{"zones":["Sea Front"]}', '{"nearby":["Dwarka"]}')
ON CONFLICT (slug) DO UPDATE SET 
  booking = EXCLUDED.booking,
  parking = EXCLUDED.parking,
  planner = EXCLUDED.planner;

CREATE TABLE IF NOT EXISTS public.temple_pages (
  slug text PRIMARY KEY,
  source_url text,
  title text,
  content_html text,
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.donations (
  id text PRIMARY KEY,
  temple_key text NOT NULL,
  temple_name text NOT NULL,
  amount integer NOT NULL,
  donor_name text,
  donor_phone text,
  message text,
  status text DEFAULT 'Received',
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.festivals (
  id serial PRIMARY KEY,
  name text NOT NULL,
  date date NOT NULL,
  temples text[],
  crowd text DEFAULT 'high',
  color text DEFAULT 'orange',
  created_at timestamptz DEFAULT now()
);

-- Existing tables
CREATE TABLE IF NOT EXISTS public.crowd_data (
  temple_key text PRIMARY KEY,
  temple_name text NOT NULL,
  crowd_level text DEFAULT 'Medium',
  wait_minutes integer DEFAULT 30,
  entry_per_hour integer DEFAULT 85,
  last_updated timestamptz DEFAULT now()
);

INSERT INTO public.crowd_data (temple_key, temple_name, crowd_level, wait_minutes, entry_per_hour)
VALUES
  ('tirupati','Sri Venkateswara Swamy','Medium',45,85),
  ('manjunatha','Dharmasthala Manjunatha','High',120,40),
  ('krishna','Udupi Sri Krishna','Low',10,140),
  ('kukke','Kukke Subramanya','Medium',30,95),
  ('kedarnath','Kedarnath Temple','Low',15,130),
  ('kashi_vishwanath','Kashi Vishwanath','High',90,50),
  ('meenakshi','Meenakshi Amman','Medium',40,80),
  ('jagannath','Jagannath Puri','Low',20,120),
  ('somnath','Somnath Temple','Low',10,150)
ON CONFLICT (temple_key) DO UPDATE SET 
  crowd_level = EXCLUDED.crowd_level,
  wait_minutes = EXCLUDED.wait_minutes;

ALTER TABLE public.temple_app_data DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.temple_pages DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.donations DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.festivals DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.crowd_data DISABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS public.emergency_alerts (
  id text PRIMARY KEY,
  temple_key text,
  emergency_type text NOT NULL,
  latitude numeric,
  longitude numeric,
  location_text text,
  phone text,
  status text DEFAULT 'Dispatched',
  created_at timestamptz DEFAULT now()
);
ALTER TABLE public.emergency_alerts DISABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS public.bookings (
  id text PRIMARY KEY,
  temple_key text NOT NULL,
  temple_name text NOT NULL,
  visit_date text,
  slot text,
  qty int4 NOT NULL,
  phone text,
  ticket_type text,
  source text,
  status text,
  payment_id text,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE public.bookings DISABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS public.parking_reservations (
  id text PRIMARY KEY,
  temple_key text NOT NULL,
  zone_name text NOT NULL,
  vehicle_type text DEFAULT 'car',
  phone text,
  booking_id text,
  reserved_at timestamptz DEFAULT now(),
  status text DEFAULT 'Active'
);
ALTER TABLE public.parking_reservations DISABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS public.feedback (
  id serial PRIMARY KEY,
  temple_key text,
  rating integer NOT NULL CHECK (rating BETWEEN 1 AND 5),
  name text,
  thoughts text,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE public.feedback DISABLE ROW LEVEL SECURITY;
