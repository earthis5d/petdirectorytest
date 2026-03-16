import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Pet } from '../types';
import { PetCard } from './PetCard';
import { FilterSidebar } from './FilterSidebar';
import { motion } from 'motion/react';

export function HomePage() {
  const [pets, setPets] = useState<Pet[]>([]);
  const [loading, setLoading] = useState(true);
  const [species, setSpecies] = useState('all');
  const [age, setAge] = useState('all');
  const [region, setRegion] = useState('all');
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchPets();
  }, []);

  const fetchPets = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('pets')
        .select(`
          *,
          shelters (
            name,
            region
          )
        `)
        .order('created_at', { ascending: false });
      
      if (error) throw error;

      const formattedPets: Pet[] = (data || []).map(pet => ({
        ...pet,
        shelter_name: pet.shelters?.name,
        shelter_region: pet.shelters?.region
      }));
      
      setPets(formattedPets);
    } catch (error) {
      console.error('Error fetching pets:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredPets = pets.filter((pet) => {
    const matchesSpecies = species === 'all' || pet.species === species;
    const matchesAge = age === 'all' || pet.age === age;
    const matchesRegion = region === 'all' || pet.shelter_region === region;
    const matchesSearch = 
      pet.name.toLowerCase().includes(search.toLowerCase()) || 
      pet.breed.toLowerCase().includes(search.toLowerCase()) ||
      pet.description.toLowerCase().includes(search.toLowerCase()) ||
      (pet.shelter_name?.toLowerCase().includes(search.toLowerCase()) ?? false);
    return matchesSpecies && matchesAge && matchesRegion && matchesSearch;
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-12 text-center">
        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-4xl font-extrabold tracking-tight text-zinc-900 dark:text-white sm:text-6xl"
        >
          尋找你的新 <span className="text-purple-600">摯友</span>
        </motion.h1>
        <motion.p 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mt-4 text-lg text-zinc-600 dark:text-zinc-400"
        >
          瀏覽全國各地收容所中等待永恆家園的寵物。
        </motion.p>
      </div>

      <div className="flex flex-col gap-8 lg:flex-row">
        <aside className="w-full lg:w-64">
          <FilterSidebar 
            species={species} setSpecies={setSpecies}
            age={age} setAge={setAge}
            region={region} setRegion={setRegion}
            search={search} setSearch={setSearch}
          />
        </aside>

        <main className="flex-1">
          {loading ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="h-96 animate-pulse rounded-2xl bg-zinc-100 dark:bg-zinc-800" />
              ))}
            </div>
          ) : filteredPets.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {filteredPets.map((pet) => (
                <motion.div
                  key={pet.id}
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3 }}
                >
                  <PetCard pet={pet} />
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="flex h-64 flex-col items-center justify-center rounded-2xl border-2 border-dashed border-zinc-200 dark:border-zinc-800">
              <p className="text-zinc-500 dark:text-zinc-400">找不到符合您篩選條件的寵物。</p>
              <button 
                onClick={() => { setSpecies('all'); setAge('all'); setRegion('all'); setSearch(''); }}
                className="mt-4 text-purple-600 hover:underline"
              >
                清除所有篩選條件
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
