import React from 'react';
import { Filter, Search } from 'lucide-react';

interface FilterSidebarProps {
  species: string;
  setSpecies: (species: string) => void;
  age: string;
  setAge: (age: string) => void;
  region: string;
  setRegion: (region: string) => void;
  search: string;
  setSearch: (search: string) => void;
}

export function FilterSidebar({ species, setSpecies, age, setAge, region, setRegion, search, setSearch }: FilterSidebarProps) {
  const regions = ['北部', '南部', '東部', '西部'];
  return (
    <div className="space-y-8">
      <div>
        <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
          搜尋
        </h3>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            placeholder="搜尋品種或名稱..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-zinc-200 bg-white py-2 pl-10 pr-4 text-sm focus:border-purple-500 focus:outline-none focus:ring-1 focus:ring-purple-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-white"
          />
        </div>
      </div>

      <div>
        <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
          物種
        </h3>
        <select
          value={species}
          onChange={(e) => setSpecies(e.target.value)}
          className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm focus:border-purple-500 focus:outline-none focus:ring-1 focus:ring-purple-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-white"
        >
          <option value="all">所有物種</option>
          <option value="dog">狗狗</option>
          <option value="cat">貓咪</option>
          <option value="rabbit">兔子</option>
          <option value="hamster">倉鼠</option>
          <option value="other">其他</option>
        </select>
      </div>

      <div>
        <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
          年齡層
        </h3>
        <select
          value={age}
          onChange={(e) => setAge(e.target.value)}
          className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm focus:border-purple-500 focus:outline-none focus:ring-1 focus:ring-purple-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-white"
        >
          <option value="all">所有年齡層</option>
          <option value="< 1">小於 1 歲</option>
          <option value="1-3">1-3 歲</option>
          <option value="3-5">3-5 歲</option>
          <option value="5+">5 歲以上</option>
        </select>
      </div>

      <div>
        <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
          地區
        </h3>
        <select
          value={region}
          onChange={(e) => setRegion(e.target.value)}
          className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm focus:border-purple-500 focus:outline-none focus:ring-1 focus:ring-purple-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-white"
        >
          <option value="all">所有地區</option>
          {regions.map(r => (
            <option key={r} value={r}>{r}</option>
          ))}
        </select>
      </div>
    </div>
  );
}
