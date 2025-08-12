/*
  # MatchFeast Database Schema

  1. New Tables
    - `profiles`
      - `id` (uuid, references auth.users)
      - `username` (text, unique)
      - `full_name` (text)
      - `group_id` (text)
      - `is_admin` (boolean)
      - `created_at` (timestamp)
    
    - `events`
      - `id` (uuid, primary key)
      - `name` (text)
      - `total_slots` (integer)
      - `picking_enabled` (boolean)
      - `matching_enabled` (boolean)
      - `created_by` (uuid, references profiles)
      - `created_at` (timestamp)
    
    - `number_picks`
      - `id` (uuid, primary key)
      - `event_id` (uuid, references events)
      - `user_id` (uuid, references profiles)
      - `number` (integer)
      - `created_at` (timestamp)
    
    - `matches`
      - `id` (uuid, primary key)
      - `event_id` (uuid, references events)
      - `giver_id` (uuid, references profiles)
      - `receiver_number` (integer)
      - `gift_item` (text)
      - `food_item` (text)
      - `created_at` (timestamp)
    
    - `gift_items`
      - `id` (uuid, primary key)
      - `event_id` (uuid, references events)
      - `name` (text)
      - `created_at` (timestamp)
    
    - `food_items`
      - `id` (uuid, primary key)
      - `event_id` (uuid, references events)
      - `name` (text)
      - `created_at` (timestamp)

  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated users
    - Admin-only policies for event management
</sql>

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username text UNIQUE NOT NULL,
  full_name text NOT NULL,
  group_id text NOT NULL,
  is_admin boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- Create events table
CREATE TABLE IF NOT EXISTS events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL DEFAULT 'Love Feast',
  total_slots integer NOT NULL DEFAULT 50,
  picking_enabled boolean DEFAULT false,
  matching_enabled boolean DEFAULT false,
  created_by uuid REFERENCES profiles(id),
  created_at timestamptz DEFAULT now()
);

-- Create number_picks table
CREATE TABLE IF NOT EXISTS number_picks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid REFERENCES events(id) ON DELETE CASCADE,
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  number integer NOT NULL,
  created_at timestamptz DEFAULT now(),
  UNIQUE(event_id, number),
  UNIQUE(event_id, user_id)
);

-- Create matches table
CREATE TABLE IF NOT EXISTS matches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid REFERENCES events(id) ON DELETE CASCADE,
  giver_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  receiver_number integer NOT NULL,
  gift_item text NOT NULL,
  food_item text NOT NULL,
  created_at timestamptz DEFAULT now(),
  UNIQUE(event_id, giver_id)
);

-- Create gift_items table
CREATE TABLE IF NOT EXISTS gift_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid REFERENCES events(id) ON DELETE CASCADE,
  name text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Create food_items table
CREATE TABLE IF NOT EXISTS food_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid REFERENCES events(id) ON DELETE CASCADE,
  name text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE events ENABLE ROW LEVEL SECURITY;
ALTER TABLE number_picks ENABLE ROW LEVEL SECURITY;
ALTER TABLE matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE gift_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE food_items ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can read all profiles"
  ON profiles FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- Events policies
CREATE POLICY "Users can read events"
  ON events FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins can manage events"
  ON events FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.is_admin = true
    )
  );

-- Number picks policies
CREATE POLICY "Users can read all picks"
  ON number_picks FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can insert own pick"
  ON number_picks FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own pick"
  ON number_picks FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can delete picks"
  ON number_picks FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.is_admin = true
    )
  );

-- Matches policies
CREATE POLICY "Users can read all matches"
  ON matches FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins can manage matches"
  ON matches FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.is_admin = true
    )
  );

-- Gift items policies
CREATE POLICY "Users can read gift items"
  ON gift_items FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins can manage gift items"
  ON gift_items FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.is_admin = true
    )
  );

-- Food items policies
CREATE POLICY "Users can read food items"
  ON food_items FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins can manage food items"
  ON food_items FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.is_admin = true
    )
  );

-- Insert default event
INSERT INTO events (name, total_slots, picking_enabled, matching_enabled) 
VALUES ('Love Feast 2025', 50, false, false)
ON CONFLICT DO NOTHING;

-- Insert default gift items
INSERT INTO gift_items (event_id, name) 
SELECT e.id, unnest(ARRAY[
  'A handwritten note',
  'A small potted plant', 
  'Homemade cookies',
  'A bookmark',
  'A scented candle',
  'A friendship bracelet',
  'A custom playlist',
  'Hot chocolate mix',
  'A small succulent',
  'Artisanal tea bags',
  'An inspirational book',
  'Homemade jam'
])
FROM events e
WHERE e.name = 'Love Feast 2025'
ON CONFLICT DO NOTHING;

-- Insert default food items
INSERT INTO food_items (event_id, name)
SELECT e.id, unnest(ARRAY[
  'Fresh fruit salad',
  'Homemade bread',
  'Vegetable soup',
  'Caesar salad',
  'Pasta salad',
  'Grilled vegetables',
  'Rice pilaf',
  'Garlic bread',
  'Roasted chicken',
  'Quinoa bowl',
  'Stuffed peppers',
  'Herb-crusted salmon'
])
FROM events e
WHERE e.name = 'Love Feast 2025'
ON CONFLICT DO NOTHING;