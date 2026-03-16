export type Pet = {
  id: string;
  created_at: string;
  name: string;
  species: 'dog' | 'cat' | 'rabbit' | 'hamster' | 'other';
  breed: string;
  age: string;
  description: string;
  photos: string[];
  shelter_id: string;
  shelter_name?: string;
  shelter_region?: string;
};

export type Shelter = {
  id: string;
  name: string;
  email: string;
  phone?: string;
  location?: string;
  region?: string;
};
