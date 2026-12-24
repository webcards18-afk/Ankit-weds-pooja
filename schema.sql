-- ====================================================================
-- SUPABASE POSTGRESQL SCHEMA FOR WEDDING RSVP SYSTEM
-- Sree Madhav & Sai Manvitha Wedding
-- ====================================================================

-- 1. Create the rsvps table
CREATE TABLE IF NOT EXISTS public.rsvps (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  guest_name TEXT NOT NULL,
  response TEXT NOT NULL CHECK (response IN ('attending', 'declined')),
  accompanying_guests INTEGER NOT NULL DEFAULT 0,
  events TEXT[] NOT NULL DEFAULT '{}',
  contact_info TEXT,
  message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- Safe migration if table already exists
ALTER TABLE public.rsvps
  ADD COLUMN IF NOT EXISTS events TEXT[] NOT NULL DEFAULT '{}';

-- 2. Create index for fast name searches and submission date sorting
CREATE INDEX IF NOT EXISTS idx_rsvps_created_at ON public.rsvps (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_rsvps_guest_name ON public.rsvps (guest_name);
CREATE INDEX IF NOT EXISTS idx_rsvps_response ON public.rsvps (response);
CREATE INDEX IF NOT EXISTS idx_rsvps_events ON public.rsvps USING GIN (events);

-- 3. Grant schema & table privileges (required for Supabase PostgREST roles)
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON TABLE public.rsvps TO service_role;
GRANT ALL ON TABLE public.rsvps TO authenticated;
GRANT INSERT ON TABLE public.rsvps TO anon;

-- 4. Enable Row Level Security (RLS)
ALTER TABLE public.rsvps ENABLE ROW LEVEL SECURITY;

-- 4. RLS Policies
-- Allow anyone (guests submitting RSVP) to insert
CREATE POLICY "Allow public guests to insert RSVP"
ON public.rsvps FOR INSERT
TO public
WITH CHECK (true);

-- Allow service role or authenticated admin to read/manage all RSVPs
CREATE POLICY "Allow service role full access to RSVPs"
ON public.rsvps FOR ALL
TO service_role
USING (true)
WITH CHECK (true);

CREATE POLICY "Allow authenticated admin full access to RSVPs"
ON public.rsvps FOR ALL
TO authenticated
USING (true)
WITH CHECK (true);
