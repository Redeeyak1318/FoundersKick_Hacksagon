import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import StartupCard from '../components/StartupCard';

const MyStartups = () => {
  const navigate = useNavigate();
  const [startups, setStartups] = useState([]);

  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem('myStartups') || '[]');
      setStartups(stored);
    } catch {
      setStartups([]);
    }
  }, []);

  return (
    <div className="max-w-4xl mx-auto px-6 pt-8 pb-20 animate-fade-in">


      <div className="mb-10">
        <p className="font-mono text-[10px] tracking-[0.4em] uppercase text-red-500/70 mb-2">Your Ventures</p>
        <h1 className="font-bebas text-5xl md:text-7xl tracking-tight leading-none">
          MY STARTUPS
        </h1>
        <div className="h-px bg-gradient-to-r from-red-600/40 to-transparent mt-4" />
      </div>

      {startups.length === 0 ? (

        <div className="flex flex-col items-center justify-center min-h-[40vh] text-center">
          <div className="w-16 h-16 border border-white/10 rounded-2xl flex items-center justify-center mb-6">
            <span className="text-2xl opacity-30">📦</span>
          </div>
          <p className="font-mono text-sm text-white/30 mb-2">No startups launched yet</p>
          <p className="font-mono text-[10px] text-white/15 mb-8 max-w-xs">
            Start your journey by launching your first startup idea.
          </p>
          <button
            onClick={() => navigate('/dashboard/launch')}
            className="font-mono text-[10px] px-8 py-3 border border-red-600/40 rounded-full text-red-400/80 hover:border-red-500 hover:text-red-300 hover:shadow-[0_0_16px_rgba(255,45,45,0.15)] transition-all uppercase tracking-widest cursor-pointer"
          >
            🚀 Launch Your First Startup
          </button>
        </div>
      ) : (

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {startups.map((startup) => (
            <StartupCard key={startup.id} startup={startup} onClick={() => navigate(`/dashboard/startup/${startup.id}`)} />
          ))}
        </div>
      )}
    </div>
  );
};

export default MyStartups;
