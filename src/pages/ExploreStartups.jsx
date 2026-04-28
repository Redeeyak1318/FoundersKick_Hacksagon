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

      <div className="mb-10">
        <p className="text-sm font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>Discover</p>
        <h1 className="text-2xl tracking-tight" style={{ color: 'var(--text-primary)', fontWeight: 700 }}>
          Explore Startups
        </h1>
        <div className="h-px mt-4" style={{ backgroundColor: 'var(--border-primary)' }} />
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex items-center justify-center min-h-[30vh]">
          <div className="w-6 h-6 rounded-full border-2 animate-spin" style={{ borderColor: 'var(--border-secondary)', borderTopColor: 'var(--accent)' }} />
        </div>
      )}

      {!loading && startups.length === 0 ? (
        <div className="flex flex-col items-center justify-center min-h-[40vh] text-center">
          <p className="text-sm font-medium mb-2" style={{ color: 'var(--text-primary)' }}>No startups yet. Be the first to launch.</p>
          <p className="text-xs max-w-xs mb-6" style={{ color: 'var(--text-secondary)' }}>
            Your next big idea could be the one everyone's been waiting for.
          </p>
          <button
            onClick={() => navigate('/dashboard/launch')}
            className="text-sm font-medium px-6 py-2.5 rounded-lg border transition-all"
            style={{ borderColor: 'var(--border-primary)', color: 'var(--text-secondary)' }}
          >
            Launch Your Startup
          </button>
        </div>
      ) : !loading && (
        <>
          <p className="font-mono text-[10px] mb-6 tracking-wider font-medium" style={{ color: 'var(--text-secondary)' }}>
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
