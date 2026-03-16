import React, { useState, useEffect } from 'react';
import { LogIn, LogOut, LayoutDashboard, Home, PawPrint, ChevronDown, MapPin } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { motion, AnimatePresence } from 'motion/react';
import { Shelter } from '../types';

export function Navbar() {
  const [user, setUser] = useState<any>(null);
  const [isShelterDropdownOpen, setIsShelterDropdownOpen] = useState(false);
  const [shelters, setShelters] = useState<Shelter[]>([]);
  const navigate = useNavigate();

  const regions = Array.from(new Set(shelters.map(s => s.region))).filter(Boolean) as string[];

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    // Check initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });

    // Fetch registered shelters
    fetchShelters();

    return () => subscription.unsubscribe();
  }, []);

  const fetchShelters = async () => {
    const { data, error } = await supabase
      .from('shelters')
      .select('*')
      .order('name');
    
    if (!error && data) {
      setShelters(data);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/');
  };

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-zinc-200 bg-white/80 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-950/80">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2 text-xl font-bold tracking-tight text-zinc-900 dark:text-white">
          <PawPrint className="h-6 w-6 text-purple-600" />
          <span>Paws & Home</span>
        </Link>

        <div className="flex items-center gap-6">
          <div className="relative">
            <button
              onMouseEnter={() => setIsShelterDropdownOpen(true)}
              onMouseLeave={() => setIsShelterDropdownOpen(false)}
              className="flex items-center gap-1 text-sm font-medium text-zinc-700 hover:text-purple-600 dark:text-zinc-300 dark:hover:text-white"
            >
              <span>瀏覽收容所</span>
              <ChevronDown className={`h-4 w-4 transition-transform ${isShelterDropdownOpen ? 'rotate-180' : ''}`} />
            </button>

            <AnimatePresence>
              {isShelterDropdownOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  onMouseEnter={() => setIsShelterDropdownOpen(true)}
                  onMouseLeave={() => setIsShelterDropdownOpen(false)}
                  className="absolute left-0 mt-2 w-64 rounded-2xl border border-zinc-200 bg-white p-2 shadow-xl dark:border-zinc-800 dark:bg-zinc-900"
                >
                    {regions.length > 0 ? (
                      regions.map(region => (
                        <div key={region} className="mb-2 last:mb-0">
                          <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                            {region}
                          </div>
                          <div className="space-y-1">
                            {shelters.filter(s => s.region === region).map(shelter => (
                              <Link
                                key={shelter.id}
                                to={`/shelter/${shelter.id}`}
                                className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-zinc-700 hover:bg-purple-50 hover:text-purple-600 dark:text-zinc-300 dark:hover:bg-purple-900/20 dark:hover:text-purple-400"
                                onClick={() => setIsShelterDropdownOpen(false)}
                              >
                                <MapPin className="h-3 w-3" />
                                <span className="truncate">{shelter.name}</span>
                              </Link>
                            ))}
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="px-3 py-4 text-center text-sm text-zinc-500">
                        目前尚無註冊的收容所
                      </div>
                    )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="flex items-center gap-4">
          {user ? (
            <>
              <Link
                to="/dashboard"
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
              >
                <LayoutDashboard className="h-4 w-4" />
                <span className="hidden sm:inline">控制面板</span>
              </Link>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">登出</span>
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className="flex items-center gap-2 rounded-lg bg-purple-600 px-4 py-2 text-sm font-medium text-white hover:bg-purple-700 transition-colors"
            >
              <LogIn className="h-4 w-4" />
              <span>收容所登入</span>
            </Link>
          )}
        </div>
      </div>
    </div>
  </nav>
);
}
