import React from 'react';
import { PawPrint, MapPin, Calendar, Tag } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Pet } from '../types';

interface PetCardProps {
  pet: Pet;
}

export function PetCard({ pet }: PetCardProps) {
  return (
    <div className="group overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm transition-all hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900">
      <div className="relative aspect-[4/3] overflow-hidden">
        <img
          src={pet.photos[0] || `https://picsum.photos/seed/${pet.id}/800/600`}
          alt={pet.name}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
          referrerPolicy="no-referrer"
        />
        <div className="absolute top-3 right-3">
          <span className="rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-zinc-900 backdrop-blur-sm dark:bg-zinc-900/90 dark:text-white capitalize">
            {pet.species === 'dog' ? '🐶 狗狗' : 
             pet.species === 'cat' ? '🐱 貓咪' : 
             pet.species === 'rabbit' ? '🐰 兔子' : 
             pet.species === 'hamster' ? '🐹 倉鼠' : 
             '🐾 ' + pet.species}
          </span>
        </div>
      </div>
      
      <div className="p-5">
        <div className="mb-2 flex items-center justify-between">
          <h3 className="text-xl font-bold text-zinc-900 dark:text-white">{pet.name}</h3>
          <span className="text-sm font-medium text-purple-600 dark:text-purple-400">{pet.age}</span>
        </div>
        
        <div className="mb-4 space-y-2">
          <div className="flex items-center gap-2 text-sm text-zinc-500 dark:text-zinc-400">
            <Tag className="h-4 w-4" />
            <span>{pet.breed}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-zinc-500 dark:text-zinc-400">
            <MapPin className="h-4 w-4" />
            <span>{pet.shelter_name || '當地收容所'}</span>
          </div>
        </div>
        
        <p className="line-clamp-2 text-sm text-zinc-600 dark:text-zinc-400">
          {pet.description}
        </p>
        
        <Link 
          to={`/pet/${pet.id}`}
          className="mt-6 block w-full rounded-xl bg-zinc-900 py-3 text-center text-sm font-semibold text-white transition-colors hover:bg-zinc-800 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-100"
        >
          領養 {pet.name}
        </Link>
      </div>
    </div>
  );
}
