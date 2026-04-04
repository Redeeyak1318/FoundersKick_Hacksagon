import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../backend/auth/AuthContext';
import StartupCard from '../components/StartupCard';
import { getAllStartups } from '../backend/services/startupService';
import { calculateStartupMatchScore } from '../utils/matchScore';

const ExploreStartups = () => {
  const navigate = useNavigate();
  const { profile: currentUser } = useAuth();
  const [startups, setStartups] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStartups = async () => {
      setLoading(true);
      const data = await getAllStartups();
      setStartups(data);
      setLoading(false);
    };
    fetchStartups();
  }, []);

  return (
    <div className="max-w-4xl mx-auto px-6 pt-8 pb-20 animate-fade-in">

      {/* Header */}
      <div className="mb-10">
        <p className="font-mono text-[10px] tracking-[0.4em] uppercase text-red-500/70 mb-2">Discover</p>
        <h1 className="font-bebas text-5xl md:text-7xl tracking-tight leading-none" style={{ color: 'var(--text-primary)' }}>
          EXPLORE STARTUPS
        </h1>
        <div className="h-px bg-gradient-to-r from-red-600/40 to-transparent mt-4" />
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex items-center justify-center min-h-[30vh]">
          <div className="w-8 h-8 border border-red-600/40 flex items-center justify-center animate-pulse">
            <div className="w-4 h-4 bg-red-600/60" />
          </div>
        </div>
      )}

      {!loading && startups.length === 0 ? (
        <div className="flex flex-col items-center justify-center min-h-[40vh] text-center">
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-6" style={{ border: '1px solid var(--border-primary)' }}>
            <span className="text-2xl opacity-30">🚀</span>
          </div>
          <p className="font-mono text-sm mb-2" style={{ color: 'var(--text-muted)' }}>No startups yet. Be the first to launch 🚀</p>
          <p className="font-mono text-[10px] max-w-xs mb-8" style={{ color: 'var(--text-ghost)' }}>
            Your next big idea could be the one everyone's been waiting for.
          </p>
          <button
            onClick={() => navigate('/dashboard/launch')}
            className="font-mono text-[10px] px-8 py-3 border border-red-600/40 rounded-full text-red-400/80 hover:border-red-500 hover:text-red-300 hover:shadow-[0_0_16px_rgba(255,45,45,0.15)] transition-all duration-300 uppercase tracking-widest cursor-pointer hover:scale-[1.03] active:scale-[0.97]"
          >
            🚀 Launch Your Startup
          </button>
        </div>
      ) : !loading && (
        <>
          <p className="font-mono text-[10px] mb-6 tracking-wider" style={{ color: 'var(--text-faint)' }}>
            {startups.length} startup{startups.length !== 1 ? 's' : ''} in the ecosystem
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {startups.map((startup) => {
              const matchScore = currentUser ? calculateStartupMatchScore(currentUser, startup) : 0;
              return (
                <StartupCard
                  key={startup.id}
                  startup={{
                    ...startup,
                    // Map DB column names to component expectations
                    isPublicSolution: startup.is_public_solution,
                    createdAt: startup.created_at,
                  }}
                  matchScore={matchScore}
                  onClick={() => navigate(`/dashboard/startup/${startup.id}`)}
                />
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};

export default ExploreStartups;
