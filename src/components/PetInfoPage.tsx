import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Pet } from '../types';
import { supabase } from '../lib/supabase';
import { ArrowLeft, MapPin, Calendar, Tag, Heart, Share2, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export function PetInfoPage() {
  const { id } = useParams<{ id: string }>();
  const [pet, setPet] = useState<Pet | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPet = async () => {
      if (!id) return;
      setLoading(true);
      
      try {
        const { data, error } = await supabase
          .from('pets')
          .select(`
            *,
            shelters (
              name
            )
          `)
          .eq('id', id)
          .single();

        if (error) throw error;
        
        if (data) {
          setPet({
            ...data,
            shelter_name: data.shelters?.name
          });
        }
      } catch (error) {
        console.error('Error fetching pet:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchPet();
  }, [id]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-purple-600 border-t-transparent"></div>
      </div>
    );
  }

  if (!pet) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-20 text-center">
        <h2 className="text-2xl font-bold text-zinc-900 dark:text-white">找不到寵物</h2>
        <Link to="/" className="mt-4 inline-block text-purple-600 hover:underline">返回首頁</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Link 
        to="/" 
        className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" />
        返回列表
      </Link>

      <div className="grid grid-cols-1 gap-12 lg:grid-cols-2">
        {/* Image Section */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="space-y-4"
        >
          <div className="aspect-[4/3] overflow-hidden rounded-3xl border border-zinc-200 dark:border-zinc-800">
            <img
              src={pet.photos[0]}
              alt={pet.name}
              className="h-full w-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
          <div className="grid grid-cols-4 gap-4">
            {pet.photos.map((photo, index) => (
              <div key={index} className="aspect-square overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-800">
                <img src={photo} alt="" className="h-full w-full object-cover" referrerPolicy="no-referrer" />
              </div>
            ))}
          </div>
        </motion.div>

        {/* Content Section */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex flex-col"
        >
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-extrabold text-zinc-900 dark:text-white">{pet.name}</h1>
              <p className="text-lg font-medium text-purple-600 dark:text-purple-400">{pet.breed}</p>
            </div>
            <div className="flex gap-2">
              <button className="rounded-full border border-zinc-200 p-3 text-zinc-600 hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-800">
                <Heart className="h-5 w-5" />
              </button>
              <button className="rounded-full border border-zinc-200 p-3 text-zinc-600 hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-800">
                <Share2 className="h-5 w-5" />
              </button>
            </div>
          </div>

          <div className="mb-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="rounded-2xl bg-zinc-100 p-4 dark:bg-zinc-900">
              <p className="text-xs font-semibold uppercase text-zinc-500">物種</p>
              <p className="font-medium text-zinc-900 dark:text-white capitalize">{pet.species}</p>
            </div>
            <div className="rounded-2xl bg-zinc-100 p-4 dark:bg-zinc-900">
              <p className="text-xs font-semibold uppercase text-zinc-500">年齡</p>
              <p className="font-medium text-zinc-900 dark:text-white">{pet.age}</p>
            </div>
            <div className="rounded-2xl bg-zinc-100 p-4 dark:bg-zinc-900">
              <p className="text-xs font-semibold uppercase text-zinc-500">性別</p>
              <p className="font-medium text-zinc-900 dark:text-white">未知</p>
            </div>
            <div className="rounded-2xl bg-zinc-100 p-4 dark:bg-zinc-900">
              <p className="text-xs font-semibold uppercase text-zinc-500">體型</p>
              <p className="font-medium text-zinc-900 dark:text-white">中型</p>
            </div>
          </div>

          <div className="mb-8 space-y-4">
            <h3 className="text-xl font-bold text-zinc-900 dark:text-white">關於 {pet.name}</h3>
            <p className="leading-relaxed text-zinc-600 dark:text-zinc-400">
              {pet.description}
            </p>
          </div>

          <div className="mb-8 rounded-2xl border border-zinc-200 p-6 dark:border-zinc-800">
            <div className="mb-4 flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400">
                <MapPin className="h-6 w-6" />
              </div>
              <div>
                <Link 
                  to={`/shelter/${pet.shelter_id}`}
                  className="text-sm font-semibold text-zinc-900 hover:text-purple-600 dark:text-white dark:hover:text-purple-400"
                >
                  {pet.shelter_name}
                </Link>
                <p className="text-xs text-zinc-500">當地動物收容所</p>
              </div>
            </div>
            <Link 
              to={`/shelter/${pet.shelter_id}`}
              className="block w-full rounded-xl bg-purple-600 py-3 text-center text-sm font-semibold text-white transition-colors hover:bg-purple-700"
            >
              聯繫收容所
            </Link>
          </div>

          <div className="mt-auto flex items-center gap-2 rounded-xl bg-zinc-50 p-4 dark:bg-zinc-900/50">
            <Info className="h-5 w-5 text-zinc-400" />
            <p className="text-xs text-zinc-500">
              領養費用和要求因收容所而異。請直接聯繫收容所以獲取更多資訊。
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
