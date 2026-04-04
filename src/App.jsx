import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { AuthProvider } from './backend/auth/AuthContext';
import { ThemeProvider } from './backend/theme/ThemeContext';
import { GuestRoute, SetupRoute, ProtectedRoute } from './backend/auth/RouteGuards';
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
import SearchResults from './pages/SearchResults';
import Chat from './pages/Chat';
import Messages from './pages/Messages';
import AICoFounder from './pages/AICoFounder';

const App = () => {
  return (
    <AuthProvider>
      <ThemeProvider>
        <Routes>
          <Route
            path="/"
            element={
              <GuestRoute>
                <Landing />
              </GuestRoute>
            }
          />
          <Route
            path="/setup-profile"
            element={
              <SetupRoute>
                <ProfileSetup />
              </SetupRoute>
            }
          />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          >
            <Route index element={<DashboardHome />} />
            <Route path="profile" element={<Profile />} />
            <Route path="profile/:id" element={<ProfileDetails />} />
            <Route path="edit-profile" element={<ProfileSetup />} />
            <Route path="launch" element={<StartupLaunch />} />
            <Route path="my-startups" element={<MyStartups />} />
            <Route path="explore" element={<ExploreStartups />} />
            <Route path="startup/:id" element={<StartupDetails />} />
            <Route path="search" element={<SearchResults />} />
            <Route path="explore-network" element={<ExploreNetwork />} />
            <Route path="my-network" element={<MyNetwork />} />
            <Route path="chat/:id" element={<Chat />} />
            <Route path="messages" element={<Messages />} />
            <Route path="ai" element={<AICoFounder />} />
          </Route>
        </Routes>
      </ThemeProvider>
    </AuthProvider>
  );
};

export default App;
