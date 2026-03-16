import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { supabase } from './lib/supabase';
import { Navbar } from './components/Navbar';
import { HomePage } from './components/HomePage';
import { AuthPage } from './components/AuthPage';
import { ShelterDashboard } from './components/ShelterDashboard';
import { PetInfoPage } from './components/PetInfoPage';
import { ShelterInfoPage } from './components/ShelterInfoPage';

export default function App() {
  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-white dark:bg-zinc-950">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-purple-600 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <Router>
      <div className="min-h-screen bg-zinc-50 transition-colors duration-300 dark:bg-zinc-950">
        <Navbar />
        <main>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/pet/:id" element={<PetInfoPage />} />
            <Route path="/shelter/:id" element={<ShelterInfoPage />} />
            <Route 
              path="/login" 
              element={session ? <Navigate to="/dashboard" /> : <AuthPage />} 
            />
            <Route 
              path="/dashboard" 
              element={session ? <ShelterDashboard /> : <Navigate to="/login" />} 
            />
          </Routes>
        </main>
        
        <footer className="mt-20 border-t border-zinc-200 py-12 dark:border-zinc-800">
          <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              © {new Date().getFullYear()} Paws & Home. 連結愛心與溫暖的家。
            </p>
          </div>
        </footer>
      </div>
    </Router>
  );
}
