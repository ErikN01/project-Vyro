import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { AuthProvider } from './context/AuthContext';
import { useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import NicknameSetupModal, { shouldShowNicknamePrompt, markNicknamePromptSeen } from './components/NicknameSetupModal';
import Landing from './pages/Landing';
import Home from './pages/Home';
import Register from './pages/Register';
import Login from './pages/Login';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import ChallengesPreview from './pages/ChallengesPreview';
import RewardsPreview from './pages/RewardsPreview';
import LeaderboardPreview from './pages/LeaderboardPreview';
import ProgressionPlans from './pages/ProgressionPlans';
import RoutePlanner from './pages/RoutePlanner';
import Admin from './pages/Admin';
import Contact from './pages/Contact';
import Premium from './pages/Premium';
import Terms from './pages/Terms';
import Privacy from './pages/Privacy';
import ProtectedRoute from './components/ProtectedRoute';
import Footer from './components/Footer';
import VyroMobileBg from './components/VyroMobileBg';
import { preloadAll } from './lib/preload';
import './App.css';

function AppContent() {
  useEffect(() => { preloadAll(); }, []);
  const { user } = useAuth();
  const [showNicknameModal, setShowNicknameModal] = useState(false);

  useEffect(() => {
    if (user && shouldShowNicknamePrompt(user.id, !!user.nickname)) {
      setShowNicknameModal(true);
    }
  }, [user?.id]);

  return (
    <div className="app">
      <VyroMobileBg />
      <Navbar />
      {showNicknameModal && (
        <NicknameSetupModal onClose={() => {
          if (user) markNicknamePromptSeen(user.id);
          setShowNicknameModal(false);
        }} />
      )}
      <main className="main-content">
            <Routes>
              <Route path="/" element={<Landing />} />
              <Route path="/app" element={<Home />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/premium" element={<Premium />} />
              <Route path="/terms" element={<Terms />} />
              <Route path="/privacy" element={<Privacy />} />
              <Route path="/challenges" element={<ChallengesPreview />} />
              <Route path="/rewards" element={<RewardsPreview />} />
              <Route path="/leaderboard" element={<LeaderboardPreview />} />
              <Route path="/register" element={<Register />} />
              <Route path="/login" element={<Login />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password" element={<ResetPassword />} />
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/profile"
                element={
                  <ProtectedRoute>
                    <Profile />
                  </ProtectedRoute>
                }
              />
              <Route path="/app/challenges" element={<Navigate to="/challenges" replace />} />
              <Route
                path="/progression"
                element={
                  <ProtectedRoute>
                    <ProgressionPlans />
                  </ProtectedRoute>
                }
              />
              <Route path="/routes" element={<RoutePlanner />} />
              <Route path="/shop" element={<Navigate to="/rewards" replace />} />
              <Route
                path="/admin"
                element={
                  <ProtectedRoute>
                    <Admin />
                  </ProtectedRoute>
                }
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
      </main>
      <Footer />
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppContent />
      </Router>
    </AuthProvider>
  );
}

export default App;



