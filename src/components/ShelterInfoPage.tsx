import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Shelter, Pet } from '../types';
import { supabase } from '../lib/supabase';
import { ArrowLeft, MapPin, Mail, Phone, Globe, PawPrint, Info, X, Send, CheckCircle2, MessageCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { PetCard } from './PetCard';

export function ShelterInfoPage() {
  const { id } = useParams<{ id: string }>();
  const [shelter, setShelter] = useState<Shelter | null>(null);
  const [pets, setPets] = useState<Pet[]>([]);
  const [loading, setLoading] = useState(true);
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    message: ''
  });

  useEffect(() => {
    const fetchShelterData = async () => {
      if (!id) return;
      setLoading(true);
      
      try {
        // Fetch shelter info
        const { data: shelterData, error: shelterError } = await supabase
          .from('shelters')
          .select('*')
          .eq('id', id)
          .single();

        if (shelterError) throw shelterError;
        setShelter(shelterData);

        // Fetch pets for this shelter
        const { data: petsData, error: petsError } = await supabase
          .from('pets')
          .select('*')
          .eq('shelter_id', id)
          .order('created_at', { ascending: false });

        if (petsError) throw petsError;
        setPets(petsData || []);
      } catch (error) {
        console.error('Error fetching shelter data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchShelterData();
  }, [id]);

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitted(true);
    setTimeout(() => {
      setIsContactModalOpen(false);
      setIsSubmitted(false);
      setContactForm({ name: '', email: '', message: '' });
    }, 2000);
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-purple-600 border-t-transparent"></div>
      </div>
    );
  }

  if (!shelter) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-20 text-center">
        <h2 className="text-2xl font-bold text-zinc-900 dark:text-white">找不到收容所</h2>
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

      <div className="mb-12 grid grid-cols-1 gap-12 lg:grid-cols-3">
        {/* Shelter Info Sidebar */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-1"
        >
          <div className="rounded-3xl border border-zinc-200 bg-white p-8 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
            <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400">
              <PawPrint className="h-8 w-8" />
            </div>
            <h1 className="mb-2 text-3xl font-bold text-zinc-900 dark:text-white">{shelter.name}</h1>
            <p className="mb-6 text-zinc-600 dark:text-zinc-400">{(shelter as any).description}</p>
            
            <div className="space-y-4 border-t border-zinc-100 pt-6 dark:border-zinc-800">
              <div className="flex items-center gap-3 text-sm text-zinc-600 dark:text-zinc-400">
                <MapPin className="h-5 w-5 text-purple-600" />
                <span>{shelter.location}</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-zinc-600 dark:text-zinc-400">
                <Mail className="h-5 w-5 text-purple-600" />
                <span>{shelter.email}</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-zinc-600 dark:text-zinc-400">
                <Phone className="h-5 w-5 text-purple-600" />
                <span>{shelter.phone}</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-zinc-600 dark:text-zinc-400">
                <Globe className="h-5 w-5 text-purple-600" />
                <span>{(shelter as any).website}</span>
              </div>
            </div>

            <div className="mt-8 flex flex-col gap-3">
              <button 
                onClick={() => setIsContactModalOpen(true)}
                className="w-full rounded-xl bg-zinc-900 py-3 text-sm font-semibold text-white transition-colors hover:bg-zinc-800 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-100"
              >
                聯繫收容所
              </button>
              <a 
                href={`https://wa.me/${shelter.phone?.replace(/\D/g, '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] py-3 text-sm font-semibold text-white transition-colors hover:bg-[#128C7E]"
              >
                <MessageCircle className="h-4 w-4" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>
        </motion.div>

        {/* Shelter Pets Grid */}
        <div className="lg:col-span-2">
          <div className="mb-8 flex items-center justify-between">
            <h2 className="text-2xl font-bold text-zinc-900 dark:text-white">待領養寵物</h2>
            <span className="text-sm text-zinc-500">{pets.length} 個列出的寵物</span>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            {pets.map((pet) => (
              <div key={pet.id}>
                <PetCard pet={pet} />
              </div>
            ))}
          </div>

          {pets.length === 0 && (
            <div className="flex h-64 flex-col items-center justify-center rounded-2xl border-2 border-dashed border-zinc-200 dark:border-zinc-800">
              <p className="text-zinc-500 dark:text-zinc-400">該收容所目前沒有列出的寵物。</p>
            </div>
          )}
        </div>
      </div>

      {/* Contact Modal */}
      <AnimatePresence>
        {isContactModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsContactModalOpen(false)}
              className="absolute inset-0 bg-zinc-950/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-md rounded-3xl border border-zinc-200 bg-white p-8 shadow-2xl dark:border-zinc-800 dark:bg-zinc-900"
            >
              <button 
                onClick={() => setIsContactModalOpen(false)}
                className="absolute right-4 top-4 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
              >
                <X className="h-6 w-6" />
              </button>

              {isSubmitted ? (
                <div className="flex flex-col items-center justify-center py-8 text-center">
                  <CheckCircle2 className="mb-4 h-16 w-16 text-purple-500" />
                  <h3 className="text-2xl font-bold text-zinc-900 dark:text-white">訊息已傳送！</h3>
                  <p className="mt-2 text-zinc-600 dark:text-zinc-400">
                    收容所將很快與您聯繫。
                  </p>
                </div>
              ) : (
                <>
                  <h2 className="mb-2 text-2xl font-bold text-zinc-900 dark:text-white">聯繫收容所</h2>
                  <p className="mb-6 text-sm text-zinc-600 dark:text-zinc-400">
                    正在諮詢 <span className="font-semibold text-purple-600">{shelter.name}</span>
                  </p>

                  <form onSubmit={handleContactSubmit} className="space-y-4">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold uppercase text-zinc-500">您的姓名</label>
                      <input
                        required
                        value={contactForm.name}
                        onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                        className="w-full rounded-xl border border-zinc-200 bg-zinc-50 p-3 text-sm focus:border-purple-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold uppercase text-zinc-500">您的電子郵件</label>
                      <input
                        required
                        type="email"
                        value={contactForm.email}
                        onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                        className="w-full rounded-xl border border-zinc-200 bg-zinc-50 p-3 text-sm focus:border-purple-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold uppercase text-zinc-500">訊息</label>
                      <textarea
                        required
                        rows={4}
                        value={contactForm.message}
                        onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                        placeholder={`您好，我想了解更多關於您的寵物的資訊...`}
                        className="w-full rounded-xl border border-zinc-200 bg-zinc-50 p-3 text-sm focus:border-purple-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-white"
                      />
                    </div>
                    <button
                      type="submit"
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-purple-600 py-3 text-sm font-semibold text-white transition-colors hover:bg-purple-700"
                    >
                      <Send className="h-4 w-4" />
                      <span>傳送諮詢</span>
                    </button>
                  </form>
                </>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
