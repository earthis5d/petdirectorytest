import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Pet } from '../types';
import { Plus, Trash2, Edit2, Loader2, Image as ImageIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export function ShelterDashboard() {
  const [pets, setPets] = useState<Pet[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPet, setEditingPet] = useState<Pet | null>(null);
  const [user, setUser] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<'listings' | 'profile'>('listings');

  // Shelter profile state
  const [shelterName, setShelterName] = useState('');
  const [shelterEmail, setShelterEmail] = useState('');
  const [shelterPhone, setShelterPhone] = useState('');
  const [shelterLocation, setShelterLocation] = useState('');
  const [shelterRegion, setShelterRegion] = useState('North');
  const [shelterDescription, setShelterDescription] = useState('');

  // Form state
  const [name, setName] = useState('');
  const [species, setSpecies] = useState<'dog' | 'cat'>('dog');
  const [breed, setBreed] = useState('');
  const [age, setAge] = useState('Young');
  const [description, setDescription] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');

  useEffect(() => {
    const checkUser = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      setUser(session?.user ?? null);
      if (session?.user) {
        fetchShelterProfile(session.user.id);
        fetchShelterPets(session.user.id);
      }
    };
    checkUser();
  }, []);

  const fetchShelterProfile = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('shelters')
        .select('*')
        .eq('id', userId)
        .single();
      
      if (error) throw error;
      
      if (data) {
        setShelterName(data.name || '');
        setShelterEmail(data.email || '');
        setShelterPhone(data.phone || '');
        setShelterLocation(data.location || '');
        setShelterRegion(data.region || 'North');
        setShelterDescription(data.description || '');
      }
    } catch (error) {
      console.error('Error fetching shelter profile:', error);
    }
  };

  const fetchShelterPets = async (userId: string) => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('pets')
        .select('*')
        .eq('shelter_id', userId)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      setPets(data || []);
    } catch (error) {
      console.error('Error fetching shelter pets:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateProfile = async () => {
    if (!user) return;
    try {
      const { error } = await supabase
        .from('shelters')
        .update({
          name: shelterName,
          phone: shelterPhone,
          location: shelterLocation,
          region: shelterRegion,
          description: shelterDescription
        })
        .eq('id', user.id);
      
      if (error) throw error;
      alert('資料已成功更新！');
    } catch (error) {
      console.error('Error updating profile:', error);
      alert('更新失敗，請稍後再試。');
    }
  };

  const handleEditPet = (pet: Pet) => {
    setEditingPet(pet);
    setName(pet.name);
    setSpecies(pet.species as 'dog' | 'cat');
    setBreed(pet.breed);
    setAge(pet.age);
    setDescription(pet.description);
    setPhotoUrl(pet.photos[0] || '');
    setIsModalOpen(true);
  };

  const handleSavePet = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const petData = {
      name,
      species,
      breed,
      age,
      description,
      photos: [photoUrl || 'https://picsum.photos/seed/pet/800/600'],
      shelter_id: user.id
    };

    try {
      if (editingPet) {
        const { error } = await supabase
          .from('pets')
          .update(petData)
          .eq('id', editingPet.id);
        
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('pets')
          .insert([petData]);
        
        if (error) throw error;
      }
      
      fetchShelterPets(user.id);
      setIsModalOpen(false);
      setEditingPet(null);
      // Reset form
      setName(''); setBreed(''); setDescription(''); setPhotoUrl('');
    } catch (error) {
      console.error('Error saving pet:', error);
      alert('儲存失敗，請檢查您的權限或資料格式。');
    }
  };

  const handleDeletePet = async (id: string) => {
    if (!window.confirm('確定要刪除此刊登嗎？')) return;
    
    try {
      const { error } = await supabase
        .from('pets')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
      setPets(pets.filter(p => p.id !== id));
    } catch (error) {
      console.error('Error deleting pet:', error);
      alert('刪除失敗。');
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-zinc-900 dark:text-white">收容所管理後台</h1>
          <p className="text-zinc-600 dark:text-zinc-400">管理您的刊登資訊與個人資料</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab('listings')}
            className={`rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${
              activeTab === 'listings' 
                ? 'bg-purple-600 text-white' 
                : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300'
            }`}
          >
            刊登列表
          </button>
          <button
            onClick={() => setActiveTab('profile')}
            className={`rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${
              activeTab === 'profile' 
                ? 'bg-purple-600 text-white' 
                : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300'
            }`}
          >
            個人資料
          </button>
        </div>
      </div>

      {activeTab === 'listings' ? (
        <>
          <div className="mb-6 flex justify-end">
            <button
              onClick={() => {
                setEditingPet(null);
                setName(''); setBreed(''); setDescription(''); setPhotoUrl('');
                setIsModalOpen(true);
              }}
              className="flex items-center gap-2 rounded-xl bg-purple-600 px-4 py-2 text-sm font-semibold text-white hover:bg-purple-700 transition-colors"
            >
              <Plus className="h-4 w-4" />
              <span>新增寵物</span>
            </button>
          </div>

          {loading ? (
            <div className="flex h-64 items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-purple-600" />
            </div>
          ) : (
            <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="border-b border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950">
                    <tr>
                      <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-zinc-500">寵物</th>
                      <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-zinc-500">物種</th>
                      <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-zinc-500">品種</th>
                      <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-zinc-500">年齡</th>
                      <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-zinc-500 text-right">操作</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                    {pets.map((pet) => (
                      <tr key={pet.id} className="group hover:bg-zinc-50 dark:hover:bg-zinc-800/50">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <img src={pet.photos[0]} alt="" className="h-10 w-10 rounded-lg object-cover" />
                            <span className="font-medium text-zinc-900 dark:text-white">{pet.name}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-zinc-600 dark:text-zinc-400 capitalize">
                          {pet.species === 'dog' ? '狗狗' : '貓咪'}
                        </td>
                        <td className="px-6 py-4 text-sm text-zinc-600 dark:text-zinc-400">{pet.breed}</td>
                        <td className="px-6 py-4 text-sm text-zinc-600 dark:text-zinc-400">{pet.age}</td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex justify-end gap-2">
                            <button 
                              onClick={() => handleEditPet(pet)}
                              className="p-2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
                            >
                              <Edit2 className="h-4 w-4" />
                            </button>
                            <button 
                              onClick={() => handleDeletePet(pet.id)}
                              className="p-2 text-zinc-400 hover:text-red-600"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {pets.length === 0 && (
                <div className="py-12 text-center text-zinc-500">目前尚無刊登。</div>
              )}
            </div>
          )}
        </>
      ) : (
        <div className="mx-auto max-w-2xl rounded-3xl border border-zinc-200 bg-white p-8 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="mb-6 text-2xl font-bold text-zinc-900 dark:text-white">收容所資料</h2>
          <form className="space-y-6">
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div className="space-y-1">
                <label className="text-xs font-semibold uppercase text-zinc-500">收容所名稱</label>
                <input
                  value={shelterName}
                  onChange={(e) => setShelterName(e.target.value)}
                  className="w-full rounded-xl border border-zinc-200 bg-zinc-50 p-3 text-sm focus:border-purple-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-white"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold uppercase text-zinc-500">電子郵件地址</label>
                <input
                  disabled
                  value={shelterEmail}
                  className="w-full rounded-xl border border-zinc-200 bg-zinc-100 p-3 text-sm opacity-60 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div className="space-y-1">
                <label className="text-xs font-semibold uppercase text-zinc-500">電話號碼</label>
                <input
                  value={shelterPhone}
                  onChange={(e) => setShelterPhone(e.target.value)}
                  placeholder="例如：0912345678"
                  className="w-full rounded-xl border border-zinc-200 bg-zinc-50 p-3 text-sm focus:border-purple-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-white"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold uppercase text-zinc-500">地區</label>
                <select
                  value={shelterRegion}
                  onChange={(e) => setShelterRegion(e.target.value)}
                  className="w-full rounded-xl border border-zinc-200 bg-zinc-50 p-3 text-sm focus:border-purple-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-white"
                >
                  <option value="North">北部</option>
                  <option value="South">南部</option>
                  <option value="East">東部</option>
                  <option value="West">西部</option>
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold uppercase text-zinc-500">詳細地址</label>
              <input
                value={shelterLocation}
                onChange={(e) => setShelterLocation(e.target.value)}
                placeholder="例如：台北市信義區..."
                className="w-full rounded-xl border border-zinc-200 bg-zinc-50 p-3 text-sm focus:border-purple-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-white"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold uppercase text-zinc-500">描述</label>
              <textarea
                rows={4}
                value={shelterDescription}
                onChange={(e) => setShelterDescription(e.target.value)}
                className="w-full rounded-xl border border-zinc-200 bg-zinc-50 p-3 text-sm focus:border-purple-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-white"
              />
            </div>

            <button
              type="button"
              onClick={handleUpdateProfile}
              className="w-full rounded-xl bg-purple-600 py-3 text-sm font-semibold text-white hover:bg-purple-700 transition-colors"
            >
              更新資料
            </button>
          </form>
        </div>
      )}

      {/* Add/Edit Pet Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => {
                setIsModalOpen(false);
                setEditingPet(null);
              }}
              className="absolute inset-0 bg-zinc-950/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-lg rounded-3xl border border-zinc-200 bg-white p-8 shadow-2xl dark:border-zinc-800 dark:bg-zinc-900"
            >
              <h2 className="mb-6 text-2xl font-bold text-zinc-900 dark:text-white">
                {editingPet ? '編輯寵物刊登' : '新增寵物刊登'}
              </h2>
              <form onSubmit={handleSavePet} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold uppercase text-zinc-500">名字</label>
                    <input
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full rounded-xl border border-zinc-200 bg-zinc-50 p-3 text-sm focus:border-purple-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold uppercase text-zinc-500">物種</label>
                    <select
                      value={species}
                      onChange={(e) => setSpecies(e.target.value as 'dog' | 'cat')}
                      className="w-full rounded-xl border border-zinc-200 bg-zinc-50 p-3 text-sm focus:border-purple-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-white"
                    >
                      <option value="dog">狗狗</option>
                      <option value="cat">貓咪</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold uppercase text-zinc-500">品種</label>
                    <input
                      required
                      value={breed}
                      onChange={(e) => setBreed(e.target.value)}
                      className="w-full rounded-xl border border-zinc-200 bg-zinc-50 p-3 text-sm focus:border-purple-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold uppercase text-zinc-500">年齡</label>
                    <select
                      value={age}
                      onChange={(e) => setAge(e.target.value)}
                      className="w-full rounded-xl border border-zinc-200 bg-zinc-50 p-3 text-sm focus:border-purple-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-white"
                    >
                      <option value="< 1">小於 1 歲</option>
                      <option value="1-3">1-3 歲</option>
                      <option value="3-5">3-5 歲</option>
                      <option value="5+">5 歲以上</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold uppercase text-zinc-500">照片網址</label>
                  <div className="relative">
                    <ImageIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                    <input
                      placeholder="https://..."
                      value={photoUrl}
                      onChange={(e) => setPhotoUrl(e.target.value)}
                      className="w-full rounded-xl border border-zinc-200 bg-zinc-50 py-3 pl-10 pr-4 text-sm focus:border-purple-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-white"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold uppercase text-zinc-500">描述</label>
                  <textarea
                    required
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full rounded-xl border border-zinc-200 bg-zinc-50 p-3 text-sm focus:border-purple-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-white"
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="flex-1 rounded-xl border border-zinc-200 py-3 text-sm font-semibold text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800"
                  >
                    取消
                  </button>
                  <button
                    type="submit"
                    className="flex-1 rounded-xl bg-purple-600 py-3 text-sm font-semibold text-white hover:bg-purple-700"
                  >
                    儲存刊登
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
