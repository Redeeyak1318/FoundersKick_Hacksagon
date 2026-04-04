import React, { useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import { initAuthListener } from './backend/auth/authListener';
import Landing from './pages/Landing';
import ProfileSetup from './pages/ProfileSetup';
import Dashboard from './pages/Dashboard';
import DashboardHome from './pages/DashboardHome';
import Profile from './pages/Profile';
import StartupLaunch from './pages/StartupLaunch';
import MyStartups from './pages/MyStartups';
import ExploreStartups from './pages/ExploreStartups';
import StartupDetails from './pages/StartupDetails';
import ExploreNetwork from './pages/ExploreNetwork';
import MyNetwork from './pages/MyNetwork';
import ProfileDetails from './pages/ProfileDetails';

const App = () => {
  useEffect(() => {
    let subscription = null;
    try {
      subscription = initAuthListener();
    } catch (err) {
      console.error('[App] Auth listener init failed:', err.message);
    }
    return () => {
      subscription?.unsubscribe?.();
    };
  }, []);

  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/setup-profile" element={<ProfileSetup />} />
      <Route path="/dashboard" element={<Dashboard />}>
        <Route index element={<DashboardHome />} />
        <Route path="profile" element={<Profile />} />
        <Route path="profile/:id" element={<ProfileDetails />} />
        <Route path="launch" element={<StartupLaunch />} />
        <Route path="my-startups" element={<MyStartups />} />
        <Route path="explore" element={<ExploreStartups />} />
        <Route path="startup/:id" element={<StartupDetails />} />
        <Route path="explore-network" element={<ExploreNetwork />} />
        <Route path="my-network" element={<MyNetwork />} />
      </Route>
    </Routes>
  );
};

export default App;
