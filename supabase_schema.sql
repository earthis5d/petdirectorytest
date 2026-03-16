-- Create Shelters Table
CREATE TABLE shelters (
  id UUID PRIMARY KEY DEFAULT auth.uid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  phone TEXT,
  location TEXT,
  region TEXT CHECK (region IN ('North', 'South', 'East', 'West')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Create Pets Table
CREATE TABLE pets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  name TEXT NOT NULL,
  species TEXT NOT NULL CHECK (species IN ('dog', 'cat', 'rabbit', 'hamster', 'other')),
  breed TEXT,
  age TEXT CHECK (age IN ('< 1', '1-3', '3-5', '5+')),
  description TEXT,
  photos TEXT[] DEFAULT '{}',
  shelter_id UUID NOT NULL REFERENCES shelters(id) ON DELETE CASCADE
);

-- Set up Row Level Security (RLS)

-- Shelters RLS
ALTER TABLE shelters ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Shelters are viewable by everyone" 
ON shelters FOR SELECT 
USING (true);

CREATE POLICY "Shelters can update their own profile" 
ON shelters FOR UPDATE 
USING (auth.uid() = id);

-- Pets RLS
ALTER TABLE pets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Pets are viewable by everyone" 
ON pets FOR SELECT 
USING (true);

CREATE POLICY "Shelters can insert their own pets" 
ON pets FOR INSERT 
WITH CHECK (auth.uid() = shelter_id);

CREATE POLICY "Shelters can update their own pets" 
ON pets FOR UPDATE 
USING (auth.uid() = shelter_id);

CREATE POLICY "Shelters can delete their own pets" 
ON pets FOR DELETE 
USING (auth.uid() = shelter_id);

-- Create a view for pets with shelter info (optional but helpful)
CREATE VIEW pets_with_shelter_info AS
SELECT 
  p.*,
  s.name as shelter_name,
  s.region as shelter_region
FROM pets p
JOIN shelters s ON p.shelter_id = s.id;
